import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import {
  PreAuthorization,
  PreAuthStatus,
} from './entities/pre-authorization.entity';
import { Provider } from '../providers/entities/provider.entity';
import { User } from '../users/entities/user.entity';
import { Claim } from '../claims/entities/claim.entity';
import { CreatePreAuthDto } from './dto/create-pre-auth.dto';
import { UpdatePreAuthDto } from './dto/update-pre-auth.dto';
import { ApprovePreAuthDto } from './dto/approve-pre-auth.dto';
import { DenyPreAuthDto } from './dto/deny-pre-auth.dto';
import { FilterPreAuthDto } from './dto/filter-pre-auth.dto';

@Injectable()
export class PreAuthorizationService {
  constructor(
    @InjectRepository(PreAuthorization)
    private readonly preAuthRepository: Repository<PreAuthorization>,
    @InjectRepository(Provider)
    private readonly providerRepository: Repository<Provider>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
  ) {}

  async create(createPreAuthDto: CreatePreAuthDto): Promise<PreAuthorization> {
    // Verify provider exists
    const provider = await this.providerRepository.findOne({
      where: { id: createPreAuthDto.providerId },
    });

    if (!provider) {
      throw new NotFoundException(
        `Provider with ID ${createPreAuthDto.providerId} not found`,
      );
    }

    // Generate auth number
    const authNumber = await this.generateAuthNumber();

    // Create pre-authorization
    const preAuth = this.preAuthRepository.create({
      ...createPreAuthDto,
      authNumber,
      status: PreAuthStatus.PENDING,
    });

    return await this.preAuthRepository.save(preAuth);
  }

