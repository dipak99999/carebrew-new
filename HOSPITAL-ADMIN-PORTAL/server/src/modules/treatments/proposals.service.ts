import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TreatmentProposal, ProposalStatus } from './entities/treatment-proposal.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { UpdateProposalDto } from './dto/update-proposal.dto';
import { ApproveProposalDto } from './dto/approve-proposal.dto';
import { RejectProposalDto } from './dto/reject-proposal.dto';
import { WorkflowService } from './workflow.service';
import { generateFormattedNumber } from '../../common/utils/number-generator.util';

/**
 * Proposals Service
 * Manages treatment proposals with workflow
 */
@Injectable()
export class ProposalsService {
  constructor(
    @InjectRepository(TreatmentProposal)
    private readonly proposalRepository: Repository<TreatmentProposal>,
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
    private readonly workflowService: WorkflowService,
  ) {}

  /**
   * Create a new treatment proposal
   */
  async create(
    createProposalDto: CreateProposalDto,
    userId: string,
    hospitalId: string,
  ): Promise<TreatmentProposal> {
    // Verify patient exists
    const patient = await this.patientRepository.findOne({
      where: { id: createProposalDto.patientId },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    // Verify doctor exists
    const doctor = await this.doctorRepository.findOne({
      where: { id: createProposalDto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    // Generate proposal number
    const proposalNumber = await generateFormattedNumber(
      'TP',
      this.proposalRepository,
      'proposalNumber',
    );

    // Create proposal
    const proposal = this.proposalRepository.create({
      ...createProposalDto,
      proposalNumber,
      hospitalId,
      status: ProposalStatus.DRAFT,
      currency: createProposalDto.currency || 'USD',
    } as any);

    return this.proposalRepository.save(proposal) as any;
  }

  /**
   * Find all proposals with filters
   */
  async findAll(
    status?: ProposalStatus,
    patientId?: string,
    doctorId?: string,
    hospitalId?: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: TreatmentProposal[]; total: number; page: number; limit: number }> {
    const queryBuilder = this.proposalRepository
      .createQueryBuilder('proposal')
      .leftJoinAndSelect('proposal.patient', 'patient')
      .leftJoinAndSelect('proposal.doctor', 'doctor')
      .leftJoinAndSelect('proposal.hospital', 'hospital')
      .leftJoinAndSelect('proposal.submittedBy', 'submittedBy')
      .leftJoinAndSelect('proposal.reviewedBy', 'reviewedBy')
      .leftJoinAndSelect('proposal.approvedBy', 'approvedBy');

    if (status) {
      queryBuilder.andWhere('proposal.status = :status', { status });
    }

    if (patientId) {
      queryBuilder.andWhere('proposal.patientId = :patientId', { patientId });
    }

    if (doctorId) {
      queryBuilder.andWhere('proposal.doctorId = :doctorId', { doctorId });
    }

    if (hospitalId) {
      queryBuilder.andWhere('proposal.hospitalId = :hospitalId', { hospitalId });
    }

    queryBuilder
      .orderBy('proposal.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  /**
   * Find one proposal by ID
   */
  async findOne(id: string): Promise<TreatmentProposal> {
    const proposal = await this.proposalRepository.findOne({
      where: { id },
      relations: [
        'patient',
        'doctor',
        'hospital',
        'submittedBy',
        'reviewedBy',
        'approvedBy',
      ],
    });

    if (!proposal) {
      throw new NotFoundException('Proposal not found');
    }

    return proposal;
  }

  /**
   * Update a proposal (only in draft status)
   */
  async update(
    id: string,
    updateProposalDto: UpdateProposalDto,
    userId: string,
  ): Promise<TreatmentProposal> {
    const proposal = await this.findOne(id);

    // Check if proposal can be edited
    if (!this.workflowService.canEditProposal(proposal.status)) {
      throw new ForbiddenException(
        `Cannot update proposal in ${proposal.status} status`,
      );
    }

    // Update proposal
    Object.assign(proposal, updateProposalDto);
    // proposal.updatedBy = userId; // Field not in entity

    return this.proposalRepository.save(proposal);
  }

  /**
   * Submit proposal for review
   */
  async submitForReview(id: string, userId: string): Promise<TreatmentProposal> {
    const proposal = await this.findOne(id);

    // Validate transition
    if (!this.workflowService.canSubmitProposal(proposal.status)) {
      throw new ForbiddenException(
        `Cannot submit proposal in ${proposal.status} status`,
      );
    }

    // Validate required fields
    if (!proposal.title || !proposal.procedure || !proposal.diagnosis) {
      throw new BadRequestException(
        'Proposal must have title, procedure, and diagnosis before submission',
      );
    }

    // Update status
    this.workflowService.validateProposalTransition(
      proposal.status,
      ProposalStatus.SUBMITTED,
    );

    proposal.status = ProposalStatus.SUBMITTED;
    proposal.submittedById = userId;
    proposal.submittedAt = new Date();
    // proposal.updatedBy = userId; // Field not in entity

    const updatedProposal = await this.proposalRepository.save(proposal);

    // Notify stakeholders
    await this.workflowService.notifyStakeholders(
      'proposal',
      proposal.id,
      ProposalStatus.DRAFT,
      ProposalStatus.SUBMITTED,
      [proposal.doctorId],
    );

    return updatedProposal;
  }

  /**
   * Move proposal to under review
   */
  async moveToReview(id: string, userId: string): Promise<TreatmentProposal> {
    const proposal = await this.findOne(id);

    this.workflowService.validateProposalTransition(
      proposal.status,
      ProposalStatus.UNDER_REVIEW,
    );

    proposal.status = ProposalStatus.UNDER_REVIEW;
    proposal.reviewedById = userId;
    proposal.reviewedAt = new Date();
    // proposal.updatedBy = userId; // Field not in entity

    return this.proposalRepository.save(proposal);
  }

  /**
   * Approve a proposal
   */
  async approve(
    id: string,
    approveDto: ApproveProposalDto,
    userId: string,
  ): Promise<TreatmentProposal> {
    const proposal = await this.findOne(id);

    // Validate transition
    if (!this.workflowService.canApproveProposal(proposal.status)) {
      throw new ForbiddenException(
        `Cannot approve proposal in ${proposal.status} status`,
      );
    }

    this.workflowService.validateProposalTransition(
      proposal.status,
      ProposalStatus.APPROVED,
    );

    // Update proposal
    proposal.status = ProposalStatus.APPROVED;
    proposal.approvedById = userId;
    proposal.approvedAt = new Date();
    // proposal.updatedBy = userId; // Field not in entity

    if (approveDto.approvalNotes) {
      proposal.internalNotes = proposal.internalNotes
        ? `${proposal.internalNotes}\n\nApproval Notes: ${approveDto.approvalNotes}`
        : `Approval Notes: ${approveDto.approvalNotes}`;
    }

    const updatedProposal = await this.proposalRepository.save(proposal);

    // Update patient stage to treatment_planning
    await this.patientRepository.update(proposal.patientId, {
      currentStage: 'pre_treatment_preparation' as any,
    });

    // Notify stakeholders
    await this.workflowService.notifyStakeholders(
      'proposal',
      proposal.id,
      ProposalStatus.UNDER_REVIEW,
      ProposalStatus.APPROVED,
      [proposal.patientId, proposal.doctorId],
    );

    return updatedProposal;
  }

  /**
   * Reject a proposal
   */
  async reject(
    id: string,
    rejectDto: RejectProposalDto,
    userId: string,
  ): Promise<TreatmentProposal> {
    const proposal = await this.findOne(id);

    // Validate transition
    if (!this.workflowService.canRejectProposal(proposal.status)) {
      throw new ForbiddenException(
        `Cannot reject proposal in ${proposal.status} status`,
      );
    }

    this.workflowService.validateProposalTransition(
      proposal.status,
      ProposalStatus.REJECTED,
    );

    // Update proposal
    proposal.status = ProposalStatus.REJECTED;
    proposal.rejectionReason = rejectDto.rejectionReason;
    proposal.reviewedById = userId;
    proposal.reviewedAt = new Date();
    // proposal.updatedBy = userId; // Field not in entity

    const updatedProposal = await this.proposalRepository.save(proposal);

    // Notify stakeholders
    await this.workflowService.notifyStakeholders(
      'proposal',
      proposal.id,
      proposal.status,
      ProposalStatus.REJECTED,
      [proposal.patientId, proposal.doctorId],
    );

    return updatedProposal;
  }

  /**
   * Send proposal to patient
   */
  async sendToPatient(id: string, userId: string): Promise<TreatmentProposal> {
    const proposal = await this.findOne(id);

    // Validate transition
    if (!this.workflowService.canSendToPatient(proposal.status)) {
      throw new ForbiddenException(
        `Cannot send proposal to patient in ${proposal.status} status`,
      );
    }

    this.workflowService.validateProposalTransition(
      proposal.status,
      ProposalStatus.PENDING_PATIENT_RESPONSE,
    );

    // Update proposal
    proposal.status = ProposalStatus.PENDING_PATIENT_RESPONSE;
    // proposal.updatedBy = userId; // Field not in entity

    const updatedProposal = await this.proposalRepository.save(proposal);

    // Notify patient
    await this.workflowService.notifyStakeholders(
      'proposal',
      proposal.id,
      ProposalStatus.APPROVED,
      ProposalStatus.PENDING_PATIENT_RESPONSE,
      [proposal.patientId],
    );

    return updatedProposal;
  }

  /**
   * Delete a proposal (soft delete)
   */
  async remove(id: string): Promise<void> {
    const proposal = await this.findOne(id);

    // Only allow deletion of draft or rejected proposals
    if (
      proposal.status !== ProposalStatus.DRAFT &&
      proposal.status !== ProposalStatus.REJECTED &&
      proposal.status !== ProposalStatus.CANCELLED
    ) {
      throw new ForbiddenException(
        'Only draft, rejected, or cancelled proposals can be deleted',
      );
    }

    await this.proposalRepository.softDelete(id);
  }
}
