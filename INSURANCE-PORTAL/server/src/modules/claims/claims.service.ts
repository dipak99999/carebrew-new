import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between } from 'typeorm';
import { Claim, ClaimStatus } from './entities/claim.entity';
import { Provider } from '../providers/entities/provider.entity';
import { User } from '../users/entities/user.entity';
import { DocumentsService } from '../documents/documents.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { FilterClaimsDto } from './dto/filter-claims.dto';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../audit/entities/audit-log.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { EmailService } from '../../common/services/email.service';

@Injectable()
export class ClaimsService {
  private fraudDetectionService: any;

  constructor(
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
    @InjectRepository(Provider)
    private readonly providerRepository: Repository<Provider>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly documentsService: DocumentsService,
    private readonly auditService: AuditService,
    @Inject(forwardRef(() => NotificationsService))
    private readonly notificationsService: NotificationsService,
    private readonly emailService: EmailService,
  ) {}

  // Allow setting fraud detection service after instantiation to avoid circular dependency
  setFraudDetectionService(service: any) {
    this.fraudDetectionService = service;
  }

  async create(
    createClaimDto: CreateClaimDto,
    userId: string,
  ): Promise<Claim> {
    // Verify provider exists
    const provider = await this.providerRepository.findOne({
      where: { id: createClaimDto.providerId },
    });

    if (!provider) {
      throw new NotFoundException(
        `Provider with ID ${createClaimDto.providerId} not found`,
      );
    }

    // Validate pre-authorization if provided
    if (createClaimDto.preAuthorizationId) {
      // Query pre-authorization directly using raw query to avoid circular dependency
      const preAuth = await this.claimRepository.query(
        `SELECT * FROM pre_authorizations WHERE id = ? AND deletedAt IS NULL LIMIT 1`,
        [createClaimDto.preAuthorizationId],
      );

      if (!preAuth || preAuth.length === 0) {
        throw new NotFoundException(
          `Pre-authorization with ID ${createClaimDto.preAuthorizationId} not found`,
        );
      }

      const preAuthRecord = preAuth[0];

      if (preAuthRecord.status !== 'approved') {
        throw new BadRequestException(
          'Pre-authorization must be approved before creating a claim',
        );
      }

      // Check if pre-authorization is expired
      if (preAuthRecord.expiryDate && new Date(preAuthRecord.expiryDate) < new Date()) {
        throw new BadRequestException('Pre-authorization has expired');
      }
    }

    // Generate claim number
    const claimNumber = await this.generateClaimNumber();

    // Create claim
    const claim = this.claimRepository.create({
      ...createClaimDto,
      claimNumber,
      submittedAt: new Date(),
      status: ClaimStatus.PENDING,
    });

    const savedClaim = await this.claimRepository.save(claim);

    // Create audit log
    await this.auditService.createAuditLog(
      'claim',
      savedClaim.id,
      AuditAction.CREATED,
      userId,
      { claim: savedClaim },
    );

    return savedClaim;
  }