  async findAll(
    filters: FilterPreAuthDto,
  ): Promise<{
    data: PreAuthorization[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { page = 1, limit = 20, dateFrom, dateTo, ...rest } = filters;

    const skip = (page - 1) * limit;

    const where: any = {};

    // Apply filters
    if (rest.status) {
      where.status = rest.status;
    }

    if (rest.urgencyLevel) {
      where.urgencyLevel = rest.urgencyLevel;
    }

    if (rest.providerId) {
      where.providerId = rest.providerId;
    }

    if (dateFrom && dateTo) {
      where.requestedDate = Between(new Date(dateFrom), new Date(dateTo));
    } else if (dateFrom) {
      where.requestedDate = Between(new Date(dateFrom), new Date('2100-01-01'));
    } else if (dateTo) {
      where.requestedDate = Between(new Date('1900-01-01'), new Date(dateTo));
    }

    const [data, total] = await this.preAuthRepository.findAndCount({
      where,
      relations: ['provider', 'reviewedBy'],
      skip,
      take: limit,
      order: { requestedDate: 'DESC' },
    });

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<PreAuthorization> {
    const preAuth = await this.preAuthRepository.findOne({
      where: { id },
      relations: ['provider', 'reviewedBy', 'claim'],
    });

    if (!preAuth) {
      throw new NotFoundException(`Pre-authorization with ID ${id} not found`);
    }

    return preAuth;
  }

  async update(
    id: string,
    updatePreAuthDto: UpdatePreAuthDto,
  ): Promise<PreAuthorization> {
    const preAuth = await this.findOne(id);

    // Only allow updates for pending pre-authorizations
    if (preAuth.status !== PreAuthStatus.PENDING) {
      throw new BadRequestException(
        'Only pending pre-authorizations can be updated',
      );
    }

    // If providerId is being updated, verify it exists
    if (updatePreAuthDto.providerId) {
      const provider = await this.providerRepository.findOne({
        where: { id: updatePreAuthDto.providerId },
      });

      if (!provider) {
        throw new NotFoundException(
          `Provider with ID ${updatePreAuthDto.providerId} not found`,
        );
      }
    }

    Object.assign(preAuth, updatePreAuthDto);

    return await this.preAuthRepository.save(preAuth);
  }

  async approve(
    id: string,
    approvePreAuthDto: ApprovePreAuthDto,
    userId: string,
  ): Promise<PreAuthorization> {
    const preAuth = await this.findOne(id);

    // Verify pre-auth can be approved
    if (preAuth.status !== PreAuthStatus.PENDING) {
      throw new BadRequestException(
        'Only pending pre-authorizations can be approved',
      );
    }

    // Verify approved amount doesn't exceed estimated cost
    if (approvePreAuthDto.approvedAmount > preAuth.estimatedCost) {
      throw new BadRequestException(
        'Approved amount cannot exceed estimated cost',
      );
    }

    // Calculate expiry date (default: 90 days from approval)
    const expiryDate = approvePreAuthDto.expiryDate
      ? new Date(approvePreAuthDto.expiryDate)
      : this.calculateExpiryDate(90);

    // Update pre-authorization
    preAuth.status = PreAuthStatus.APPROVED;
    preAuth.approvedAmount = approvePreAuthDto.approvedAmount;
    preAuth.approvedDate = new Date();
    preAuth.expiryDate = expiryDate;
    preAuth.reviewedById = userId;

    if (approvePreAuthDto.reviewerNotes) {
      preAuth.reviewerNotes = approvePreAuthDto.reviewerNotes;
    }

    // Run coverage analysis
    const coverageAnalysis = await this.analyzeCoverage(id);
    preAuth.coverageAnalysis = coverageAnalysis;
    preAuth.isWithinCoverage = coverageAnalysis.isWithinCoverage;

    return await this.preAuthRepository.save(preAuth);
  }

  async deny(
    id: string,
    denyPreAuthDto: DenyPreAuthDto,
    userId: string,
  ): Promise<PreAuthorization> {
    const preAuth = await this.findOne(id);

    // Verify pre-auth can be denied
    if (preAuth.status !== PreAuthStatus.PENDING) {
      throw new BadRequestException(
        'Only pending pre-authorizations can be denied',
      );
    }

    // Update pre-authorization
    preAuth.status = PreAuthStatus.DENIED;
    preAuth.denialReason = denyPreAuthDto.denialReason;
    preAuth.reviewedById = userId;

    return await this.preAuthRepository.save(preAuth);
  }

  async analyzeCoverage(id: string): Promise<{
    isWithinCoverage: boolean;
    coverageLimit: number;
    usedCoverage: number;
    remainingCoverage: number;
    exclusions: string[];
    requiresReview: boolean;
  }> {
    const preAuth = await this.findOne(id);

    // Get all claims for this patient/policy to calculate used coverage
    const claims = await this.claimRepository.find({
      where: {
        patientId: preAuth.patientId,
        policyNumber: preAuth.policyNumber,
      },
    });

    // Calculate used coverage from approved/paid claims
    const usedCoverage = claims
      .filter((c) => c.approvedAmount)
      .reduce((sum, c) => sum + Number(c.approvedAmount), 0);

    // For demonstration purposes, we'll use a default coverage limit
    // In a real system, this would come from a policy database
    const coverageLimit = claims[0]?.coverageLimit
      ? Number(claims[0].coverageLimit)
      : 100000;

    const remainingCoverage = coverageLimit - usedCoverage;

    // Check if procedure is excluded (basic example - would be more complex in real system)
    const excludedProcedures = ['cosmetic', 'experimental'];
    const exclusions: string[] = [];

    if (
      excludedProcedures.some((excluded) =>
        preAuth.procedure.toLowerCase().includes(excluded),
      )
    ) {
      exclusions.push(`Procedure "${preAuth.procedure}" is not covered`);
    }

    // Determine if within coverage
    const estimatedCost = Number(preAuth.estimatedCost);
    const isWithinCoverage =
      estimatedCost <= remainingCoverage && exclusions.length === 0;

    // Determine if requires manual review
    const requiresReview =
      estimatedCost > 50000 || // High-value procedures
      remainingCoverage < estimatedCost * 1.2 || // Close to limit
      exclusions.length > 0; // Has exclusions

    return {
      isWithinCoverage,
      coverageLimit,
      usedCoverage,
      remainingCoverage,
      exclusions,
      requiresReview,
    };
  }

  async checkMedicalNecessity(id: string): Promise<{
    isValid: boolean;
    issues: string[];
    recommendation: string;
  }> {
    const preAuth = await this.findOne(id);

    const issues: string[] = [];

    // Check if justification is provided
    if (
      !preAuth.medicalNecessityJustification ||
      preAuth.medicalNecessityJustification.trim().length < 50
    ) {
      issues.push(
        'Medical necessity justification is too short or missing (minimum 50 characters)',
      );
    }

    // Check if diagnosis code is provided
    if (!preAuth.diagnosisCode) {
      issues.push('Diagnosis code is required for medical necessity validation');
    }

    // Check if procedure code is provided
    if (!preAuth.procedureCode) {
      issues.push('Procedure code is required for medical necessity validation');
    }

    // Basic validation: Check if procedure and diagnosis are related
    // In a real system, this would use medical coding databases (ICD-10, CPT)
    const diagnosisKeywords = preAuth.diagnosis.toLowerCase().split(' ');
    const procedureKeywords = preAuth.procedure.toLowerCase().split(' ');

    const hasCommonKeywords = diagnosisKeywords.some((keyword) =>
      procedureKeywords.includes(keyword),
    );

    if (!hasCommonKeywords && diagnosisKeywords.length > 0) {
      issues.push(
        'Procedure may not be directly related to diagnosis - requires manual review',
      );
    }

    const isValid = issues.length === 0;

    const recommendation = isValid
      ? 'Medical necessity validation passed - can proceed with approval'
      : 'Medical necessity validation requires manual review by medical staff';

    return {
      isValid,
      issues,
      recommendation,
    };
  }

  // Helper methods
  async generateAuthNumber(): Promise<string> {
    const year = new Date().getFullYear();

    // Get the count of pre-authorizations this year
    const count = await this.preAuthRepository.count({
      where: {
        authNumber: Between(`AUTH-${year}-00000`, `AUTH-${year}-99999`),
      },
    });

    const sequence = (count + 1).toString().padStart(5, '0');
    const authNumber = `AUTH-${year}-${sequence}`;

    // Check if auth number already exists
    const existingPreAuth = await this.preAuthRepository.findOne({
      where: { authNumber },
    });

    if (existingPreAuth) {
      // Recursively generate a new number if collision occurs
      return this.generateAuthNumber();
    }

    return authNumber;
  }

  calculateExpiryDate(days: number = 90): Date {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + days);
    return expiryDate;
  }
}
