import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  AgencyHospitalPartnership,
  PartnershipStatus,
} from './entities/agency-hospital-partnership.entity';
import { Hospital } from './entities/hospital.entity';
import { CreatePartnershipDto } from './dto/create-partnership.dto';
import { UpdatePartnershipDto } from './dto/update-partnership.dto';

@Injectable()
export class PartnershipsService {
  constructor(
    @InjectRepository(AgencyHospitalPartnership)
    private readonly partnershipRepository: Repository<AgencyHospitalPartnership>,
    @InjectRepository(Hospital)
    private readonly hospitalRepository: Repository<Hospital>,
  ) {}

  /**
   * Create a new partnership
   */
  async create(
    agencyId: string,
    userId: string,
    createDto: CreatePartnershipDto,
  ): Promise<AgencyHospitalPartnership> {
    // Check if hospital exists
    const hospital = await this.hospitalRepository.findOne({
      where: { id: createDto.hospitalId },
    });

    if (!hospital) {
      throw new NotFoundException(
        `Hospital with ID ${createDto.hospitalId} not found`,
      );
    }

    // Check if partnership already exists
    const existingPartnership = await this.partnershipRepository.findOne({
      where: {
        agencyId,
        hospitalId: createDto.hospitalId,
      },
    });

    if (existingPartnership) {
      throw new ConflictException(
        'Partnership with this hospital already exists',
      );
    }

    // Validate commission structure
    if (
      createDto.commissionStructure === 'percentage' &&
      !createDto.commissionRate
    ) {
      throw new BadRequestException(
        'Commission rate is required for percentage-based structure',
      );
    }

    if (
      createDto.commissionStructure === 'tiered' &&
      (!createDto.tieredRates || createDto.tieredRates.length === 0)
    ) {
      throw new BadRequestException(
        'Tiered rates are required for tiered commission structure',
      );
    }

    // Create partnership
    const partnership = this.partnershipRepository.create({
      ...createDto,
      agencyId,
      createdBy: userId,
      status: createDto.status || PartnershipStatus.PENDING,
    });

    return await this.partnershipRepository.save(partnership);
  }

