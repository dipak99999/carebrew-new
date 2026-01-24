import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InsuranceClaim, ClaimStatus } from './entities/insurance-claim.entity';
import { Invoice, InvoiceStatus } from './entities/invoice.entity';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { ProcessClaimDto } from './dto/process-claim.dto';
import { generateFormattedNumber } from '../../common/utils/number-generator.util';

@Injectable()
export class ClaimsService {
  constructor(
    @InjectRepository(InsuranceClaim)
    private claimRepository: Repository<InsuranceClaim>,
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
  ) {}

  /**
   * Create a new insurance claim with auto-generated claim number
   */
  async create(createClaimDto: CreateClaimDto, userId?: string): Promise<InsuranceClaim> {
    // Generate claim number
    const claimNumber = await generateFormattedNumber(
      'CLM',
      this.claimRepository,
      'claimNumber',
    );

    const claim = this.claimRepository.create({
      ...createClaimDto,
      claimNumber,
      status: ClaimStatus.DRAFT,
    });

    const savedClaim = await this.claimRepository.save(claim);

    // If linked to an invoice, update the invoice
    if (createClaimDto.invoiceId) {
      await this.invoiceRepository.update(createClaimDto.invoiceId, {
        insuranceClaimId: savedClaim.id,
      });
    }

    return savedClaim;
  }

