import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Proposal, ProposalStatus } from './entities/proposal.entity';
import { TreatmentRequest } from '../treatment-requests/entities/treatment-request.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Hospital } from '../hospitals/entities/hospital.entity';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { UpdateProposalDto } from './dto/update-proposal.dto';

@Injectable()
export class ProposalsService {
  constructor(
    @InjectRepository(Proposal)
    private readonly proposalRepository: Repository<Proposal>,
    @InjectRepository(TreatmentRequest)
    private readonly treatmentRequestRepository: Repository<TreatmentRequest>,
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
    @InjectRepository(Hospital)
    private readonly hospitalRepository: Repository<Hospital>,
  ) {}

  /**
   * Create a new proposal
   */
  async create(
    agencyId: string,
    createDto: CreateProposalDto,
  ): Promise<Proposal> {
    // Validate treatment request belongs to agency
    const treatmentRequest = await this.treatmentRequestRepository.findOne({
      where: { id: createDto.treatmentRequestId, agencyId },
    });

    if (!treatmentRequest) {
      throw new NotFoundException(
        `Treatment request with ID ${createDto.treatmentRequestId} not found`,
      );
    }

    // Validate patient belongs to agency
    const patient = await this.patientRepository.findOne({
      where: { id: createDto.patientId, agencyId },
    });

    if (!patient) {
      throw new NotFoundException(
        `Patient with ID ${createDto.patientId} not found`,
      );
    }

    // Validate hospital belongs to agency
    const hospital = await this.hospitalRepository.findOne({
      where: { id: createDto.hospitalId },
    });

    if (!hospital) {
      throw new NotFoundException(
        `Hospital with ID ${createDto.hospitalId} not found`,
      );
    }

    // Create proposal
    const proposal = this.proposalRepository.create({
      ...createDto,
      agencyId,
      status: ProposalStatus.PENDING,
      submittedAt: new Date(),
      negotiationRound: 0,
      hospitalStayCost: createDto.hospitalStayCost || 0,
      medicationCost: createDto.medicationCost || 0,
      testsCost: createDto.testsCost || 0,
      otherCosts: createDto.otherCosts || 0,
      currency: createDto.currency || 'USD',
    });

    return await this.proposalRepository.save(proposal);
  }