  /**
   * List all partnerships for an agency
   */
  async findAll(agencyId: string): Promise<AgencyHospitalPartnership[]> {
    return await this.partnershipRepository.find({
      where: { agencyId },
      relations: ['hospital'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get a single partnership
   */
  async findOne(
    agencyId: string,
    partnershipId: string,
  ): Promise<AgencyHospitalPartnership> {
    const partnership = await this.partnershipRepository.findOne({
      where: { id: partnershipId, agencyId },
      relations: ['hospital', 'hospital.proceduresList'],
    });

    if (!partnership) {
      throw new NotFoundException(
        `Partnership with ID ${partnershipId} not found`,
      );
    }

    return partnership;
  }

  /**
   * Update partnership terms
   */
  async update(
    agencyId: string,
    partnershipId: string,
    updateDto: UpdatePartnershipDto,
  ): Promise<AgencyHospitalPartnership> {
    const partnership = await this.findOne(agencyId, partnershipId);

    // Validate commission structure changes
    if (updateDto.commissionStructure) {
      if (
        updateDto.commissionStructure === 'percentage' &&
        !updateDto.commissionRate &&
        !partnership.commissionRate
      ) {
        throw new BadRequestException(
          'Commission rate is required for percentage-based structure',
        );
      }

      if (
        updateDto.commissionStructure === 'tiered' &&
        !updateDto.tieredRates &&
        !partnership.tieredRates
      ) {
        throw new BadRequestException(
          'Tiered rates are required for tiered commission structure',
        );
      }
    }

    // Update partnership
    Object.assign(partnership, updateDto);
    partnership.lastReviewedAt = new Date();

    return await this.partnershipRepository.save(partnership);
  }

  /**
   * Get partnership performance metrics
   */
  async getPerformance(
    agencyId: string,
    partnershipId: string,
  ): Promise<any> {
    const partnership = await this.findOne(agencyId, partnershipId);

    // Calculate key performance metrics
    const conversionRate =
      partnership.totalReferrals > 0
        ? (partnership.completedTreatments / partnership.totalReferrals) * 100
        : 0;

    const averageRevenuePerTreatment =
      partnership.completedTreatments > 0
        ? partnership.totalRevenue / partnership.completedTreatments
        : 0;

    const averageCommissionPerTreatment =
      partnership.completedTreatments > 0
        ? partnership.totalCommission / partnership.completedTreatments
        : 0;

    const effectiveCommissionRate =
      partnership.totalRevenue > 0
        ? (partnership.totalCommission / partnership.totalRevenue) * 100
        : 0;

    // Calculate partnership duration in days
    const partnershipDuration = partnership.contractStartDate
      ? Math.floor(
          (new Date().getTime() -
            new Date(partnership.contractStartDate).getTime()) /
            (1000 * 60 * 60 * 24),
        )
      : 0;

    // Calculate monthly averages
    const monthsActive = partnershipDuration > 0 ? partnershipDuration / 30 : 1;
    const averageReferralsPerMonth = partnership.totalReferrals / monthsActive;
    const averageTreatmentsPerMonth =
      partnership.completedTreatments / monthsActive;
    const averageRevenuePerMonth = partnership.totalRevenue / monthsActive;
    const averageCommissionPerMonth = partnership.totalCommission / monthsActive;

    return {
      partnershipId: partnership.id,
      hospitalName: partnership.hospital.name,
      status: partnership.status,
      partnershipDuration,
      metrics: {
        totalReferrals: partnership.totalReferrals,
        completedTreatments: partnership.completedTreatments,
        conversionRate: Number(conversionRate.toFixed(2)),
        totalRevenue: partnership.totalRevenue,
        totalCommission: partnership.totalCommission,
        averageRevenuePerTreatment: Number(
          averageRevenuePerTreatment.toFixed(2),
        ),
        averageCommissionPerTreatment: Number(
          averageCommissionPerTreatment.toFixed(2),
        ),
        effectiveCommissionRate: Number(effectiveCommissionRate.toFixed(2)),
        averageRating: partnership.averageRating,
      },
      monthlyAverages: {
        referralsPerMonth: Number(averageReferralsPerMonth.toFixed(2)),
        treatmentsPerMonth: Number(averageTreatmentsPerMonth.toFixed(2)),
        revenuePerMonth: Number(averageRevenuePerMonth.toFixed(2)),
        commissionPerMonth: Number(averageCommissionPerMonth.toFixed(2)),
      },
      contractInfo: {
        startDate: partnership.contractStartDate,
        endDate: partnership.contractEndDate,
        autoRenew: partnership.autoRenew,
        paymentTerms: partnership.paymentTerms,
        commissionDueDays: partnership.commissionDueDays,
      },
    };
  }

  /**
   * Get all active partnerships
   */
  async getActivePartnerships(
    agencyId: string,
  ): Promise<AgencyHospitalPartnership[]> {
    return await this.partnershipRepository.find({
      where: {
        agencyId,
        status: PartnershipStatus.ACTIVE,
      },
      relations: ['hospital'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Update partnership metrics (called after treatment completion)
   */
  async updateMetrics(
    agencyId: string,
    hospitalId: string,
    treatmentRevenue: number,
    commission: number,
    rating?: number,
  ): Promise<void> {
    const partnership = await this.partnershipRepository.findOne({
      where: { agencyId, hospitalId },
    });

    if (!partnership) {
      return; // Partnership doesn't exist, skip update
    }

    // Update metrics
    partnership.totalReferrals += 1;
    partnership.completedTreatments += 1;
    partnership.totalRevenue = Number(partnership.totalRevenue) + treatmentRevenue;
    partnership.totalCommission = Number(partnership.totalCommission) + commission;

    // Update average rating if provided
    if (rating !== undefined) {
      if (partnership.averageRating) {
        partnership.averageRating =
          (Number(partnership.averageRating) * (partnership.completedTreatments - 1) +
            rating) /
          partnership.completedTreatments;
      } else {
        partnership.averageRating = rating;
      }
    }

    await this.partnershipRepository.save(partnership);
  }

  /**
   * Get partnership by hospital ID
   */
  async findByHospital(
    agencyId: string,
    hospitalId: string,
  ): Promise<AgencyHospitalPartnership | null> {
    return await this.partnershipRepository.findOne({
      where: { agencyId, hospitalId },
      relations: ['hospital'],
    });
  }

  /**
   * Approve partnership
   */
  async approve(
    agencyId: string,
    partnershipId: string,
    userId: string,
  ): Promise<AgencyHospitalPartnership> {
    const partnership = await this.findOne(agencyId, partnershipId);

    partnership.status = PartnershipStatus.ACTIVE;
    partnership.approvedBy = userId;
    partnership.approvedAt = new Date();

    return await this.partnershipRepository.save(partnership);
  }

  /**
   * Suspend partnership
   */
  async suspend(
    agencyId: string,
    partnershipId: string,
  ): Promise<AgencyHospitalPartnership> {
    const partnership = await this.findOne(agencyId, partnershipId);

    partnership.status = PartnershipStatus.SUSPENDED;

    return await this.partnershipRepository.save(partnership);
  }

  /**
   * Terminate partnership
   */
  async terminate(
    agencyId: string,
    partnershipId: string,
  ): Promise<AgencyHospitalPartnership> {
    const partnership = await this.findOne(agencyId, partnershipId);

    partnership.status = PartnershipStatus.TERMINATED;

    return await this.partnershipRepository.save(partnership);
  }
}