  /**
   * Find all claims with optional filters
   */
  async findAll(filters?: {
    status?: ClaimStatus;
    patientId?: string;
    invoiceId?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: InsuranceClaim[]; total: number; page: number; limit: number }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const queryBuilder = this.claimRepository
      .createQueryBuilder('claim')
      .leftJoinAndSelect('claim.patient', 'patient')
      .leftJoinAndSelect('claim.invoice', 'invoice')
      .leftJoinAndSelect('claim.treatment', 'treatment')
      .leftJoinAndSelect('claim.submittedBy', 'submittedBy')
      .orderBy('claim.createdAt', 'DESC');

    if (filters?.status) {
      queryBuilder.andWhere('claim.status = :status', {
        status: filters.status,
      });
    }

    if (filters?.patientId) {
      queryBuilder.andWhere('claim.patientId = :patientId', {
        patientId: filters.patientId,
      });
    }

    if (filters?.invoiceId) {
      queryBuilder.andWhere('claim.invoiceId = :invoiceId', {
        invoiceId: filters.invoiceId,
      });
    }

    if (filters?.startDate && filters?.endDate) {
      queryBuilder.andWhere('claim.submittedDate BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    const [data, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit };
  }

  /**
   * Find one claim by ID
   */
  async findOne(id: string): Promise<InsuranceClaim> {
    const claim = await this.claimRepository.findOne({
      where: { id },
      relations: ['patient', 'invoice', 'treatment', 'submittedBy'],
    });

    if (!claim) {
      throw new NotFoundException(`Claim with ID ${id} not found`);
    }

    return claim;
  }

  /**
   * Update a claim (only draft claims can be fully updated)
   */
  async update(
    id: string,
    updateClaimDto: UpdateClaimDto,
    userId?: string,
  ): Promise<InsuranceClaim> {
    const claim = await this.findOne(id);

    if (claim.status !== ClaimStatus.DRAFT) {
      throw new BadRequestException('Only draft claims can be fully updated');
    }

    Object.assign(claim, updateClaimDto);

    return await this.claimRepository.save(claim);
  }

  /**
   * Submit claim to insurance
   */
  async submit(
    id: string,
    submissionMethod: string,
    userId?: string,
  ): Promise<InsuranceClaim> {
    const claim = await this.findOne(id);

    if (claim.status !== ClaimStatus.DRAFT) {
      throw new BadRequestException('Only draft claims can be submitted');
    }

    // Validate required fields
    if (!claim.insuranceProvider || !claim.policyNumber) {
      throw new BadRequestException(
        'Insurance provider and policy number are required to submit a claim',
      );
    }

    if (!claim.claimedAmount || claim.claimedAmount <= 0) {
      throw new BadRequestException('Claimed amount must be greater than 0');
    }

    claim.status = ClaimStatus.SUBMITTED;
    claim.submittedDate = new Date();
    claim.submittedById = userId ?? null;
    claim.submissionMethod = submissionMethod as any;

    return await this.claimRepository.save(claim);
  }

  /**
   * Process claim (approve/reject/partial approval)
   */
  async process(
    id: string,
    processClaimDto: ProcessClaimDto,
    userId?: string,
  ): Promise<InsuranceClaim> {
    const claim = await this.findOne(id);

    if (
      ![
        ClaimStatus.SUBMITTED,
        ClaimStatus.PENDING_REVIEW,
        ClaimStatus.UNDER_REVIEW,
      ].includes(claim.status)
    ) {
      throw new BadRequestException(
        'Only submitted or under review claims can be processed',
      );
    }

    const { status, approvedAmount, rejectionReason, insuranceReferenceNumber } =
      processClaimDto;

    claim.status = status;

    if (insuranceReferenceNumber) {
      claim.insuranceReferenceNumber = insuranceReferenceNumber;
    }

    // Handle approval
    if (status === ClaimStatus.APPROVED || status === ClaimStatus.PARTIALLY_APPROVED) {
      if (!approvedAmount || approvedAmount <= 0) {
        throw new BadRequestException('Approved amount must be greater than 0');
      }

      claim.approvedAmount = approvedAmount;
      claim.approvedDate = new Date();

      if (approvedAmount < claim.claimedAmount) {
        claim.status = ClaimStatus.PARTIALLY_APPROVED;
        claim.rejectedAmount = Number(claim.claimedAmount) - Number(approvedAmount);
      }

      // Update linked invoice if exists
      if (claim.invoiceId) {
        await this.invoiceRepository.update(claim.invoiceId, {
          insuranceCoveredAmount: approvedAmount,
          patientResponsibility:
            Number(claim.claimedAmount) - Number(approvedAmount),
        });
      }
    }

    // Handle rejection
    if (status === ClaimStatus.REJECTED) {
      if (!rejectionReason) {
        throw new BadRequestException('Rejection reason is required');
      }

      claim.rejectionDate = new Date();
      claim.rejectionReason = rejectionReason;
      claim.rejectedAmount = claim.claimedAmount;
    }

    return await this.claimRepository.save(claim);
  }

  /**
   * Record settlement for a claim
   */
  async recordSettlement(
    id: string,
    settlementAmount: number,
    settlementDate?: Date,
  ): Promise<InsuranceClaim> {
    const claim = await this.findOne(id);

    if (
      claim.status !== ClaimStatus.APPROVED &&
      claim.status !== ClaimStatus.PARTIALLY_APPROVED
    ) {
      throw new BadRequestException(
        'Only approved claims can have settlement recorded',
      );
    }

    claim.paidAmount = settlementAmount;
    claim.actualSettlementDate = settlementDate || new Date();
    claim.status = ClaimStatus.PAID;

    // Update linked invoice if exists
    if (claim.invoiceId) {
      const invoice = await this.invoiceRepository.findOne({
        where: { id: claim.invoiceId },
      });

      if (invoice) {
        // Record insurance payment on invoice
        const paymentTransactions = invoice.paymentTransactions || [];
        paymentTransactions.push({
          date: new Date().toISOString(),
          amount: settlementAmount,
          method: 'insurance',
          reference: claim.claimNumber,
          processedBy: 'insurance',
        });

        const newPaidAmount = Number(invoice.paidAmount) + Number(settlementAmount);
        const newBalanceDue = Number(invoice.totalAmount) - newPaidAmount;

        await this.invoiceRepository.update(claim.invoiceId, {
          paidAmount: newPaidAmount,
          balanceDue: newBalanceDue,
          status: newBalanceDue === 0 ? InvoiceStatus.PAID : invoice.status,
          paymentTransactions,
        });
      }
    }

    return await this.claimRepository.save(claim);
  }

  /**
   * Get claims summary statistics
   */
  async getClaimsSummary(filters?: {
    startDate?: string;
    endDate?: string;
  }): Promise<{
    totalClaims: number;
    totalClaimedAmount: number;
    totalApprovedAmount: number;
    totalPaidAmount: number;
    approvalRate: number;
    byStatus: Record<string, number>;
  }> {
    const queryBuilder = this.claimRepository.createQueryBuilder('claim');

    if (filters?.startDate && filters?.endDate) {
      queryBuilder.where('claim.submittedDate BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    const claims = await queryBuilder.getMany();

    const totalClaims = claims.length;
    const totalClaimedAmount = claims.reduce(
      (sum, claim) => sum + Number(claim.claimedAmount),
      0,
    );
    const totalApprovedAmount = claims.reduce(
      (sum, claim) => sum + Number(claim.approvedAmount),
      0,
    );
    const totalPaidAmount = claims.reduce(
      (sum, claim) => sum + Number(claim.paidAmount),
      0,
    );

    const approvedClaims = claims.filter(
      (c) =>
        c.status === ClaimStatus.APPROVED ||
        c.status === ClaimStatus.PARTIALLY_APPROVED ||
        c.status === ClaimStatus.PAID,
    );
    const approvalRate =
      totalClaims > 0 ? (approvedClaims.length / totalClaims) * 100 : 0;

    const byStatus = claims.reduce(
      (acc, claim) => {
        acc[claim.status] = (acc[claim.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    return {
      totalClaims,
      totalClaimedAmount: Math.round(totalClaimedAmount * 100) / 100,
      totalApprovedAmount: Math.round(totalApprovedAmount * 100) / 100,
      totalPaidAmount: Math.round(totalPaidAmount * 100) / 100,
      approvalRate: Math.round(approvalRate * 100) / 100,
      byStatus,
    };
  }
}
