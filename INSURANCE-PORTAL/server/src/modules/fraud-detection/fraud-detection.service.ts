import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  FraudAlert,
  RiskLevel,
  DetectionType,
  FraudAlertStatus,
} from './entities/fraud-alert.entity';
import { Claim } from '../claims/entities/claim.entity';
import { Provider } from '../providers/entities/provider.entity';
import { User, UserRole } from '../users/entities/user.entity';
import { APP_CONSTANTS } from '../../config/constants';
import { FilterFraudAlertsDto } from './dto';
import { NotificationsService } from '../notifications/notifications.service';
import { EmailService } from '../../common/services/email.service';

// Import all fraud detection rules
import { DuplicateDetectionRule } from './rules/duplicate-detection.rule';
import { BillingAnomalyRule } from './rules/billing-anomaly.rule';
import { ProviderCollusionRule } from './rules/provider-collusion.rule';
import { TimelineInconsistencyRule } from './rules/timeline-inconsistency.rule';
import { ThresholdBreachRule } from './rules/threshold-breach.rule';

@Injectable()
export class FraudDetectionService {
  private readonly logger = new Logger(FraudDetectionService.name);

  constructor(
    @InjectRepository(FraudAlert)
    private fraudAlertRepository: Repository<FraudAlert>,
    @InjectRepository(Claim)
    private claimRepository: Repository<Claim>,
    @InjectRepository(Provider)
    private providerRepository: Repository<Provider>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private duplicateDetectionRule: DuplicateDetectionRule,
    private billingAnomalyRule: BillingAnomalyRule,
    private providerCollusionRule: ProviderCollusionRule,
    private timelineInconsistencyRule: TimelineInconsistencyRule,
    private thresholdBreachRule: ThresholdBreachRule,
    @Inject(forwardRef(() => NotificationsService))
    private notificationsService: NotificationsService,
    private emailService: EmailService,
  ) {}

  /**
   * Scan a claim for fraud using all 5 rules
   */
  async scanClaim(claimId: string): Promise<FraudAlert> {
    this.logger.log(`Starting fraud scan for claim ${claimId}`);

    // Get claim with relations
    const claim = await this.claimRepository.findOne({
      where: { id: claimId },
      relations: ['provider'],
    });

    if (!claim) {
      throw new NotFoundException(`Claim with ID ${claimId} not found`);
    }

    // Check if alert already exists for this claim
    const existingAlert = await this.fraudAlertRepository.findOne({
      where: { claimId },
    });

    if (existingAlert) {
      this.logger.log(
        `Fraud alert already exists for claim ${claimId}. Updating...`,
      );
      // Delete existing alert to create new one with updated scores
      await this.fraudAlertRepository.remove(existingAlert);
    }

    // Run all fraud detection rules in parallel
    const [
      duplicateResult,
      billingResult,
      collusionResult,
      timelineResult,
      thresholdResult,
    ] = await Promise.all([
      this.duplicateDetectionRule.detect(claim),
      this.billingAnomalyRule.detect(claim),
      this.providerCollusionRule.detect(claim),
      this.timelineInconsistencyRule.detect(claim),
      this.thresholdBreachRule.detect(claim),
    ]);

    // Calculate weighted score
    const weightedScore = this.calculateWeightedScore({
      duplicate: duplicateResult.score,
      billing: billingResult.score,
      collusion: collusionResult.score,
      timeline: timelineResult.score,
      threshold: thresholdResult.score,
    });

    // Determine risk level
    const riskLevel = this.calculateRiskLevel(weightedScore);

    // Determine detection types (rules that triggered)
    const detectionTypes: DetectionType[] = [];
    if (duplicateResult.score > 0)
      detectionTypes.push(DetectionType.DUPLICATE);
    if (billingResult.score > 0)
      detectionTypes.push(DetectionType.BILLING_ANOMALY);
    if (collusionResult.score > 0)
      detectionTypes.push(DetectionType.PROVIDER_COLLUSION);
    if (timelineResult.score > 0)
      detectionTypes.push(DetectionType.TIMELINE_INCONSISTENCY);
    if (thresholdResult.score > 0)
      detectionTypes.push(DetectionType.THRESHOLD_BREACH);

    // Combine all details
    const details = {
      duplicate: duplicateResult.details,
      billing: billingResult.details,
      collusion: collusionResult.details,
      timeline: timelineResult.details,
      threshold: thresholdResult.details,
      scanTimestamp: new Date().toISOString(),
    };

    // Auto-flag high and critical risk claims
    const isFlagged =
      riskLevel === RiskLevel.HIGH || riskLevel === RiskLevel.CRITICAL;

    // Create fraud alert
    const fraudAlert = this.fraudAlertRepository.create({
      claimId,
      riskScore: weightedScore,
      riskLevel,
      detectionType: detectionTypes,
      details,
      duplicateScore: duplicateResult.score,
      billingScore: billingResult.score,
      collusionScore: collusionResult.score,
      timelineScore: timelineResult.score,
      thresholdScore: thresholdResult.score,
      status: FraudAlertStatus.PENDING,
      isFlagged,
    });

    const savedAlert = await this.fraudAlertRepository.save(fraudAlert);

    this.logger.log(
      `Fraud scan completed for claim ${claimId}. Risk Level: ${riskLevel}, Score: ${weightedScore}`,
    );

    // If flagged, update claim status
    if (isFlagged) {
      await this.claimRepository.update(claimId, {
        status: 'under_review' as any,
      });

      // Send notifications and emails to reviewers for high/critical risk
      try {
        // Get all admins and compliance officers
        const reviewers = await this.userRepository.find({
          where: [
            { role: UserRole.ADMIN },
            { role: UserRole.COMPLIANCE_OFFICER },
          ],
        });

        if (reviewers.length > 0) {
          // Send notifications
          await this.notificationsService.notifyFraudAlert(
            savedAlert.id,
            claimId,
            claim.claimNumber,
            riskLevel,
            reviewers.map(r => r.id),
          );

          // Send emails
          await this.emailService.sendFraudAlert(
            { ...savedAlert, claim },
            reviewers,
          );
        }
      } catch (error) {
        this.logger.error('Failed to send fraud alert notifications:', error.message);
        // Don't fail the scan if notifications fail
      }
    }

    return savedAlert;
  }