  /**
   * List all proposals with filtering
   */
  async findAll(
    agencyId: string,
    filters?: {
      page?: number;
      limit?: number;
      search?: string;
      status?: ProposalStatus;
      treatmentRequestId?: string;
      patientId?: string;
      hospitalId?: string;
    },
  ): Promise<{
    data: Proposal[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      page = 1,
      limit = 20,
      search,
      status,
      treatmentRequestId,
      patientId,
      hospitalId,
    } = filters || {};

    const query = this.proposalRepository
      .createQueryBuilder('proposal')
      .leftJoinAndSelect('proposal.treatmentRequest', 'treatmentRequest')
      .leftJoinAndSelect('proposal.patient', 'patient')
      .leftJoinAndSelect('proposal.hospital', 'hospital')
      .where('proposal.agencyId = :agencyId', { agencyId });

    // Search filter
    if (search) {
      query.andWhere(
        '(proposal.treatmentType LIKE :search OR proposal.treatmentDescription LIKE :search OR patient.firstName LIKE :search OR patient.lastName LIKE :search OR hospital.name LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Status filter
    if (status) {
      query.andWhere('proposal.status = :status', { status });
    }

    // Treatment request filter
    if (treatmentRequestId) {
      query.andWhere('proposal.treatmentRequestId = :treatmentRequestId', {
        treatmentRequestId,
      });
    }

    // Patient filter
    if (patientId) {
      query.andWhere('proposal.patientId = :patientId', { patientId });
    }

    // Hospital filter
    if (hospitalId) {
      query.andWhere('proposal.hospitalId = :hospitalId', { hospitalId });
    }

    // Pagination
    const skip = (page - 1) * limit;
    query.skip(skip).take(limit);

    // Order by most recent
    query.orderBy('proposal.createdAt', 'DESC');

    const [data, total] = await query.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  /**
   * Get a single proposal by ID
   */
  async findOne(agencyId: string, id: string): Promise<Proposal> {
    const proposal = await this.proposalRepository.findOne({
      where: { id, agencyId },
      relations: ['treatmentRequest', 'patient', 'hospital'],
    });

    if (!proposal) {
      throw new NotFoundException(`Proposal with ID ${id} not found`);
    }

    return proposal;
  }

  /**
   * Update a proposal
   */
  async update(
    agencyId: string,
    id: string,
    updateDto: UpdateProposalDto,
  ): Promise<Proposal> {
    const proposal = await this.findOne(agencyId, id);

    // Only allow updates for pending, under review, or negotiating proposals
    if (
      ![
        ProposalStatus.PENDING,
        ProposalStatus.UNDER_REVIEW,
        ProposalStatus.NEGOTIATING,
      ].includes(proposal.status)
    ) {
      throw new BadRequestException(
        'Cannot update a proposal that has been accepted, rejected, or expired',
      );
    }

    // Update proposal
    Object.assign(proposal, updateDto);
    return await this.proposalRepository.save(proposal);
  }

  /**
   * Accept a proposal
   */
  async accept(
    agencyId: string,
    id: string,
    userId: string,
  ): Promise<Proposal> {
    const proposal = await this.findOne(agencyId, id);

    // Only allow accepting pending, under review, or negotiating proposals
    if (
      ![
        ProposalStatus.PENDING,
        ProposalStatus.UNDER_REVIEW,
        ProposalStatus.NEGOTIATING,
      ].includes(proposal.status)
    ) {
      throw new BadRequestException(
        'Cannot accept a proposal that has already been accepted, rejected, or expired',
      );
    }

    proposal.status = ProposalStatus.ACCEPTED;
    proposal.acceptedAt = new Date();
    proposal.reviewedAt = proposal.reviewedAt || new Date();

    return await this.proposalRepository.save(proposal);
  }

  /**
   * Reject a proposal
   */
  async reject(
    agencyId: string,
    id: string,
    rejectionReason?: string,
  ): Promise<Proposal> {
    const proposal = await this.findOne(agencyId, id);

    // Only allow rejecting pending, under review, or negotiating proposals
    if (
      ![
        ProposalStatus.PENDING,
        ProposalStatus.UNDER_REVIEW,
        ProposalStatus.NEGOTIATING,
      ].includes(proposal.status)
    ) {
      throw new BadRequestException(
        'Cannot reject a proposal that has already been accepted, rejected, or expired',
      );
    }

    proposal.status = ProposalStatus.REJECTED;
    proposal.rejectedAt = new Date();
    proposal.reviewedAt = proposal.reviewedAt || new Date();
    proposal.rejectionReason = rejectionReason;

    return await this.proposalRepository.save(proposal);
  }

  /**
   * Start negotiation on a proposal
   */
  async negotiate(
    agencyId: string,
    id: string,
    negotiationNotes?: string,
  ): Promise<Proposal> {
    const proposal = await this.findOne(agencyId, id);

    // Only allow negotiating pending or under review proposals
    if (
      ![ProposalStatus.PENDING, ProposalStatus.UNDER_REVIEW].includes(
        proposal.status,
      )
    ) {
      throw new BadRequestException(
        'Cannot negotiate a proposal that has been accepted, rejected, expired, or is already in negotiation',
      );
    }

    proposal.status = ProposalStatus.NEGOTIATING;
    proposal.negotiationRound += 1;
    proposal.negotiationNotes = negotiationNotes;
    proposal.reviewedAt = proposal.reviewedAt || new Date();

    return await this.proposalRepository.save(proposal);
  }

  /**
   * Mark proposal as under review
   */
  async markUnderReview(agencyId: string, id: string): Promise<Proposal> {
    const proposal = await this.findOne(agencyId, id);

    if (proposal.status === ProposalStatus.PENDING) {
      proposal.status = ProposalStatus.UNDER_REVIEW;
      proposal.reviewedAt = new Date();
      return await this.proposalRepository.save(proposal);
    }

    return proposal;
  }

  /**
   * Get proposal statistics
   */
  async getStats(agencyId: string): Promise<any> {
    const total = await this.proposalRepository.count({
      where: { agencyId },
    });

    const byStatus = await this.proposalRepository
      .createQueryBuilder('proposal')
      .select('proposal.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('proposal.agencyId = :agencyId', { agencyId })
      .groupBy('proposal.status')
      .getRawMany();

    const statusStats = {};
    byStatus.forEach((item) => {
      statusStats[item.status] = parseInt(item.count);
    });

    // Average costs
    const avgCosts = await this.proposalRepository
      .createQueryBuilder('proposal')
      .select('AVG(proposal.totalCost)', 'avgCost')
      .where('proposal.agencyId = :agencyId', { agencyId })
      .getRawOne();

    // Acceptance rate
    const accepted = await this.proposalRepository.count({
      where: { agencyId, status: ProposalStatus.ACCEPTED },
    });

    const acceptanceRate = total > 0 ? (accepted / total) * 100 : 0;

    return {
      total,
      byStatus: statusStats,
      averageCost: parseFloat(avgCosts.avgCost) || 0,
      acceptanceRate: parseFloat(acceptanceRate.toFixed(2)),
    };
  }
}
