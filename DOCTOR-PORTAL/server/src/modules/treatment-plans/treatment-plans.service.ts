import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TreatmentPlan, TreatmentPlanStatus } from './entities/treatment-plan.entity';
import { PatientCase } from '../cases/entities/patient-case.entity';
import { TimelineEvent, EventType, EventCategory } from '../timeline/entities/timeline-event.entity';
import { EmailService } from '@/common/services/email.service';
import {
  CreateTreatmentPlanDto,
  UpdateTreatmentPlanDto,
  SendPlanDto,
  QueryTreatmentPlansDto,
} from './dto';

@Injectable()
export class TreatmentPlansService {
  constructor(
    @InjectRepository(TreatmentPlan)
    private readonly planRepository: Repository<TreatmentPlan>,
    @InjectRepository(PatientCase)
    private readonly caseRepository: Repository<PatientCase>,
    @InjectRepository(TimelineEvent)
    private readonly timelineRepository: Repository<TimelineEvent>,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Generate unique plan number
   */
  private async generatePlanNumber(): Promise<string> {
    const prefix = 'PLAN';
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');

    const lastPlan = await this.planRepository
      .createQueryBuilder('plan')
      .where('plan.planNumber LIKE :pattern', { pattern: `${prefix}-${year}${month}%` })
      .orderBy('plan.planNumber', 'DESC')
      .getOne();

    let sequence = 1;
    if (lastPlan) {
      const lastSequence = parseInt(lastPlan.planNumber.split('-').pop() || '0');
      sequence = lastSequence + 1;
    }

    return `${prefix}-${year}${month}-${String(sequence).padStart(5, '0')}`;
  }

  /**
   * Create a new treatment plan
   */
  async create(createPlanDto: CreateTreatmentPlanDto, doctorId?: string): Promise<TreatmentPlan> {
    const patientCase = await this.caseRepository.findOne({
      where: { id: createPlanDto.patientCaseId },
    });

    if (!patientCase) {
      throw new NotFoundException(`Case with ID ${createPlanDto.patientCaseId} not found`);
    }

    const planNumber = await this.generatePlanNumber();

    const plan = new TreatmentPlan();
    plan.planNumber = planNumber;
    plan.patientCaseId = createPlanDto.patientCaseId;
    plan.title = createPlanDto.title;
    plan.description = createPlanDto.description;
    plan.diagnosis = createPlanDto.diagnosis;
    plan.treatmentObjectives = createPlanDto.treatmentObjectives;
    plan.procedures = createPlanDto.procedures;
    plan.medications = createPlanDto.medications;
    plan.estimatedDuration = createPlanDto.estimatedDuration;

    // Convert cost breakdown array to CostBreakdown object
    if (createPlanDto.costBreakdown && Array.isArray(createPlanDto.costBreakdown)) {
      const items = createPlanDto.costBreakdown.map((item, index) => ({
        id: `item-${index + 1}`,
        name: item.itemName,
        description: item.description,
        category: 'misc',
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        isOptional: false,
        notes: item.description,
      }));

      const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
      plan.costBreakdown = {
        items,
        subtotal,
        tax: 0,
        taxPercentage: 0,
        discount: 0,
        discountPercentage: 0,
        total: subtotal,
        currency: createPlanDto.currency || 'USD',
      };
    }

    plan.totalCost = createPlanDto.totalCost;
    plan.currency = createPlanDto.currency || 'USD';
    plan.doctorNotes = createPlanDto.notes;
    plan.metadata = createPlanDto.metadata;
    plan.doctorId = doctorId;
    plan.status = TreatmentPlanStatus.DRAFT;
    plan.version = 1;
    plan.draftedAt = new Date();

    const savedPlan = await this.planRepository.save(plan);

    // Create timeline event
    await this.createTimelineEvent(
      createPlanDto.patientCaseId,
      EventType.TREATMENT_PLAN_CREATED,
      'Treatment Plan Created',
      `Treatment plan "${createPlanDto.title}" was created`,
      doctorId,
      { planId: savedPlan.id, planNumber },
    );

    return savedPlan;
  }

  /**
   * Find all treatment plans
   */
  async findAll(query: QueryTreatmentPlansDto): Promise<{ data: TreatmentPlan[]; total: number; page: number; limit: number }> {
    const {
      patientCaseId,
      status,
      isBlockchainAnchored,
      search,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.planRepository
      .createQueryBuilder('plan')
      .leftJoinAndSelect('plan.patientCase', 'patientCase')
      .leftJoinAndSelect('plan.doctor', 'doctor');

    if (patientCaseId) {
      queryBuilder.andWhere('plan.patientCaseId = :patientCaseId', { patientCaseId });
    }

    if (status) {
      queryBuilder.andWhere('plan.status = :status', { status });
    }

    if (isBlockchainAnchored !== undefined) {
      queryBuilder.andWhere('plan.blockchainAnchored = :isBlockchainAnchored', { isBlockchainAnchored });
    }

    if (search) {
      queryBuilder.andWhere(
        '(plan.planNumber LIKE :search OR plan.title LIKE :search OR plan.description LIKE :search)',
        { search: `%${search}%` },
      );
    }

    const allowedSortFields = ['createdAt', 'updatedAt', 'sentToPatientAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`plan.${sortField}`, sortOrder);

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  /**
   * Get a single treatment plan
   */
  async findOne(id: string): Promise<TreatmentPlan> {
    const plan = await this.planRepository.findOne({
      where: { id },
      relations: ['patientCase', 'doctor'],
    });

    if (!plan) {
      throw new NotFoundException(`Treatment plan with ID ${id} not found`);
    }

    return plan;
  }

  /**
   * Update a treatment plan
   */
  async update(id: string, updatePlanDto: UpdateTreatmentPlanDto, doctorId?: string): Promise<TreatmentPlan> {
    const plan = await this.findOne(id);

    // Track version if significant changes
    if (plan.status === TreatmentPlanStatus.SENT_TO_PATIENT && updatePlanDto.status !== TreatmentPlanStatus.SENT_TO_PATIENT) {
      plan.version = (plan.version || 1) + 1;
    }

    Object.assign(plan, updatePlanDto);
    const updatedPlan = await this.planRepository.save(plan);

    // Create timeline event
    await this.createTimelineEvent(
      plan.patientCaseId,
      EventType.TREATMENT_PLAN_UPDATED,
      'Treatment Plan Updated',
      `Treatment plan "${plan.title}" was updated`,
      doctorId,
      { planId: id },
    );

    return updatedPlan;
  }

  /**
   * Send treatment plan to patient
   */
  async sendToPatient(id: string, sendPlanDto: SendPlanDto, doctorId?: string): Promise<TreatmentPlan> {
    const plan = await this.findOne(id);

    if (plan.status !== TreatmentPlanStatus.DRAFT && plan.status !== TreatmentPlanStatus.PENDING_REVIEW) {
      throw new BadRequestException('Only draft or pending plans can be sent to patient');
    }

    plan.status = TreatmentPlanStatus.SENT_TO_PATIENT;
    plan.sentToPatientAt = new Date();

    const updatedPlan = await this.planRepository.save(plan);

    // Create timeline event
    await this.createTimelineEvent(
      plan.patientCaseId,
      EventType.TREATMENT_PLAN_SENT,
      'Treatment Plan Sent',
      `Treatment plan "${plan.title}" was sent to patient`,
      doctorId,
      { planId: id },
    );

    // TODO: Send email to patient
    console.log(`Email would be sent to patient about treatment plan: ${plan.title}`);

    return updatedPlan;
  }

  /**
   * Duplicate a treatment plan
   */
  async duplicate(id: string, doctorId?: string): Promise<TreatmentPlan> {
    const originalPlan = await this.findOne(id);
    const planNumber = await this.generatePlanNumber();

    const newPlan = new TreatmentPlan();
    newPlan.planNumber = planNumber;
    newPlan.patientCaseId = originalPlan.patientCaseId;
    newPlan.title = `Copy of ${originalPlan.title}`;
    newPlan.description = originalPlan.description;
    newPlan.diagnosis = originalPlan.diagnosis;
    newPlan.treatmentObjectives = originalPlan.treatmentObjectives;
    newPlan.procedures = originalPlan.procedures;
    newPlan.medications = originalPlan.medications;
    newPlan.estimatedDuration = originalPlan.estimatedDuration;
    newPlan.costBreakdown = originalPlan.costBreakdown;
    newPlan.totalCost = originalPlan.totalCost;
    newPlan.currency = originalPlan.currency;
    newPlan.doctorNotes = originalPlan.doctorNotes;
    newPlan.internalNotes = originalPlan.internalNotes;
    newPlan.metadata = originalPlan.metadata;
    newPlan.doctorId = doctorId;
    newPlan.status = TreatmentPlanStatus.DRAFT;
    newPlan.version = 1;
    newPlan.draftedAt = new Date();

    return this.planRepository.save(newPlan);
  }

  /**
   * Anchor plan to blockchain
   */
  async anchorToBlockchain(id: string, blockchainHash: string, doctorId?: string): Promise<TreatmentPlan> {
    const plan = await this.findOne(id);

    plan.blockchainHash = blockchainHash;
    plan.blockchainAnchoredAt = new Date();
    plan.blockchainAnchored = true;

    const updatedPlan = await this.planRepository.save(plan);

    // Create timeline event
    await this.createTimelineEvent(
      plan.patientCaseId,
      EventType.SYSTEM_NOTE,
      'Treatment Plan Anchored to Blockchain',
      `Treatment plan "${plan.title}" was anchored to blockchain`,
      doctorId,
      { planId: id, blockchainHash },
      EventCategory.SYSTEM,
    );

    return updatedPlan;
  }

  /**
   * Get treatment plans by case
   */
  async getPlansByCase(caseId: string): Promise<TreatmentPlan[]> {
    return this.planRepository.find({
      where: { patientCaseId: caseId },
      relations: ['doctor'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get treatment plan statistics
   */
  async getPlanStats(caseId?: string): Promise<any> {
    const where = caseId ? { patientCaseId: caseId } : {};

    const [
      totalPlans,
      draftPlans,
      sentPlans,
      approvedPlans,
      rejectedPlans,
      blockchainAnchoredPlans,
    ] = await Promise.all([
      this.planRepository.count({ where }),
      this.planRepository.count({ where: { ...where, status: TreatmentPlanStatus.DRAFT } }),
      this.planRepository.count({ where: { ...where, status: TreatmentPlanStatus.SENT_TO_PATIENT } }),
      this.planRepository.count({ where: { ...where, status: TreatmentPlanStatus.APPROVED } }),
      this.planRepository.count({ where: { ...where, status: TreatmentPlanStatus.PATIENT_REJECTED } }),
      this.planRepository.count({ where: { ...where, blockchainAnchored: true } }),
    ]);

    return {
      totalPlans,
      draftPlans,
      sentPlans,
      approvedPlans,
      rejectedPlans,
      blockchainAnchoredPlans,
      approvalRate: totalPlans > 0 ? ((approvedPlans / totalPlans) * 100).toFixed(2) : 0,
    };
  }

  /**
   * Soft delete a treatment plan
   */
  async remove(id: string, doctorId?: string): Promise<void> {
    const plan = await this.findOne(id);
    await this.planRepository.softDelete(id);

    // Create timeline event
    await this.createTimelineEvent(
      plan.patientCaseId,
      EventType.SYSTEM_NOTE,
      'Treatment Plan Deleted',
      `Treatment plan "${plan.title}" was deleted`,
      doctorId,
      { planId: id },
      EventCategory.TREATMENT,
    );
  }

  /**
   * Create timeline event helper
   */
  private async createTimelineEvent(
    caseId: string,
    eventType: EventType,
    title: string,
    description: string,
    performedBy?: string,
    metadata?: any,
    eventCategory: EventCategory = EventCategory.TREATMENT,
  ): Promise<void> {
    const timelineEvent = this.timelineRepository.create({
      patientCaseId: caseId,
      eventType,
      eventCategory,
      title,
      description,
      actorId: performedBy || 'system',
      actorType: performedBy ? 'doctor' : 'system',
      actorName: performedBy ? 'Doctor' : 'System',
      doctorId: performedBy,
      metadata,
      isSystemGenerated: !performedBy,
    });

    await this.timelineRepository.save(timelineEvent);
  }
}
