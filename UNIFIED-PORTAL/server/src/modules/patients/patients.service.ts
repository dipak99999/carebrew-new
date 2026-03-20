import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import { Patient, PatientJourneyStage as PatientJourneyStageEnum } from './entities/patient.entity';
import { PatientJourneyStage } from './entities/patient-journey-stage.entity';
import { User } from '../users/entities/user.entity';
import { JourneyService } from './journey.service';
import { generateFormattedNumber } from '../../common/utils/number-generator.util';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { PatientFilterDto } from './dto/patient-filter.dto';
import { UpdateJourneyStageDto } from './dto/update-journey-stage.dto';
import { AssignDoctorDto } from './dto/assign-doctor.dto';
import { JourneyStage, TriggerType } from './entities/patient-journey-stage.entity';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly journeyService: JourneyService,
  ) {}

  /**
   * Create a new patient with auto-generated patient number
   */
  async create(
    createPatientDto: CreatePatientDto,
    userId?: string,
  ): Promise<Patient> {
    // Check if email already exists
    const existingPatient = await this.patientRepository.findOne({
      where: { email: createPatientDto.email },
    });

    if (existingPatient) {
      throw new ConflictException(
        `Patient with email ${createPatientDto.email} already exists`,
      );
    }

    // Generate patient number
    const patientNumber = await generateFormattedNumber(
      'PAT',
      this.patientRepository,
      'patientNumber',
    );

    // Create patient entity
    const patient = this.patientRepository.create({
      ...createPatientDto,
      patientNumber,
      currentStage: PatientJourneyStageEnum.INQUIRY,
      firstContactDate: new Date(),
      lastContactDate: new Date(),
    });

    // Save patient
    const savedPatient = await this.patientRepository.save(patient);

    // Create initial journey stage
    await this.journeyService.createStage(
      savedPatient.id,
      JourneyStage.INQUIRY,
      userId,
      TriggerType.MANUAL,
      'Patient created in system',
      {
        source: createPatientDto.source,
        channel: createPatientDto.channel,
      },
    );

    return savedPatient;
  }

  /**
   * Find all patients with advanced filters and pagination
   */
  async findAll(filterDto: PatientFilterDto): Promise<{
    patients: Patient[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const {
      currentStage,
      status,
      priority,
      assignedDoctorId,
      assignedNurseId,
      source,
      channel,
      search,
      isVip,
      dateFrom,
      dateTo,
      ageMin,
      ageMax,
      gender,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = filterDto;

    const queryBuilder = this.patientRepository
      .createQueryBuilder('patient')
      .leftJoinAndSelect('patient.assignedDoctor', 'doctor')
      .leftJoinAndSelect('patient.assignedNurse', 'nurse');

    // Apply filters
    if (currentStage) {
      queryBuilder.andWhere('patient.currentStage = :currentStage', {
        currentStage,
      });
    }

    if (status) {
      queryBuilder.andWhere('patient.status = :status', { status });
    }

    if (priority) {
      queryBuilder.andWhere('patient.priority = :priority', { priority });
    }

    if (assignedDoctorId) {
      queryBuilder.andWhere('patient.assignedDoctorId = :assignedDoctorId', {
        assignedDoctorId,
      });
    }

    if (assignedNurseId) {
      queryBuilder.andWhere('patient.assignedNurseId = :assignedNurseId', {
        assignedNurseId,
      });
    }

    if (source) {
      queryBuilder.andWhere('patient.source = :source', { source });
    }

    if (channel) {
      queryBuilder.andWhere('patient.channel = :channel', { channel });
    }

    if (isVip !== undefined) {
      queryBuilder.andWhere('patient.isVip = :isVip', { isVip });
    }

    if (gender) {
      queryBuilder.andWhere('patient.gender = :gender', { gender });
    }

    // Date range filter
    if (dateFrom) {
      queryBuilder.andWhere('patient.firstContactDate >= :dateFrom', {
        dateFrom,
      });
    }

    if (dateTo) {
      queryBuilder.andWhere('patient.firstContactDate <= :dateTo', { dateTo });
    }

    // Age range filter
    if (ageMin !== undefined) {
      queryBuilder.andWhere('patient.age >= :ageMin', { ageMin });
    }

    if (ageMax !== undefined) {
      queryBuilder.andWhere('patient.age <= :ageMax', { ageMax });
    }

    // Full-text search
    if (search) {
      queryBuilder.andWhere(
        new Brackets((qb) => {
          qb.where('patient.firstName ILIKE :search', {
            search: `%${search}%`,
          })
            .orWhere('patient.lastName ILIKE :search', {
              search: `%${search}%`,
            })
            .orWhere('patient.email ILIKE :search', { search: `%${search}%` })
            .orWhere('patient.phone ILIKE :search', { search: `%${search}%` })
            .orWhere('patient.patientNumber ILIKE :search', {
              search: `%${search}%`,
            });
        }),
      );
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply sorting
    const validSortFields = [
      'createdAt',
      'firstName',
      'lastName',
      'patientNumber',
      'firstContactDate',
      'lastContactDate',
      'age',
    ];

    if (validSortFields.includes(sortBy)) {
      queryBuilder.orderBy(`patient.${sortBy}`, sortOrder);
    } else {
      queryBuilder.orderBy('patient.createdAt', 'DESC');
    }

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const patients = await queryBuilder.getMany();
    const totalPages = Math.ceil(total / limit);

    return {
      patients,
      total,
      page,
      limit,
      totalPages,
    };
  }

  /**
   * Find one patient by ID with relations
   */
  async findOne(id: string): Promise<Patient> {
    const patient = await this.patientRepository.findOne({
      where: { id },
      relations: ['assignedDoctor', 'assignedNurse'],
    });

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    return patient;
  }

  /**
   * Find patient by patient number
   */
  async findByPatientNumber(patientNumber: string): Promise<Patient> {
    const patient = await this.patientRepository.findOne({
      where: { patientNumber },
      relations: ['assignedDoctor', 'assignedNurse'],
    });

    if (!patient) {
      throw new NotFoundException(
        `Patient with number ${patientNumber} not found`,
      );
    }

    return patient;
  }

  /**
   * Update patient details
   */
  async update(id: string, updatePatientDto: UpdatePatientDto): Promise<Patient> {
    const patient = await this.findOne(id);

    // Check email uniqueness if being updated
    if (updatePatientDto.email && updatePatientDto.email !== patient.email) {
      const existingPatient = await this.patientRepository.findOne({
        where: { email: updatePatientDto.email },
      });

      if (existingPatient) {
        throw new ConflictException(
          `Patient with email ${updatePatientDto.email} already exists`,
        );
      }
    }

    // Update last contact date
    const updatedPatient = this.patientRepository.merge(patient, {
      ...updatePatientDto,
      lastContactDate: new Date(),
    });

    return await this.patientRepository.save(updatedPatient);
  }

  /**
   * Soft delete patient
   */
  async remove(id: string): Promise<void> {
    const patient = await this.findOne(id);
    await this.patientRepository.softRemove(patient);
  }

  /**
   * Assign doctor to patient
   */
  async assignDoctor(
    id: string,
    assignDoctorDto: AssignDoctorDto,
    userId?: string,
  ): Promise<Patient> {
    const patient = await this.findOne(id);

    // Verify doctor exists
    const doctor = await this.userRepository.findOne({
      where: { id: assignDoctorDto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException(
        `Doctor with ID ${assignDoctorDto.doctorId} not found`,
      );
    }

    patient.assignedDoctorId = assignDoctorDto.doctorId;
    patient.lastContactDate = new Date();

    const updatedPatient = await this.patientRepository.save(patient);

    // Create journey record
    await this.journeyService.createStage(
      patient.id,
      patient.currentStage as unknown as JourneyStage,
      userId,
      TriggerType.MANUAL,
      assignDoctorDto.notes || `Assigned to Dr. ${doctor.firstName} ${doctor.lastName}`,
      {
        action: 'doctor_assigned',
        doctorId: assignDoctorDto.doctorId,
        doctorName: `${doctor.firstName} ${doctor.lastName}`,
      },
    );

    return updatedPatient;
  }

  /**
   * Assign nurse to patient
   */
  async assignNurse(
    id: string,
    nurseId: string,
    notes?: string,
    userId?: string,
  ): Promise<Patient> {
    const patient = await this.findOne(id);

    // Verify nurse exists
    const nurse = await this.userRepository.findOne({
      where: { id: nurseId },
    });

    if (!nurse) {
      throw new NotFoundException(`Nurse with ID ${nurseId} not found`);
    }

    patient.assignedNurseId = nurseId;
    patient.lastContactDate = new Date();

    const updatedPatient = await this.patientRepository.save(patient);

    // Create journey record
    await this.journeyService.createStage(
      patient.id,
      patient.currentStage as unknown as JourneyStage,
      userId,
      TriggerType.MANUAL,
      notes || `Assigned to ${nurse.firstName} ${nurse.lastName}`,
      {
        action: 'nurse_assigned',
        nurseId,
        nurseName: `${nurse.firstName} ${nurse.lastName}`,
      },
    );

    return updatedPatient;
  }

  /**
   * Update patient journey stage
   */
  async updateStage(
    id: string,
    updateJourneyStageDto: UpdateJourneyStageDto,
    userId?: string,
  ): Promise<Patient> {
    const patient = await this.findOne(id);

    // Update patient's current stage
    patient.currentStage = updateJourneyStageDto.stage as unknown as PatientJourneyStageEnum;
    patient.lastContactDate = new Date();

    const updatedPatient = await this.patientRepository.save(patient);

    // Create new journey stage record
    await this.journeyService.createStage(
      patient.id,
      updateJourneyStageDto.stage,
      userId,
      updateJourneyStageDto.triggerType || TriggerType.MANUAL,
      updateJourneyStageDto.notes,
      updateJourneyStageDto.metadata,
      updateJourneyStageDto.associatedEntityType,
      updateJourneyStageDto.associatedEntityId,
    );

    return updatedPatient;
  }

  /**
   * Get patient's complete journey timeline
   */
  async getTimeline(
    id: string,
    options?: { limit?: number; offset?: number },
  ): Promise<{
    patient: Patient;
    journey: {
      stages: PatientJourneyStage[];
      total: number;
    };
    statistics: any;
  }> {
    const patient = await this.findOne(id);
    const journey = await this.journeyService.getPatientJourney(id, options);
    const statistics = await this.journeyService.getPatientJourneyStats(id);

    return {
      patient,
      journey,
      statistics,
    };
  }

  /**
   * Get patient statistics dashboard
   */
  async getStatistics(filters?: {
    dateFrom?: string;
    dateTo?: string;
  }): Promise<{
    total: number;
    byStage: Record<string, number>;
    byStatus: Record<string, number>;
    bySource: Record<string, number>;
    byPriority: Record<string, number>;
    vipCount: number;
    averageAge: number;
    genderDistribution: Record<string, number>;
  }> {
    const queryBuilder = this.patientRepository.createQueryBuilder('patient');

    // Apply date filters if provided
    if (filters?.dateFrom) {
      queryBuilder.andWhere('patient.firstContactDate >= :dateFrom', {
        dateFrom: filters.dateFrom,
      });
    }

    if (filters?.dateTo) {
      queryBuilder.andWhere('patient.firstContactDate <= :dateTo', {
        dateTo: filters.dateTo,
      });
    }

    const patients = await queryBuilder.getMany();

    const total = patients.length;

    // Group by stage
    const byStage: Record<string, number> = {};
    patients.forEach((p) => {
      byStage[p.currentStage] = (byStage[p.currentStage] || 0) + 1;
    });

    // Group by status
    const byStatus: Record<string, number> = {};
    patients.forEach((p) => {
      byStatus[p.status] = (byStatus[p.status] || 0) + 1;
    });

    // Group by source
    const bySource: Record<string, number> = {};
    patients.forEach((p) => {
      if (p.source) {
        bySource[p.source] = (bySource[p.source] || 0) + 1;
      }
    });

    // Group by priority
    const byPriority: Record<string, number> = {};
    patients.forEach((p) => {
      byPriority[p.priority] = (byPriority[p.priority] || 0) + 1;
    });

    // Count VIP patients
    const vipCount = patients.filter((p) => p.isVip).length;

    // Calculate average age
    const totalAge = patients.reduce((sum, p) => sum + (p.age || 0), 0);
    const averageAge = total > 0 ? Math.round(totalAge / total) : 0;

    // Gender distribution
    const genderDistribution: Record<string, number> = {};
    patients.forEach((p) => {
      genderDistribution[p.gender] = (genderDistribution[p.gender] || 0) + 1;
    });

    return {
      total,
      byStage,
      byStatus,
      bySource,
      byPriority,
      vipCount,
      averageAge,
      genderDistribution,
    };
  }

  /**
   * Update patient contact date
   */
  async updateContactDate(id: string): Promise<void> {
    await this.patientRepository.update(id, {
      lastContactDate: new Date(),
    });
  }

  /**
   * Search patients by name, email, or patient number
   */
  async search(query: string, limit: number = 10): Promise<Patient[]> {
    return await this.patientRepository
      .createQueryBuilder('patient')
      .where('patient.firstName ILIKE :query', { query: `%${query}%` })
      .orWhere('patient.lastName ILIKE :query', { query: `%${query}%` })
      .orWhere('patient.email ILIKE :query', { query: `%${query}%` })
      .orWhere('patient.patientNumber ILIKE :query', { query: `%${query}%` })
      .limit(limit)
      .getMany();
  }
}
