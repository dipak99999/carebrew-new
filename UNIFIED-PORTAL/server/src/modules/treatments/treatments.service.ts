import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Treatment, TreatmentStatus } from './entities/treatment.entity';
import { TreatmentProposal } from './entities/treatment-proposal.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import { CreateTreatmentDto } from './dto/create-treatment.dto';
import { UpdateTreatmentDto } from './dto/update-treatment.dto';
import { DischargePatientDto } from './dto/discharge-patient.dto';
import { AddProgressNoteDto } from './dto/add-progress-note.dto';
import { RecordVitalsDto } from './dto/record-vitals.dto';
import { WorkflowService } from './workflow.service';
import { generateFormattedNumber } from '../../common/utils/number-generator.util';

/**
 * Treatments Service
 * Manages active treatments and patient admissions
 */
@Injectable()
export class TreatmentsService {
  constructor(
    @InjectRepository(Treatment)
    private readonly treatmentRepository: Repository<Treatment>,
    @InjectRepository(TreatmentProposal)
    private readonly proposalRepository: Repository<TreatmentProposal>,
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
    private readonly workflowService: WorkflowService,
  ) {}

  /**
   * Create a new treatment/admission
   */
  async create(
    createTreatmentDto: CreateTreatmentDto,
    userId: string,
    hospitalId: string,
  ): Promise<Treatment> {
    // Verify patient exists
    const patient = await this.patientRepository.findOne({
      where: { id: createTreatmentDto.patientId },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    // Verify doctor exists
    const doctor = await this.doctorRepository.findOne({
      where: { id: createTreatmentDto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    // If proposal is provided, verify it exists and is approved
    if (createTreatmentDto.proposalId) {
      const proposal = await this.proposalRepository.findOne({
        where: { id: createTreatmentDto.proposalId },
      });

      if (!proposal) {
        throw new NotFoundException('Proposal not found');
      }

      // Optional: Check if proposal is approved
      // if (proposal.status !== ProposalStatus.ACCEPTED_BY_PATIENT) {
      //   throw new BadRequestException('Proposal must be accepted by patient');
      // }
    }

    // Generate treatment number
    const treatmentNumber = await generateFormattedNumber(
      'TRT',
      this.treatmentRepository,
      'treatmentNumber',
    );

    // Create treatment
    const treatment = this.treatmentRepository.create({
      ...createTreatmentDto,
      treatmentNumber,
      hospitalId,
      primaryDoctorId: createTreatmentDto.doctorId,
      status: TreatmentStatus.SCHEDULED,
    } as any);

    const savedTreatment = await this.treatmentRepository.save(treatment) as any;

    // Update patient stage to in_treatment
    await this.patientRepository.update(createTreatmentDto.patientId, {
      currentStage: 'treatment_in_progress' as any,
    });

    // Notify stakeholders
    await this.workflowService.notifyStakeholders(
      'treatment',
      savedTreatment.id,
      '',
      TreatmentStatus.SCHEDULED,
      [createTreatmentDto.patientId, createTreatmentDto.doctorId],
    );

    return savedTreatment;
  }

  /**
   * Find all treatments with filters
   */
  async findAll(
    status?: TreatmentStatus,
    patientId?: string,
    doctorId?: string,
    hospitalId?: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ data: Treatment[]; total: number; page: number; limit: number }> {
    const queryBuilder = this.treatmentRepository
      .createQueryBuilder('treatment')
      .leftJoinAndSelect('treatment.patient', 'patient')
      .leftJoinAndSelect('treatment.doctor', 'doctor')
      .leftJoinAndSelect('treatment.primaryDoctor', 'primaryDoctor')
      .leftJoinAndSelect('treatment.hospital', 'hospital')
      .leftJoinAndSelect('treatment.proposal', 'proposal')
      .leftJoinAndSelect('treatment.dischargedBy', 'dischargedBy');

    if (status) {
      queryBuilder.andWhere('treatment.status = :status', { status });
    }

    if (patientId) {
      queryBuilder.andWhere('treatment.patientId = :patientId', { patientId });
    }

    if (doctorId) {
      queryBuilder.andWhere('treatment.doctorId = :doctorId', { doctorId });
    }

    if (hospitalId) {
      queryBuilder.andWhere('treatment.hospitalId = :hospitalId', { hospitalId });
    }

    queryBuilder
      .orderBy('treatment.admissionDate', 'DESC')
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
   * Find one treatment by ID
   */
  async findOne(id: string): Promise<Treatment> {
    const treatment = await this.treatmentRepository.findOne({
      where: { id },
      relations: [
        'patient',
        'doctor',
        'primaryDoctor',
        'hospital',
        'proposal',
        'dischargedBy',
      ],
    });

    if (!treatment) {
      throw new NotFoundException('Treatment not found');
    }

    return treatment;
  }

  /**
   * Update a treatment
   */
  async update(
    id: string,
    updateTreatmentDto: UpdateTreatmentDto,
    userId: string,
  ): Promise<Treatment> {
    const treatment = await this.findOne(id);

    // Check if treatment can be updated
    if (!this.workflowService.canUpdateTreatment(treatment.status)) {
      throw new ForbiddenException(
        `Cannot update treatment in ${treatment.status} status`,
      );
    }

    // Update treatment
    Object.assign(treatment, updateTreatmentDto);
    // treatment.updatedBy = userId; // Field not in entity

    return this.treatmentRepository.save(treatment);
  }

  /**
   * Start treatment (move to in_progress)
   */
  async startTreatment(id: string, userId: string): Promise<Treatment> {
    const treatment = await this.findOne(id);

    this.workflowService.validateTreatmentTransition(
      treatment.status,
      TreatmentStatus.IN_PROGRESS,
    );

    treatment.status = TreatmentStatus.IN_PROGRESS;
    treatment.treatmentStartDate = new Date();
    // treatment.updatedBy = userId; // Field not in entity

    const updatedTreatment = await this.treatmentRepository.save(treatment);

    await this.workflowService.notifyStakeholders(
      'treatment',
      treatment.id,
      TreatmentStatus.SCHEDULED,
      TreatmentStatus.IN_PROGRESS,
      [treatment.patientId, treatment.doctorId],
    );

    return updatedTreatment;
  }

  /**
   * Add progress note
   */
  async addProgressNote(
    id: string,
    progressNoteDto: AddProgressNoteDto,
    userId: string,
    userName: string,
  ): Promise<Treatment> {
    const treatment = await this.findOne(id);

    if (treatment.status === TreatmentStatus.COMPLETED) {
      throw new ForbiddenException('Cannot add notes to completed treatment');
    }

    const progressNote = {
      date: new Date().toISOString(),
      note: progressNoteDto.note,
      recordedBy: userName || userId,
    };

    treatment.dailyProgressNotes = treatment.dailyProgressNotes || [];
    treatment.dailyProgressNotes.push(progressNote);
    // treatment.updatedBy = userId; // Field not in entity

    return this.treatmentRepository.save(treatment);
  }

  /**
   * Record vital signs
   */
  async recordVitals(
    id: string,
    vitalsDto: RecordVitalsDto,
    userId: string,
    userName: string,
  ): Promise<Treatment> {
    const treatment = await this.findOne(id);

    if (treatment.status !== TreatmentStatus.IN_PROGRESS) {
      throw new ForbiddenException(
        'Can only record vitals for treatments in progress',
      );
    }

    const vitalRecord = {
      timestamp: new Date().toISOString(),
      ...vitalsDto,
      recordedBy: userName || userId,
    };

    treatment.vitalSignsRecords = treatment.vitalSignsRecords || [];
    treatment.vitalSignsRecords.push(vitalRecord);
    // treatment.updatedBy = userId; // Field not in entity

    return this.treatmentRepository.save(treatment);
  }

  /**
   * Discharge patient
   */
  async discharge(
    id: string,
    dischargeDto: DischargePatientDto,
    userId: string,
  ): Promise<Treatment> {
    const treatment = await this.findOne(id);

    // Validate can discharge
    if (!this.workflowService.canDischargeTreatment(treatment.status)) {
      throw new ForbiddenException(
        `Cannot discharge treatment in ${treatment.status} status`,
      );
    }

    this.workflowService.validateTreatmentTransition(
      treatment.status,
      TreatmentStatus.COMPLETED,
    );

    // Update treatment with discharge information
    treatment.status = TreatmentStatus.COMPLETED;
    treatment.dischargeSummary = dischargeDto.dischargeSummary;
    treatment.dischargeMedications = dischargeDto.dischargeMedications ?? [];
    treatment.dischargeInstructions = dischargeDto.dischargeInstructions;
    treatment.followUpInstructions = dischargeDto.followUpInstructions ?? null;
    treatment.actualDischargeDate = dischargeDto.actualDischargeDate
      ? new Date(dischargeDto.actualDischargeDate)
      : new Date();
    treatment.treatmentEndDate = treatment.actualDischargeDate;
    treatment.dischargedById = userId;
    // treatment.updatedBy = userId; // Field not in entity

    // Determine if follow-up is required
    if (dischargeDto.followUpInstructions) {
      treatment.followUpRequired = true;
    }

    const updatedTreatment = await this.treatmentRepository.save(treatment);

    // Update patient stage to follow_up or recovery
    await this.patientRepository.update(treatment.patientId, {
      currentStage: treatment.followUpRequired ? ('follow_up' as any) : ('recovery' as any),
    });

    // Notify stakeholders
    await this.workflowService.notifyStakeholders(
      'treatment',
      treatment.id,
      TreatmentStatus.IN_PROGRESS,
      TreatmentStatus.COMPLETED,
      [treatment.patientId, treatment.doctorId],
    );

    return updatedTreatment;
  }

  /**
   * Put treatment on hold
   */
  async putOnHold(id: string, reason: string, userId: string): Promise<Treatment> {
    const treatment = await this.findOne(id);

    this.workflowService.validateTreatmentTransition(
      treatment.status,
      TreatmentStatus.ON_HOLD,
    );

    treatment.status = TreatmentStatus.ON_HOLD;
    treatment.internalNotes = treatment.internalNotes
      ? `${treatment.internalNotes}\n\nOn Hold: ${reason}`
      : `On Hold: ${reason}`;
    // treatment.updatedBy = userId; // Field not in entity

    return this.treatmentRepository.save(treatment);
  }

  /**
   * Resume treatment from hold
   */
  async resumeTreatment(id: string, userId: string): Promise<Treatment> {
    const treatment = await this.findOne(id);

    this.workflowService.validateTreatmentTransition(
      treatment.status,
      TreatmentStatus.IN_PROGRESS,
    );

    treatment.status = TreatmentStatus.IN_PROGRESS;
    // treatment.updatedBy = userId; // Field not in entity

    return this.treatmentRepository.save(treatment);
  }

  /**
   * Cancel treatment
   */
  async cancel(id: string, reason: string, userId: string): Promise<Treatment> {
    const treatment = await this.findOne(id);

    this.workflowService.validateTreatmentTransition(
      treatment.status,
      TreatmentStatus.CANCELLED,
    );

    treatment.status = TreatmentStatus.CANCELLED;
    treatment.internalNotes = treatment.internalNotes
      ? `${treatment.internalNotes}\n\nCancelled: ${reason}`
      : `Cancelled: ${reason}`;
    // treatment.updatedBy = userId; // Field not in entity

    const updatedTreatment = await this.treatmentRepository.save(treatment);

    // Notify stakeholders
    await this.workflowService.notifyStakeholders(
      'treatment',
      treatment.id,
      treatment.status,
      TreatmentStatus.CANCELLED,
      [treatment.patientId, treatment.doctorId],
    );

    return updatedTreatment;
  }

  /**
   * Get active treatments count for a hospital
   */
  async getActiveTreatmentsCount(hospitalId: string): Promise<number> {
    return this.treatmentRepository.count({
      where: {
        hospitalId,
        status: TreatmentStatus.IN_PROGRESS,
      },
    });
  }

  /**
   * Get treatment statistics
   */
  async getStatistics(hospitalId: string): Promise<any> {
    const scheduled = await this.treatmentRepository.count({
      where: { hospitalId, status: TreatmentStatus.SCHEDULED },
    });

    const inProgress = await this.treatmentRepository.count({
      where: { hospitalId, status: TreatmentStatus.IN_PROGRESS },
    });

    const onHold = await this.treatmentRepository.count({
      where: { hospitalId, status: TreatmentStatus.ON_HOLD },
    });

    const completed = await this.treatmentRepository.count({
      where: { hospitalId, status: TreatmentStatus.COMPLETED },
    });

    return {
      scheduled,
      inProgress,
      onHold,
      completed,
      total: scheduled + inProgress + onHold + completed,
    };
  }
}