  /**
   * Calculate weighted risk score based on rule weights
   */
  calculateWeightedScore(scores: {
    duplicate: number;
    billing: number;
    collusion: number;
    timeline: number;
    threshold: number;
  }): number {
    const weights = APP_CONSTANTS.FRAUD_RULE_WEIGHTS;

    const weightedSum =
      scores.duplicate * weights.DUPLICATE_DETECTION +
      scores.billing * weights.BILLING_ANOMALY +
      scores.collusion * weights.PROVIDER_COLLUSION +
      scores.timeline * weights.TIMELINE_INCONSISTENCY +
      scores.threshold * weights.THRESHOLD_BREACH;

    const totalWeight =
      weights.DUPLICATE_DETECTION +
      weights.BILLING_ANOMALY +
      weights.PROVIDER_COLLUSION +
      weights.TIMELINE_INCONSISTENCY +
      weights.THRESHOLD_BREACH;

    const finalScore = weightedSum / totalWeight;

    return Math.round(finalScore * 100) / 100; // Round to 2 decimal places
  }

  /**
   * Calculate risk level from score
   */
  calculateRiskLevel(score: number): RiskLevel {
    if (score >= APP_CONSTANTS.FRAUD.HIGH_RISK_SCORE) {
      return RiskLevel.CRITICAL;
    } else if (score >= APP_CONSTANTS.FRAUD.MEDIUM_RISK_SCORE) {
      return RiskLevel.HIGH;
    } else if (score >= APP_CONSTANTS.FRAUD.LOW_RISK_SCORE) {
      return RiskLevel.MEDIUM;
    } else {
      return RiskLevel.LOW;
    }
  }

  /**
   * Get a single alert by ID
   */
  async getAlert(alertId: string): Promise<FraudAlert> {
    const alert = await this.fraudAlertRepository.findOne({
      where: { id: alertId },
      relations: ['claim', 'claim.provider', 'investigatedBy'],
    });

    if (!alert) {
      throw new NotFoundException(`Fraud alert with ID ${alertId} not found`);
    }

    return alert;
  }

