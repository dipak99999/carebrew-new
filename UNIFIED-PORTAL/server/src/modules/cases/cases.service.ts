import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, In, IsNull, Not } from 'typeorm';
import { PatientCase, CaseStatus } from './entities/patient-case.entity';
import { Doctor } from '../doctors/entities/doctor-profile.entity';
import { TimelineEvent, EventType, EventCategory } from '../timeline/entities/timeline-event.entity';
import {
  CreateCaseDto,
  UpdateCaseDto,
  AssignCaseDto,
  QueryCasesDto,
  UpdateStatusDto,
} from './dto';

@Injectable()
export class CasesService {
  constructor(
    @InjectRepository(PatientCase)
    private readonly caseRepository: Repository<PatientCase>,
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
    @InjectRepository(TimelineEvent)
    private readonly timelineRepository: Repository<TimelineEvent>,
  ) {}

  /**
   * Generate unique case number
   */
  private async generateCaseNumber(): Promise<string> {
    const prefix = 'CASE';
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    // Find the last case number for this month
    const lastCase = await this.caseRepository
      .createQueryBuilder('case')
      .where('case.caseNumber LIKE :pattern', { pattern: `${prefix}-${year}${month}%` })
      .orderBy('case.caseNumber', 'DESC')
      .getOne();

    let sequence = 1;
    if (lastCase) {
      const lastSequence = parseInt(lastCase.caseNumber.split('-').pop() || '0');
      sequence = lastSequence + 1;
    }

    return `${prefix}-${year}${month}-${String(sequence).padStart(5, '0')}`;
  }

  /**
   * Create timeline event for case activity
   */
  private async createTimelineEvent(
    caseId: string,
    eventType: EventType,
    title: string,
    description: string,
    performedBy?: string,
    metadata?: any,
    eventCategory: EventCategory = EventCategory.CASE,
  ): Promise<void> {
    // Get actor info
    let actorName = 'System';
    let actorType = 'system';
    let actorId = 'system';

    if (performedBy) {
      const doctor = await this.doctorRepository.findOne({ where: { id: performedBy } });
      if (doctor) {
        actorName = `Dr. ${doctor.firstName} ${doctor.lastName}`;
        actorType = 'doctor';
        actorId = doctor.id;
      }
    }

    const timelineEvent = this.timelineRepository.create({
      patientCaseId: caseId,
      eventType,
      eventCategory,
      title,
      description,
      actorId,
      actorType,
      actorName,
      doctorId: performedBy,
      metadata,
      isSystemGenerated: !performedBy,
    });

    await this.timelineRepository.save(timelineEvent);
  }

  /**
   * Create a new case
   */
  async create(createCaseDto: CreateCaseDto, doctorId?: string): Promise<PatientCase> {
    const caseNumber = await this.generateCaseNumber();

    const patientCase = this.caseRepository.create({
      ...createCaseDto,
      caseNumber,
      patientName: createCaseDto.patientInfo.patientName,
      patientEmail: createCaseDto.patientInfo.patientEmail,
      patientPhone: createCaseDto.patientInfo.patientPhone,
      doctorId,
      status: CaseStatus.NEW,
    });

    if (doctorId) {
      patientCase.assignedAt = new Date();
    }

    const savedCase = await this.caseRepository.save(patientCase);

    // Create timeline event
    await this.createTimelineEvent(
      savedCase.id,
      EventType.CASE_CREATED,
      'Case Created',
      `Case ${caseNumber} created for patient ${createCaseDto.patientInfo.patientName}`,
      doctorId,
      { caseType: createCaseDto.caseType, urgency: createCaseDto.urgency },
    );

    return savedCase;
  }