  async findAll(
    filters: FilterClaimsDto,
  ): Promise<{ data: Claim[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 20, search, fromDate, toDate, ...rest } = filters;

    const skip = (page - 1) * limit;

    const where: any = {};

    // Apply filters
    if (rest.status) {
      where.status = rest.status;
    }

    if (rest.claimType) {
      where.claimType = rest.claimType;
    }

    if (rest.providerId) {
      where.providerId = rest.providerId;
    }

    if (rest.assignedTo) {
      where.assignedToId = rest.assignedTo;
    }

    if (search) {
      where.patientName = Like(`%${search}%`);
    }

    if (fromDate && toDate) {
      where.treatmentDate = Between(new Date(fromDate), new Date(toDate));
    } else if (fromDate) {
      where.treatmentDate = Between(new Date(fromDate), new Date('2100-01-01'));
    } else if (toDate) {
      where.treatmentDate = Between(new Date('1900-01-01'), new Date(toDate));
    }

    const [data, total] = await this.claimRepository.findAndCount({
      where,
      relations: ['provider', 'assignedTo'],
      skip,
      take: limit,
      order: { submittedAt: 'DESC' },
    });

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<Claim> {
    const claim = await this.claimRepository.findOne({
      where: { id },
      relations: ['provider', 'assignedTo', 'documents'],
    });

    if (!claim) {
      throw new NotFoundException(`Claim with ID ${id} not found`);
    }

    return claim;
  }

  async update(id: string, updateClaimDto: UpdateClaimDto): Promise<Claim> {
    const claim = await this.findOne(id);

    // If providerId is being updated, verify it exists
    if (updateClaimDto.providerId) {
      const provider = await this.providerRepository.findOne({
        where: { id: updateClaimDto.providerId },
      });

      if (!provider) {
        throw new NotFoundException(
          `Provider with ID ${updateClaimDto.providerId} not found`,
        );
      }
    }

    Object.assign(claim, updateClaimDto);

    return await this.claimRepository.save(claim);
  }

  async remove(id: string): Promise<void> {
    const claim = await this.findOne(id);
    await this.claimRepository.softRemove(claim);
  }

  // Workflow methods
  async submit(id: string): Promise<Claim> {
    const claim = await this.findOne(id);

    if (claim.status !== ClaimStatus.PENDING) {
      throw new BadRequestException(
        'Only pending claims can be submitted for review',
      );
    }

    claim.status = ClaimStatus.UNDER_REVIEW;
    claim.reviewedAt = new Date();

    const savedClaim = await this.claimRepository.save(claim);

    // Trigger fraud scan automatically (non-blocking)
    if (this.fraudDetectionService) {
      try {
        await this.fraudDetectionService.scanClaim(id);
      } catch (error) {
        // Log error but don't block claim submission
        console.error(`Fraud scan failed for claim ${id}:`, error.message);
      }
    }

    return savedClaim;
  }

  async verify(id: string, notes?: string, userId?: string): Promise<Claim> {
    const claim = await this.findOne(id);

    if (claim.status !== ClaimStatus.UNDER_REVIEW) {
      throw new BadRequestException('Only claims under review can be verified');
    }

    claim.status = ClaimStatus.VERIFIED;
    claim.verifiedAt = new Date();

    if (notes) {
      claim.reviewerNotes = notes;
    }

    return await this.claimRepository.save(claim);
  }

  async approve(
    id: string,
    approvedAmount: number,
    notes?: string,
    userId?: string,
  ): Promise<Claim> {
    const claim = await this.findOne(id);
    const oldStatus = claim.status;

    if (claim.status !== ClaimStatus.VERIFIED) {
      throw new BadRequestException('Only verified claims can be approved');
    }

    if (approvedAmount > claim.claimedAmount) {
      throw new BadRequestException(
        'Approved amount cannot exceed claimed amount',
      );
    }

    claim.status = ClaimStatus.APPROVED;
    claim.approvedAmount = approvedAmount;
    claim.approvedAt = new Date();

    if (notes) {
      claim.reviewerNotes = notes;
    }

    // Update provider statistics
    await this.updateProviderStats(claim.providerId);

    const savedClaim = await this.claimRepository.save(claim);

    // Create audit log
    if (userId) {
      await this.auditService.createAuditLog(
        'claim',
        savedClaim.id,
        AuditAction.APPROVED,
        userId,
        {
          before: { status: oldStatus },
          after: { status: savedClaim.status, approvedAmount },
        },
      );
    }

    // Send notification
    if (claim.assignedToId) {
      await this.notificationsService.notifyClaimStatusChange(
        savedClaim.id,
        savedClaim.claimNumber,
        oldStatus,
        savedClaim.status,
        claim.assignedToId,
      );
    }

    // Send email
    if (claim.assignedTo) {
      await this.emailService.sendClaimApproved(savedClaim, claim.assignedTo);
    }

    // Auto-create payment if not already exists
    try {
      // Check if payment exists using raw query
      const existingPayment = await this.claimRepository.query(
        `SELECT * FROM payments WHERE claimId = ? AND deletedAt IS NULL LIMIT 1`,
        [id],
      );

      if (!existingPayment || existingPayment.length === 0) {
        // Generate payment number
        const year = new Date().getFullYear();
        const paymentCount = await this.claimRepository.query(
          `SELECT COUNT(*) as count FROM payments WHERE deletedAt IS NULL`,
        );
        const sequence = (Number(paymentCount[0].count) + 1).toString().padStart(5, '0');
        const paymentNumber = `PAY-${year}-${sequence}`;

        // Insert payment using raw query
        await this.claimRepository.query(
          `INSERT INTO payments (id, paymentNumber, claimId, amount, currency, paymentMethod, recipientName, status, createdAt, updatedAt)
           VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
          [
            paymentNumber,
            id,
            approvedAmount,
            claim.currency || 'USD',
            'bank_transfer',
            claim.provider.name,
            'pending',
          ],
        );
      }
    } catch (error) {
      console.error('Failed to auto-create payment:', error.message);
      // Don't fail the approval if payment creation fails
    }

    return savedClaim;
  }

  async reject(
    id: string,
    rejectionReason: string,
    userId?: string,
  ): Promise<Claim> {
    const claim = await this.findOne(id);
    const oldStatus = claim.status;

    if (
      ![
        ClaimStatus.UNDER_REVIEW,
        ClaimStatus.VERIFIED,
        ClaimStatus.PENDING,
      ].includes(claim.status)
    ) {
      throw new BadRequestException(
        'Only pending, under review, or verified claims can be rejected',
      );
    }

    claim.status = ClaimStatus.REJECTED;
    claim.rejectionReason = rejectionReason;
    claim.rejectedAt = new Date();

    // Update provider statistics
    await this.updateProviderStats(claim.providerId);

    const savedClaim = await this.claimRepository.save(claim);

    // Create audit log
    if (userId) {
      await this.auditService.createAuditLog(
        'claim',
        savedClaim.id,
        AuditAction.REJECTED,
        userId,
        {
          before: { status: oldStatus },
          after: { status: savedClaim.status, rejectionReason },
        },
      );
    }

    // Send notification
    if (claim.assignedToId) {
      await this.notificationsService.notifyClaimStatusChange(
        savedClaim.id,
        savedClaim.claimNumber,
        oldStatus,
        savedClaim.status,
        claim.assignedToId,
      );
    }

    // Send email
    if (claim.assignedTo) {
      await this.emailService.sendClaimRejected(savedClaim, claim.assignedTo);
    }

    return savedClaim;
  }

  async assign(id: string, assignedTo: string): Promise<Claim> {
    const claim = await this.findOne(id);

    // Verify user exists
    const user = await this.userRepository.findOne({
      where: { id: assignedTo },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${assignedTo} not found`);
    }

    claim.assignedToId = assignedTo;
    claim.assignedAt = new Date();

    return await this.claimRepository.save(claim);
  }

  async getTimeline(id: string): Promise<any[]> {
    const claim = await this.findOne(id);

    const timeline = [];

    if (claim.submittedAt) {
      timeline.push({
        status: ClaimStatus.PENDING,
        timestamp: claim.submittedAt,
        label: 'Claim Submitted',
      });
    }

    if (claim.reviewedAt) {
      timeline.push({
        status: ClaimStatus.UNDER_REVIEW,
        timestamp: claim.reviewedAt,
        label: 'Under Review',
      });
    }

    if (claim.verifiedAt) {
      timeline.push({
        status: ClaimStatus.VERIFIED,
        timestamp: claim.verifiedAt,
        label: 'Verified',
      });
    }

    if (claim.approvedAt) {
      timeline.push({
        status: ClaimStatus.APPROVED,
        timestamp: claim.approvedAt,
        label: 'Approved',
      });
    }

    if (claim.rejectedAt) {
      timeline.push({
        status: ClaimStatus.REJECTED,
        timestamp: claim.rejectedAt,
        label: 'Rejected',
      });
    }

    if (claim.paidAt) {
      timeline.push({
        status: ClaimStatus.PAID,
        timestamp: claim.paidAt,
        label: 'Paid',
      });
    }

    // Sort by timestamp
    timeline.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

    return timeline;
  }

  // Helper methods
  async generateClaimNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    const claimNumber = `CLM-${year}-${randomNum}`;

    // Check if claim number already exists
    const existingClaim = await this.claimRepository.findOne({
      where: { claimNumber },
    });

    if (existingClaim) {
      // Recursively generate a new number if collision occurs
      return this.generateClaimNumber();
    }

    return claimNumber;
  }

  async updateProviderStats(providerId: string): Promise<void> {
    const provider = await this.providerRepository.findOne({
      where: { id: providerId },
    });

    if (!provider) {
      return;
    }

    // Get all claims for this provider
    const claims = await this.claimRepository.find({
      where: { providerId },
    });

    // Calculate statistics
    const totalClaims = claims.length;
    const approvedClaims = claims.filter(
      (c) => c.status === ClaimStatus.APPROVED,
    ).length;
    const rejectedClaims = claims.filter(
      (c) => c.status === ClaimStatus.REJECTED,
    ).length;

    const totalClaimValue = claims.reduce(
      (sum, c) => sum + Number(c.claimedAmount),
      0,
    );

    const approvalRate =
      totalClaims > 0 ? (approvedClaims / totalClaims) * 100 : 0;

    // Update provider
    provider.totalClaims = totalClaims;
    provider.approvedClaims = approvedClaims;
    provider.rejectedClaims = rejectedClaims;
    provider.totalClaimValue = totalClaimValue;
    provider.approvalRate = approvalRate;

    await this.providerRepository.save(provider);
  }
}