  /**
   * Get all alerts with filtering and pagination
   */
  async getAllAlerts(filters: FilterFraudAlertsDto): Promise<{
    data: FraudAlert[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { riskLevel, status, dateFrom, dateTo, page = 1, limit = 20 } = filters;

    const queryBuilder = this.fraudAlertRepository
      .createQueryBuilder('alert')
      .leftJoinAndSelect('alert.claim', 'claim')
      .leftJoinAndSelect('claim.provider', 'provider')
      .leftJoinAndSelect('alert.investigatedBy', 'investigatedBy')
      .orderBy('alert.detectedAt', 'DESC');

    // Apply filters
    if (riskLevel) {
      queryBuilder.andWhere('alert.riskLevel = :riskLevel', { riskLevel });
    }

    if (status) {
      queryBuilder.andWhere('alert.status = :status', { status });
    }

    if (dateFrom) {
      queryBuilder.andWhere('alert.detectedAt >= :dateFrom', {
        dateFrom: new Date(dateFrom),
      });
    }

    if (dateTo) {
      const endDate = new Date(dateTo);
      endDate.setHours(23, 59, 59, 999);
      queryBuilder.andWhere('alert.detectedAt <= :dateTo', {
        dateTo: endDate,
      });
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const data = await queryBuilder.getMany();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get risk score for a specific claim
   */
  async getRiskScore(claimId: string): Promise<{
    claimId: string;
    riskScore: number;
    riskLevel: RiskLevel;
    hasAlert: boolean;
  }> {
    const alert = await this.fraudAlertRepository.findOne({
      where: { claimId },
    });

    if (!alert) {
      return {
        claimId,
        riskScore: 0,
        riskLevel: RiskLevel.LOW,
        hasAlert: false,
      };
    }

    return {
      claimId,
      riskScore: Number(alert.riskScore),
      riskLevel: alert.riskLevel,
      hasAlert: true,
    };
  }

  /**
   * Mark alert as under investigation
   */
  async investigateAlert(
    alertId: string,
    userId: string,
    notes: string,
  ): Promise<FraudAlert> {
    const alert = await this.fraudAlertRepository.findOne({
      where: { id: alertId },
    });

    if (!alert) {
      throw new NotFoundException(`Fraud alert with ID ${alertId} not found`);
    }

    if (alert.status !== FraudAlertStatus.PENDING) {
      throw new BadRequestException(
        `Alert is already ${alert.status}. Only pending alerts can be investigated.`,
      );
    }

    // Verify user exists
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Update alert
    alert.status = FraudAlertStatus.INVESTIGATING;
    alert.investigatedById = userId;
    alert.investigatedAt = new Date();
    alert.resolution = notes;

    return this.fraudAlertRepository.save(alert);
  }

  /**
   * Resolve an alert (close investigation)
   */
  async resolveAlert(
    alertId: string,
    userId: string,
    resolution: string,
    isFraudulent: boolean,
  ): Promise<FraudAlert> {
    const alert = await this.fraudAlertRepository.findOne({
      where: { id: alertId },
      relations: ['claim'],
    });

    if (!alert) {
      throw new NotFoundException(`Fraud alert with ID ${alertId} not found`);
    }

    if (
      alert.status !== FraudAlertStatus.INVESTIGATING &&
      alert.status !== FraudAlertStatus.PENDING
    ) {
      throw new BadRequestException(
        `Alert is already ${alert.status}. Cannot resolve.`,
      );
    }

    // Verify user exists
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    // Update alert
    alert.status = isFraudulent
      ? FraudAlertStatus.RESOLVED
      : FraudAlertStatus.FALSE_POSITIVE;
    alert.investigatedById = userId;
    alert.investigatedAt = alert.investigatedAt || new Date();
    alert.resolvedAt = new Date();
    alert.resolution = resolution;
    alert.isFlagged = isFraudulent;

    const savedAlert = await this.fraudAlertRepository.save(alert);

    // If confirmed fraudulent, reject the claim
    if (isFraudulent) {
      await this.claimRepository.update(alert.claimId, {
        status: 'rejected' as any,
        rejectionReason: `Fraud confirmed: ${resolution}`,
        rejectedAt: new Date(),
      });

      // Flag the provider
      if (alert.claim?.providerId) {
        await this.providerRepository.update(alert.claim.providerId, {
          isFlagged: true,
          flagReason: 'Fraudulent claim confirmed',
        });
      }
    }

    return savedAlert;
  }

  /**
   * Get fraud patterns analysis
   */
  async getPatterns(): Promise<{
    byProvider: any[];
    byProcedure: any[];
    byDetectionType: any[];
    recentTrends: any[];
    summary: {
      totalAlerts: number;
      pendingAlerts: number;
      resolvedAlerts: number;
      confirmedFraud: number;
      falsePositives: number;
      averageRiskScore: number;
      highRiskAlerts: number;
    };
  }> {
    // Summary statistics
    const totalAlerts = await this.fraudAlertRepository.count();
    const pendingAlerts = await this.fraudAlertRepository.count({
      where: { status: FraudAlertStatus.PENDING },
    });
    const resolvedAlerts = await this.fraudAlertRepository.count({
      where: { status: FraudAlertStatus.RESOLVED },
    });
    const falsePositives = await this.fraudAlertRepository.count({
      where: { status: FraudAlertStatus.FALSE_POSITIVE },
    });
    const highRiskAlerts = await this.fraudAlertRepository.count({
      where: { riskLevel: RiskLevel.CRITICAL },
    });

    const avgScoreResult = await this.fraudAlertRepository
      .createQueryBuilder('alert')
      .select('AVG(alert.riskScore)', 'average')
      .getRawOne();

    const averageRiskScore = avgScoreResult?.average
      ? Math.round(Number(avgScoreResult.average) * 100) / 100
      : 0;

    // Alerts by provider
    const byProvider = await this.fraudAlertRepository
      .createQueryBuilder('alert')
      .leftJoin('alert.claim', 'claim')
      .leftJoin('claim.provider', 'provider')
      .select('provider.name', 'providerName')
      .addSelect('provider.id', 'providerId')
      .addSelect('COUNT(*)', 'alertCount')
      .addSelect('AVG(alert.riskScore)', 'avgRiskScore')
      .groupBy('provider.id')
      .orderBy('COUNT(*)', 'DESC')
      .limit(10)
      .getRawMany();

    // Alerts by procedure
    const byProcedure = await this.fraudAlertRepository
      .createQueryBuilder('alert')
      .leftJoin('alert.claim', 'claim')
      .select('claim.procedure', 'procedure')
      .addSelect('COUNT(*)', 'alertCount')
      .addSelect('AVG(alert.riskScore)', 'avgRiskScore')
      .groupBy('claim.procedure')
      .orderBy('COUNT(*)', 'DESC')
      .limit(10)
      .getRawMany();

    // Recent trends (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentTrends = await this.fraudAlertRepository
      .createQueryBuilder('alert')
      .select("DATE_FORMAT(alert.detectedAt, '%Y-%m-%d')", 'date')
      .addSelect('COUNT(*)', 'count')
      .addSelect('AVG(alert.riskScore)', 'avgScore')
      .where('alert.detectedAt >= :thirtyDaysAgo', { thirtyDaysAgo })
      .groupBy('date')
      .orderBy('date', 'ASC')
      .getRawMany();

    // Alerts by detection type
    const allAlerts = await this.fraudAlertRepository.find({
      select: ['detectionType'],
    });

    const detectionTypeCounts: Record<string, number> = {};
    allAlerts.forEach((alert) => {
      if (Array.isArray(alert.detectionType)) {
        alert.detectionType.forEach((type) => {
          detectionTypeCounts[type] = (detectionTypeCounts[type] || 0) + 1;
        });
      }
    });

    const byDetectionType = Object.entries(detectionTypeCounts).map(
      ([type, count]) => ({
        detectionType: type,
        count,
      }),
    );

    return {
      byProvider,
      byProcedure,
      byDetectionType,
      recentTrends,
      summary: {
        totalAlerts,
        pendingAlerts,
        resolvedAlerts,
        confirmedFraud: resolvedAlerts,
        falsePositives,
        averageRiskScore,
        highRiskAlerts,
      },
    };
  }
}