  /**
   * Find all cases with filters and pagination
   */
  async findAll(query: QueryCasesDto, doctorId?: string): Promise<{ data: PatientCase[]; total: number; page: number; limit: number }> {
    const {
      status,
      urgency,
      caseType,
      search,
      mycasos,
      isUrgent,
      requiresFollowUp,
      consentReceived,
      isPaid,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.caseRepository
      .createQueryBuilder('case')
      .leftJoinAndSelect('case.doctor', 'doctor')
      .select([
        'case',
        'doctor.id',
        'doctor.firstName',
        'doctor.lastName',
        'doctor.email',
        'doctor.specializations',
        'doctor.avatar',
      ]);

    // Filters
    if (status) {
      queryBuilder.andWhere('case.status = :status', { status });
    }

    if (urgency) {
      queryBuilder.andWhere('case.urgency = :urgency', { urgency });
    }

    if (caseType) {
      queryBuilder.andWhere('case.caseType = :caseType', { caseType });
    }

    if (mycasos && doctorId) {
      queryBuilder.andWhere('case.doctorId = :doctorId', { doctorId });
    }

    if (isUrgent !== undefined) {
      queryBuilder.andWhere('case.isUrgent = :isUrgent', { isUrgent });
    }

    if (requiresFollowUp !== undefined) {
      queryBuilder.andWhere('case.requiresFollowUp = :requiresFollowUp', { requiresFollowUp });
    }

    if (consentReceived !== undefined) {
      queryBuilder.andWhere('case.consentReceived = :consentReceived', { consentReceived });
    }

    if (isPaid !== undefined) {
      queryBuilder.andWhere('case.isPaid = :isPaid', { isPaid });
    }

    // Search across multiple fields
    if (search) {
      queryBuilder.andWhere(
        '(case.caseNumber LIKE :search OR case.title LIKE :search OR case.patientName LIKE :search OR case.patientEmail LIKE :search OR case.chiefComplaint LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Sorting
    const allowedSortFields = ['createdAt', 'updatedAt', 'urgency', 'status', 'caseNumber'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`case.${sortField}`, sortOrder);

    // Pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  /**
   * Get a single case by ID
   */
  async findOne(id: string, doctorId?: string): Promise<PatientCase> {
    const queryBuilder = this.caseRepository
      .createQueryBuilder('case')
      .leftJoinAndSelect('case.doctor', 'doctor')
      .leftJoinAndSelect('case.records', 'records')
      .leftJoinAndSelect('case.treatmentPlans', 'treatmentPlans')
      .leftJoinAndSelect('case.clinicalNotes', 'clinicalNotes')
      .leftJoinAndSelect('case.timelineEvents', 'timelineEvents')
      .where('case.id = :id', { id })
      .select([
        'case',
        'doctor.id',
        'doctor.firstName',
        'doctor.lastName',
        'doctor.email',
        'doctor.specializations',
        'doctor.avatar',
        'records',
        'treatmentPlans',
        'clinicalNotes',
        'timelineEvents',
      ]);

    const patientCase = await queryBuilder.getOne();

    if (!patientCase) {
      throw new NotFoundException(`Case with ID ${id} not found`);
    }

    // Optional: Check if doctor has access to this case
    if (doctorId && patientCase.doctorId && patientCase.doctorId !== doctorId) {
      throw new ForbiddenException('You do not have access to this case');
    }

    return patientCase;
  }

  /**
   * Update a case
   */
  async update(id: string, updateCaseDto: UpdateCaseDto, doctorId?: string): Promise<PatientCase> {
    const patientCase = await this.findOne(id, doctorId);

    // Track status change for timeline
    const oldStatus = patientCase.status;
    const newStatus = updateCaseDto.status;

    // Handle status-specific timestamp updates
    if (newStatus && newStatus !== oldStatus) {
      switch (newStatus) {
        case CaseStatus.UNDER_REVIEW:
          if (!patientCase.firstReviewedAt) {
            updateCaseDto['firstReviewedAt'] = new Date();
          }
          break;
        case CaseStatus.PROPOSAL_SENT:
          updateCaseDto['proposalSentAt'] = new Date();
          break;
        case CaseStatus.APPROVED:
          updateCaseDto['approvedAt'] = new Date();
          break;
        case CaseStatus.IN_PROGRESS:
          if (!patientCase.startedAt) {
            updateCaseDto['startedAt'] = new Date();
          }
          break;
        case CaseStatus.COMPLETED:
          updateCaseDto['completedAt'] = new Date();
          break;
        case CaseStatus.CANCELLED:
          updateCaseDto['cancelledAt'] = new Date();
          if (!updateCaseDto.cancellationReason) {
            throw new BadRequestException('Cancellation reason is required when cancelling a case');
          }
          break;
      }
    }

    // Update last activity timestamp
    updateCaseDto['lastActivityAt'] = new Date();

    Object.assign(patientCase, updateCaseDto);
    const updatedCase = await this.caseRepository.save(patientCase);

    // Create timeline event if status changed
    if (newStatus && newStatus !== oldStatus) {
      await this.createTimelineEvent(
        id,
        EventType.CASE_STATUS_CHANGED,
        'Status Updated',
        `Case status changed from ${oldStatus} to ${newStatus}`,
        doctorId,
        { oldStatus, newStatus },
      );
    }

    return updatedCase;
  }

  /**
   * Update case status
   */
  async updateStatus(id: string, updateStatusDto: UpdateStatusDto, doctorId?: string): Promise<PatientCase> {
    const { status, notes, cancellationReason } = updateStatusDto;

    const updateData: UpdateCaseDto = { status };

    if (notes) {
      const patientCase = await this.findOne(id, doctorId);
      const reviewNotes = patientCase.reviewNotes || [];
      reviewNotes.push({
        note: notes,
        addedBy: doctorId,
        addedAt: new Date(),
        relatedToStatus: status,
      });
      updateData.reviewNotes = reviewNotes;
    }

    if (cancellationReason) {
      updateData.cancellationReason = cancellationReason;
    }

    return this.update(id, updateData, doctorId);
  }

  /**
   * Assign case to a doctor
   */
  async assignCase(id: string, assignCaseDto: AssignCaseDto): Promise<PatientCase> {
    const patientCase = await this.findOne(id);
    const doctor = await this.doctorRepository.findOne({
      where: { id: assignCaseDto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${assignCaseDto.doctorId} not found`);
    }

    patientCase.doctorId = assignCaseDto.doctorId;
    patientCase.assignedAt = new Date();
    patientCase.assignedBy = assignCaseDto.assignedBy || 'system';

    if (assignCaseDto.notes) {
      const reviewNotes = patientCase.reviewNotes || [];
      reviewNotes.push({
        note: assignCaseDto.notes,
        addedBy: assignCaseDto.assignedBy || 'system',
        addedAt: new Date(),
        type: 'assignment',
      });
      patientCase.reviewNotes = reviewNotes;
    }

    const updatedCase = await this.caseRepository.save(patientCase);

    // Create timeline event
    await this.createTimelineEvent(
      id,
      EventType.CASE_ASSIGNED,
      'Case Assigned',
      `Case assigned to Dr. ${doctor.firstName} ${doctor.lastName}`,
      assignCaseDto.assignedBy,
      { doctorId: assignCaseDto.doctorId, doctorName: `${doctor.firstName} ${doctor.lastName}` },
    );

    return updatedCase;
  }

  /**
   * Get case statistics
   */
  async getCaseStats(doctorId?: string): Promise<any> {
    const baseQuery = doctorId
      ? { doctorId }
      : {};

    const [
      totalCases,
      newCases,
      underReviewCases,
      inProgressCases,
      completedCases,
      urgentCases,
      pendingConsentCases,
      overdueFollowUps,
    ] = await Promise.all([
      this.caseRepository.count({ where: baseQuery }),
      this.caseRepository.count({ where: { ...baseQuery, status: CaseStatus.NEW } }),
      this.caseRepository.count({ where: { ...baseQuery, status: CaseStatus.UNDER_REVIEW } }),
      this.caseRepository.count({ where: { ...baseQuery, status: CaseStatus.IN_PROGRESS } }),
      this.caseRepository.count({ where: { ...baseQuery, status: CaseStatus.COMPLETED } }),
      this.caseRepository.count({ where: { ...baseQuery, isUrgent: true } }),
      this.caseRepository.count({ where: { ...baseQuery, consentReceived: false } }),
      this.caseRepository
        .createQueryBuilder('case')
        .where(doctorId ? 'case.doctorId = :doctorId' : '1=1', { doctorId })
        .andWhere('case.requiresFollowUp = :requiresFollowUp', { requiresFollowUp: true })
        .andWhere('case.followUpDate < :now', { now: new Date() })
        .getCount(),
    ]);

    return {
      totalCases,
      newCases,
      underReviewCases,
      inProgressCases,
      completedCases,
      urgentCases,
      pendingConsentCases,
      overdueFollowUps,
      completionRate: totalCases > 0 ? ((completedCases / totalCases) * 100).toFixed(2) : 0,
    };
  }

  /**
   * Get cases by status
   */
  async getCasesByStatus(status: CaseStatus, doctorId?: string): Promise<PatientCase[]> {
    const where: any = { status };
    if (doctorId) {
      where.doctorId = doctorId;
    }

    return this.caseRepository.find({
      where,
      relations: ['doctor'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get urgent cases
   */
  async getUrgentCases(doctorId?: string): Promise<PatientCase[]> {
    const where: any = { isUrgent: true };
    if (doctorId) {
      where.doctorId = doctorId;
    }

    return this.caseRepository.find({
      where,
      relations: ['doctor'],
      order: { urgency: 'DESC', createdAt: 'DESC' },
    });
  }

  /**
   * Soft delete a case
   */
  async remove(id: string, doctorId?: string): Promise<void> {
    const patientCase = await this.findOne(id, doctorId);
    await this.caseRepository.softDelete(id);

    // Create timeline event
    await this.createTimelineEvent(
      id,
      EventType.SYSTEM_NOTE,
      'Case Deleted',
      `Case ${patientCase.caseNumber} was deleted`,
      doctorId,
      { caseNumber: patientCase.caseNumber },
      EventCategory.SYSTEM,
    );
  }
}
