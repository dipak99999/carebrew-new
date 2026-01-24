import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { Cron } from '@nestjs/schedule';
import { AnalyticsSnapshot } from './entities/analytics-snapshot.entity';
import { Claim, ClaimStatus } from '../claims/entities/claim.entity';
import { FraudAlert, RiskLevel } from '../fraud-detection/entities/fraud-alert.entity';
import { Payment, PaymentStatus } from '../payments/entities/payment.entity';
import { Provider } from '../providers/entities/provider.entity';
import { DateRangeDto } from './dto/date-range.dto';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);

  constructor(
    @InjectRepository(AnalyticsSnapshot)
    private readonly snapshotRepository: Repository<AnalyticsSnapshot>,
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
    @InjectRepository(FraudAlert)
    private readonly fraudAlertRepository: Repository<FraudAlert>,
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    @InjectRepository(Provider)
    private readonly providerRepository: Repository<Provider>,
  ) {}

  /**
   * Get current dashboard metrics (real-time)
   */
  async getDashboard() {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Claims metrics
    const totalClaims = await this.claimRepository.count();
    const approvedClaims = await this.claimRepository.count({
      where: { status: ClaimStatus.APPROVED },
    });
    const rejectedClaims = await this.claimRepository.count({
      where: { status: ClaimStatus.REJECTED },
    });
    const pendingClaims = await this.claimRepository.count({
      where: { status: ClaimStatus.PENDING },
    });

    const approvalRate =
      totalClaims > 0 ? ((approvedClaims / totalClaims) * 100).toFixed(2) : 0;

    // Fraud metrics
    const totalAlerts = await this.fraudAlertRepository.count();
    const highRisk = await this.fraudAlertRepository.count({
      where: { riskLevel: RiskLevel.HIGH },
    });
    const criticalRisk = await this.fraudAlertRepository.count({
      where: { riskLevel: RiskLevel.CRITICAL },
    });
    const fraudRate =
      totalClaims > 0 ? ((totalAlerts / totalClaims) * 100).toFixed(2) : 0;

    // Payment metrics
    const totalPayments = await this.paymentRepository.count();
    const completedPayments = await this.paymentRepository.count({
      where: { status: PaymentStatus.COMPLETED },
    });
    const pendingPayments = await this.paymentRepository.count({
      where: { status: PaymentStatus.PENDING },
    });

    const paymentValueResult = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.amount)', 'total')
      .where('payment.status = :status', { status: PaymentStatus.COMPLETED })
      .getRawOne();

    const totalPaymentValue = parseFloat(paymentValueResult?.total || 0);

    // Provider metrics
    const totalProviders = await this.providerRepository.count();
    const activeProviders = await this.providerRepository
      .createQueryBuilder('provider')
      .innerJoin('claims', 'claim', 'claim.providerId = provider.id')
      .select('COUNT(DISTINCT provider.id)', 'count')
      .getRawOne();

    const flaggedProviders = await this.providerRepository.count({
      where: { isFlagged: true },
    });

    // Recent activity (last 7 days)
    const last7DaysClaims = await this.claimRepository.count({
      where: { submittedAt: MoreThanOrEqual(sevenDaysAgo) },
    });

    const last30DaysClaims = await this.claimRepository.count({
      where: { submittedAt: MoreThanOrEqual(thirtyDaysAgo) },
    });

    return {
      claims: {
        total: totalClaims,
        approved: approvedClaims,
        rejected: rejectedClaims,
        pending: pendingClaims,
        approvalRate: parseFloat(approvalRate as string),
      },
      fraud: {
        totalAlerts,
        highRisk,
        criticalRisk,
        fraudRate: parseFloat(fraudRate as string),
      },
      payments: {
        total: totalPayments,
        completed: completedPayments,
        pending: pendingPayments,
        totalValue: totalPaymentValue,
      },
      providers: {
        total: totalProviders,
        active: parseInt(activeProviders?.count || '0'),
        flagged: flaggedProviders,
      },
      recentActivity: {
        last7Days: last7DaysClaims,
        last30Days: last30DaysClaims,
      },
    };
  }

  /**
   * Group claims by claim type with counts and totals
   */
  async getClaimsByType(dateRange?: DateRangeDto) {
    const query = this.claimRepository
      .createQueryBuilder('claim')
      .select('claim.claimType', 'claimType')
      .addSelect('COUNT(claim.id)', 'count')
      .addSelect('SUM(claim.claimedAmount)', 'totalAmount')
      .addSelect('AVG(claim.claimedAmount)', 'averageAmount')
      .groupBy('claim.claimType');

    if (dateRange?.startDate) {
      query.andWhere('claim.submittedAt >= :startDate', {
        startDate: dateRange.startDate,
      });
    }
    if (dateRange?.endDate) {
      query.andWhere('claim.submittedAt <= :endDate', {
        endDate: dateRange.endDate,
      });
    }

    const results = await query.getRawMany();

    return results.map((result) => ({
      claimType: result.claimType,
      count: parseInt(result.count),
      totalAmount: parseFloat(result.totalAmount || 0),
      averageAmount: parseFloat(result.averageAmount || 0),
    }));
  }

  /**
   * Group claims by provider with statistics
   */
  async getClaimsByProvider(dateRange?: DateRangeDto) {
    const query = this.claimRepository
      .createQueryBuilder('claim')
      .innerJoin('claim.provider', 'provider')
      .select('provider.id', 'providerId')
      .addSelect('provider.name', 'providerName')
      .addSelect('COUNT(claim.id)', 'totalClaims')
      .addSelect(
        'SUM(CASE WHEN claim.status = :approved THEN 1 ELSE 0 END)',
        'approvedClaims',
      )
      .addSelect(
        'SUM(CASE WHEN claim.status = :rejected THEN 1 ELSE 0 END)',
        'rejectedClaims',
      )
      .addSelect('SUM(claim.claimedAmount)', 'totalAmount')
      .addSelect('AVG(claim.claimedAmount)', 'averageAmount')
      .setParameter('approved', ClaimStatus.APPROVED)
      .setParameter('rejected', ClaimStatus.REJECTED)
      .groupBy('provider.id')
      .addGroupBy('provider.name')
      .orderBy('totalClaims', 'DESC')
      .limit(20);

    if (dateRange?.startDate) {
      query.andWhere('claim.submittedAt >= :startDate', {
        startDate: dateRange.startDate,
      });
    }
    if (dateRange?.endDate) {
      query.andWhere('claim.submittedAt <= :endDate', {
        endDate: dateRange.endDate,
      });
    }

    const results = await query.getRawMany();

    return results.map((result) => ({
      providerId: result.providerId,
      providerName: result.providerName,
      totalClaims: parseInt(result.totalClaims),
      approvedClaims: parseInt(result.approvedClaims || 0),
      rejectedClaims: parseInt(result.rejectedClaims || 0),
      totalAmount: parseFloat(result.totalAmount || 0),
      averageAmount: parseFloat(result.averageAmount || 0),
      approvalRate:
        parseInt(result.totalClaims) > 0
          ? (
              (parseInt(result.approvedClaims || 0) /
                parseInt(result.totalClaims)) *
              100
            ).toFixed(2)
          : 0,
    }));
  }

  /**
   * Calculate average processing time by status
   */
  async getProcessingTimes(dateRange?: DateRangeDto) {
    const query = this.claimRepository
      .createQueryBuilder('claim')
      .select('claim.status', 'status')
      .addSelect(
        'AVG(TIMESTAMPDIFF(HOUR, claim.submittedAt, CASE ' +
          'WHEN claim.status = :approved THEN claim.approvedAt ' +
          'WHEN claim.status = :rejected THEN claim.rejectedAt ' +
          'ELSE NULL END))',
        'avgProcessingTime',
      )
      .where('claim.status IN (:...statuses)', {
        statuses: [ClaimStatus.APPROVED, ClaimStatus.REJECTED],
      })
      .setParameter('approved', ClaimStatus.APPROVED)
      .setParameter('rejected', ClaimStatus.REJECTED)
      .groupBy('claim.status');

    if (dateRange?.startDate) {
      query.andWhere('claim.submittedAt >= :startDate', {
        startDate: dateRange.startDate,
      });
    }
    if (dateRange?.endDate) {
      query.andWhere('claim.submittedAt <= :endDate', {
        endDate: dateRange.endDate,
      });
    }

    const results = await query.getRawMany();

    return results.map((result) => ({
      status: result.status,
      averageHours: parseFloat(result.avgProcessingTime || 0).toFixed(2),
    }));
  }

  /**
   * Get fraud detection rates over time
   */
  async getFraudRates(dateRange?: DateRangeDto) {
    const { startDate, endDate } = this.getDateRange(dateRange);

    const query = this.fraudAlertRepository
      .createQueryBuilder('alert')
      .select('DATE(alert.detectedAt)', 'date')
      .addSelect('COUNT(alert.id)', 'alertCount')
      .addSelect('alert.riskLevel', 'riskLevel')
      .where('alert.detectedAt >= :startDate', { startDate })
      .andWhere('alert.detectedAt <= :endDate', { endDate })
      .groupBy('DATE(alert.detectedAt)')
      .addGroupBy('alert.riskLevel')
      .orderBy('DATE(alert.detectedAt)', 'DESC');

    const results = await query.getRawMany();

    // Group by date
    const groupedByDate: Record<string, any> = {};
    results.forEach((result) => {
      const date = result.date;
      if (!groupedByDate[date]) {
        groupedByDate[date] = {
          date,
          total: 0,
          low: 0,
          medium: 0,
          high: 0,
          critical: 0,
        };
      }
      const count = parseInt(result.alertCount);
      groupedByDate[date].total += count;
      groupedByDate[date][result.riskLevel.toLowerCase()] = count;
    });

    return Object.values(groupedByDate);
  }

  /**
   * Get approval rates over time
   */
  async getApprovalRates(dateRange?: DateRangeDto) {
    const { startDate, endDate } = this.getDateRange(dateRange);

    const query = this.claimRepository
      .createQueryBuilder('claim')
      .select('DATE(claim.submittedAt)', 'date')
      .addSelect('COUNT(claim.id)', 'totalClaims')
      .addSelect(
        'SUM(CASE WHEN claim.status = :approved THEN 1 ELSE 0 END)',
        'approvedClaims',
      )
      .addSelect(
        'SUM(CASE WHEN claim.status = :rejected THEN 1 ELSE 0 END)',
        'rejectedClaims',
      )
      .where('claim.submittedAt >= :startDate', { startDate })
      .andWhere('claim.submittedAt <= :endDate', { endDate })
      .setParameter('approved', ClaimStatus.APPROVED)
      .setParameter('rejected', ClaimStatus.REJECTED)
      .groupBy('DATE(claim.submittedAt)')
      .orderBy('DATE(claim.submittedAt)', 'DESC');

    const results = await query.getRawMany();

    return results.map((result) => {
      const total = parseInt(result.totalClaims);
      const approved = parseInt(result.approvedClaims || 0);
      const rejected = parseInt(result.rejectedClaims || 0);

      return {
        date: result.date,
        totalClaims: total,
        approvedClaims: approved,
        rejectedClaims: rejected,
        approvalRate: total > 0 ? ((approved / total) * 100).toFixed(2) : 0,
        rejectionRate: total > 0 ? ((rejected / total) * 100).toFixed(2) : 0,
      };
    });
  }

  /**
   * Get financial summary
   */
  async getFinancialSummary(dateRange?: DateRangeDto) {
    const claimQuery = this.claimRepository.createQueryBuilder('claim');

    if (dateRange?.startDate) {
      claimQuery.andWhere('claim.submittedAt >= :startDate', {
        startDate: dateRange.startDate,
      });
    }
    if (dateRange?.endDate) {
      claimQuery.andWhere('claim.submittedAt <= :endDate', {
        endDate: dateRange.endDate,
      });
    }

    const claimResults = await claimQuery
      .select('SUM(claim.claimedAmount)', 'totalClaimed')
      .addSelect(
        'SUM(CASE WHEN claim.status = :approved THEN claim.approvedAmount ELSE 0 END)',
        'totalApproved',
      )
      .setParameter('approved', ClaimStatus.APPROVED)
      .getRawOne();

    const paymentQuery = this.paymentRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.claim', 'claim');

    if (dateRange?.startDate) {
      paymentQuery.andWhere('claim.submittedAt >= :startDate', {
        startDate: dateRange.startDate,
      });
    }
    if (dateRange?.endDate) {
      paymentQuery.andWhere('claim.submittedAt <= :endDate', {
        endDate: dateRange.endDate,
      });
    }

    const paymentResults = await paymentQuery
      .select(
        'SUM(CASE WHEN payment.status = :completed THEN payment.amount ELSE 0 END)',
        'totalPaid',
      )
      .setParameter('completed', PaymentStatus.COMPLETED)
      .getRawOne();

    const totalClaimed = parseFloat(claimResults?.totalClaimed || 0);
    const totalApproved = parseFloat(claimResults?.totalApproved || 0);
    const totalPaid = parseFloat(paymentResults?.totalPaid || 0);
    const outstandingPayment = totalApproved - totalPaid;

    return {
      totalClaimed,
      totalApproved,
      totalPaid,
      outstandingPayment,
      currency: 'USD',
    };
  }

  /**
   * Get claims trends (last 30 days, weekly comparison)
   */
  async getTrends() {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Daily submissions for last 30 days
    const dailySubmissions = await this.claimRepository
      .createQueryBuilder('claim')
      .select('DATE(claim.submittedAt)', 'date')
      .addSelect('COUNT(claim.id)', 'count')
      .where('claim.submittedAt >= :startDate', { startDate: thirtyDaysAgo })
      .groupBy('DATE(claim.submittedAt)')
      .orderBy('DATE(claim.submittedAt)', 'ASC')
      .getRawMany();

    // Week-over-week comparison
    const lastWeekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const previousWeekStart = new Date(
      now.getTime() - 14 * 24 * 60 * 60 * 1000,
    );

    const lastWeekClaims = await this.claimRepository.count({
      where: {
        submittedAt: Between(lastWeekStart, now),
      },
    });

    const previousWeekClaims = await this.claimRepository.count({
      where: {
        submittedAt: Between(previousWeekStart, lastWeekStart),
      },
    });

    const weekOverWeekChange =
      previousWeekClaims > 0
        ? (
            ((lastWeekClaims - previousWeekClaims) / previousWeekClaims) *
            100
          ).toFixed(2)
        : 0;

    // Month-over-month comparison
    const lastMonthStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const previousMonthStart = new Date(
      now.getTime() - 60 * 24 * 60 * 60 * 1000,
    );

    const lastMonthClaims = await this.claimRepository.count({
      where: {
        submittedAt: Between(lastMonthStart, now),
      },
    });

    const previousMonthClaims = await this.claimRepository.count({
      where: {
        submittedAt: Between(previousMonthStart, lastMonthStart),
      },
    });

    const monthOverMonthChange =
      previousMonthClaims > 0
        ? (
            ((lastMonthClaims - previousMonthClaims) / previousMonthClaims) *
            100
          ).toFixed(2)
        : 0;

    return {
      dailySubmissions: dailySubmissions.map((d) => ({
        date: d.date,
        count: parseInt(d.count),
      })),
      weekOverWeek: {
        lastWeek: lastWeekClaims,
        previousWeek: previousWeekClaims,
        changePercent: parseFloat(weekOverWeekChange as string),
      },
      monthOverMonth: {
        lastMonth: lastMonthClaims,
        previousMonth: previousMonthClaims,
        changePercent: parseFloat(monthOverMonthChange as string),
      },
    };
  }

  /**
   * Generate and save daily snapshot (called by cron job)
   */
  async generateSnapshot(date?: Date): Promise<AnalyticsSnapshot> {
    const snapshotDate = date || new Date();
    // Set to start of day
    snapshotDate.setHours(0, 0, 0, 0);

    this.logger.log(
      `Generating analytics snapshot for ${snapshotDate.toISOString().split('T')[0]}`,
    );

    // Check if snapshot already exists for this date
    const existing = await this.snapshotRepository.findOne({
      where: { date: snapshotDate },
    });

    if (existing) {
      this.logger.warn(
        `Snapshot already exists for ${snapshotDate.toISOString().split('T')[0]}, updating...`,
      );
      await this.snapshotRepository.delete({ id: existing.id });
    }

    // Get end of day
    const endOfDay = new Date(snapshotDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Claims metrics (up to this date)
    const totalClaims = await this.claimRepository.count({
      where: { submittedAt: LessThanOrEqual(endOfDay) },
    });

    const approvedClaims = await this.claimRepository.count({
      where: {
        status: ClaimStatus.APPROVED,
        submittedAt: LessThanOrEqual(endOfDay),
      },
    });

    const rejectedClaims = await this.claimRepository.count({
      where: {
        status: ClaimStatus.REJECTED,
        submittedAt: LessThanOrEqual(endOfDay),
      },
    });

    const pendingClaims = await this.claimRepository.count({
      where: {
        status: ClaimStatus.PENDING,
        submittedAt: LessThanOrEqual(endOfDay),
      },
    });

    // Claim values
    const claimValues = await this.claimRepository
      .createQueryBuilder('claim')
      .select('SUM(claim.claimedAmount)', 'totalValue')
      .addSelect(
        'SUM(CASE WHEN claim.status = :approved THEN claim.approvedAmount ELSE 0 END)',
        'approvedValue',
      )
      .addSelect(
        'SUM(CASE WHEN claim.status = :rejected THEN claim.claimedAmount ELSE 0 END)',
        'rejectedValue',
      )
      .addSelect('AVG(claim.claimedAmount)', 'avgValue')
      .where('claim.submittedAt <= :endDate', { endDate: endOfDay })
      .setParameter('approved', ClaimStatus.APPROVED)
      .getRawOne();

    // Processing time
    const processingTime = await this.claimRepository
      .createQueryBuilder('claim')
      .select(
        'AVG(TIMESTAMPDIFF(HOUR, claim.submittedAt, CASE ' +
          'WHEN claim.status = :approved THEN claim.approvedAt ' +
          'WHEN claim.status = :rejected THEN claim.rejectedAt ' +
          'ELSE NULL END))',
        'avgTime',
      )
      .where('claim.submittedAt <= :endDate', { endDate: endOfDay })
      .andWhere('claim.status IN (:...statuses)', {
        statuses: [ClaimStatus.APPROVED, ClaimStatus.REJECTED],
      })
      .setParameter('approved', ClaimStatus.APPROVED)
      .getRawOne();

    // Rates
    const approvalRate =
      totalClaims > 0 ? (approvedClaims / totalClaims) * 100 : 0;
    const rejectionRate =
      totalClaims > 0 ? (rejectedClaims / totalClaims) * 100 : 0;

    // Fraud metrics
    const fraudAlertCount = await this.fraudAlertRepository.count({
      where: { detectedAt: LessThanOrEqual(endOfDay) },
    });

    const highRiskCount = await this.fraudAlertRepository.count({
      where: {
        riskLevel: RiskLevel.HIGH,
        detectedAt: LessThanOrEqual(endOfDay),
      },
    });

    const criticalRiskCount = await this.fraudAlertRepository.count({
      where: {
        riskLevel: RiskLevel.CRITICAL,
        detectedAt: LessThanOrEqual(endOfDay),
      },
    });

    // Provider metrics
    const totalProviders = await this.providerRepository.count();

    const activeProviders = await this.providerRepository
      .createQueryBuilder('provider')
      .innerJoin(
        'claims',
        'claim',
        'claim.providerId = provider.id AND claim.submittedAt <= :endDate',
      )
      .setParameter('endDate', endOfDay)
      .select('COUNT(DISTINCT provider.id)', 'count')
      .getRawOne();

    // Payment metrics
    const totalPayments = await this.paymentRepository.count();

    const completedPayments = await this.paymentRepository.count({
      where: { status: PaymentStatus.COMPLETED },
    });

    const paymentValue = await this.paymentRepository
      .createQueryBuilder('payment')
      .select('SUM(payment.amount)', 'total')
      .getRawOne();

    // Detailed snapshot
    const claimsByType = await this.getClaimsByType();
    const topProviders = (await this.getClaimsByProvider()).slice(0, 10);

    const snapshot = {
      claimsByType,
      topProviders,
      generatedAt: new Date().toISOString(),
    };

    // Create snapshot
    const analyticsSnapshot = this.snapshotRepository.create({
      date: snapshotDate,
      totalClaims,
      approvedClaims,
      rejectedClaims,
      pendingClaims,
      totalClaimValue: parseFloat(claimValues?.totalValue || 0),
      approvedClaimValue: parseFloat(claimValues?.approvedValue || 0),
      rejectedClaimValue: parseFloat(claimValues?.rejectedValue || 0),
      averageProcessingTime: parseFloat(processingTime?.avgTime || 0),
      averageClaimValue: parseFloat(claimValues?.avgValue || 0),
      approvalRate,
      rejectionRate,
      fraudAlertCount,
      highRiskCount,
      criticalRiskCount,
      totalProviders,
      activeProviders: parseInt(activeProviders?.count || '0'),
      totalPayments,
      completedPayments,
      totalPaymentValue: parseFloat(paymentValue?.total || 0),
      snapshot,
    });

    const saved = await this.snapshotRepository.save(analyticsSnapshot);
    this.logger.log(
      `Analytics snapshot generated successfully for ${snapshotDate.toISOString().split('T')[0]}`,
    );

    return saved;
  }

  /**
   * Cron job to generate daily snapshot at midnight
   */
  @Cron('0 0 * * *')
  async handleDailySnapshot() {
    try {
      // Generate snapshot for yesterday
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      await this.generateSnapshot(yesterday);
    } catch (error) {
      this.logger.error('Failed to generate daily snapshot', error);
    }
  }

  /**
   * Helper method to get date range with defaults
   */
  private getDateRange(dateRange?: DateRangeDto): {
    startDate: Date;
    endDate: Date;
  } {
    const endDate = dateRange?.endDate
      ? new Date(dateRange.endDate)
      : new Date();
    const startDate = dateRange?.startDate
      ? new Date(dateRange.startDate)
      : new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days ago

    return { startDate, endDate };
  }
}
