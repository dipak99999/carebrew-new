import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, In } from 'typeorm';
import { Patient, PatientStatus } from './entities/patient.entity';
import { PatientJourneyHistory } from './entities/patient-journey-history.entity';
import { TeamMember } from '../team-members/entities/team-member.entity';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { UpdateJourneyStatusDto } from './dto/update-journey-status.dto';
import { AssignCoordinatorDto } from './dto/assign-coordinator.dto';
import { QueryPatientsDto } from './dto/query-patients.dto';
import { JourneyStatus } from '../../common/enums/journey-status.enum';
import { Role } from '../../common/enums/roles.enum';

@Injectable()
export class PatientsService {
  constructor(
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
    @InjectRepository(PatientJourneyHistory)
    private readonly journeyHistoryRepository: Repository<PatientJourneyHistory>,
    @InjectRepository(TeamMember)
    private readonly teamMemberRepository: Repository<TeamMember>,
  ) {}

  /**
   * Create a new patient
   */
  async create(
    agencyId: string,
    createPatientDto: CreatePatientDto,
  ): Promise<Patient> {
    // Check if email already exists for this agency
    if (createPatientDto.email) {
      const existingPatient = await this.patientRepository.findOne({
        where: { agencyId, email: createPatientDto.email },
      });

      if (existingPatient) {
        throw new BadRequestException(
          'A patient with this email already exists',
        );
      }
    }

    // Validate coordinators if provided
    if (createPatientDto.assignedCoordinatorId) {
      await this.validateCoordinator(
        agencyId,
        createPatientDto.assignedCoordinatorId,
      );
    }

    if (createPatientDto.assignedTravelCoordinatorId) {
      await this.validateCoordinator(
        agencyId,
        createPatientDto.assignedTravelCoordinatorId,
      );
    }

    // Create patient with initial journey status
    const patient = this.patientRepository.create({
      ...createPatientDto,
      agencyId,
      journeyStatus: JourneyStatus.INQUIRY,
      journeyStageChangedAt: new Date(),
      status: PatientStatus.ACTIVE,
    });

    const savedPatient = await this.patientRepository.save(patient);

    // Create initial journey history entry
    const historyEntry = this.journeyHistoryRepository.create({
      patientId: savedPatient.id,
      fromStatus: null,
      toStatus: JourneyStatus.INQUIRY,
      changedBy: null, // System created
      notes: 'Patient created',
    });

    await this.journeyHistoryRepository.save(historyEntry);

    return savedPatient;
  }

  /**
   * List all patients with pagination and filtering
   */
  async findAll(
    agencyId: string,
    queryDto: QueryPatientsDto,
  ): Promise<{ data: Patient[]; total: number; page: number; limit: number }> {
    const {
      page = 1,
      limit = 20,
      search,
      journeyStatus,
      status,
      coordinatorId,
      treatmentType,
      country,
    } = queryDto;

    const query = this.patientRepository
      .createQueryBuilder('patient')
      .leftJoinAndSelect('patient.assignedCoordinator', 'coordinator')
      .leftJoinAndSelect('patient.assignedTravelCoordinator', 'travelCoordinator')
      .where('patient.agencyId = :agencyId', { agencyId });

    // Search filter (name, email, phone)
    if (search) {
      query.andWhere(
        '(patient.firstName LIKE :search OR patient.lastName LIKE :search OR patient.email LIKE :search OR patient.phone LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Journey status filter
    if (journeyStatus) {
      query.andWhere('patient.journeyStatus = :journeyStatus', {
        journeyStatus,
      });
    }

    // Patient status filter
    if (status) {
      query.andWhere('patient.status = :status', { status });
    }

    // Coordinator filter
    if (coordinatorId) {
      query.andWhere(
        '(patient.assignedCoordinatorId = :coordinatorId OR patient.assignedTravelCoordinatorId = :coordinatorId)',
        { coordinatorId },
      );
    }

    // Treatment type filter
    if (treatmentType) {
      query.andWhere('patient.preferredTreatmentType LIKE :treatmentType', {
        treatmentType: `%${treatmentType}%`,
      });
    }

    // Country filter (from preferred destinations)
    if (country) {
      query.andWhere('patient.preferredDestinations LIKE :country', {
        country: `%${country}%`,
      });
    }

    // Pagination
    const skip = (page - 1) * limit;
    query.skip(skip).take(limit);

    // Order by most recent
    query.orderBy('patient.createdAt', 'DESC');

    const [data, total] = await query.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  /**
   * Get a single patient by ID
   */
  async findOne(agencyId: string, id: string): Promise<Patient> {
    const patient = await this.patientRepository.findOne({
      where: { id, agencyId },
      relations: ['assignedCoordinator', 'assignedTravelCoordinator'],
    });

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    return patient;
  }

  /**
   * Update a patient
   */
  async update(
    agencyId: string,
    id: string,
    updatePatientDto: UpdatePatientDto,
  ): Promise<Patient> {
    const patient = await this.findOne(agencyId, id);

    // Check email uniqueness if changing email
    if (updatePatientDto.email && updatePatientDto.email !== patient.email) {
      const existingPatient = await this.patientRepository.findOne({
        where: { agencyId, email: updatePatientDto.email },
      });

      if (existingPatient) {
        throw new BadRequestException(
          'A patient with this email already exists',
        );
      }
    }

    // Validate coordinators if provided
    if (updatePatientDto.assignedCoordinatorId) {
      await this.validateCoordinator(
        agencyId,
        updatePatientDto.assignedCoordinatorId,
      );
    }

    if (updatePatientDto.assignedTravelCoordinatorId) {
      await this.validateCoordinator(
        agencyId,
        updatePatientDto.assignedTravelCoordinatorId,
      );
    }

    // Update patient
    Object.assign(patient, updatePatientDto);
    return await this.patientRepository.save(patient);
  }

  /**
   * Soft delete a patient
   */
  async remove(agencyId: string, id: string): Promise<void> {
    const patient = await this.findOne(agencyId, id);
    await this.patientRepository.softRemove(patient);
  }

  /**
   * Update patient journey status
   */
  async updateJourneyStatus(
    agencyId: string,
    patientId: string,
    userId: string,
    updateDto: UpdateJourneyStatusDto,
  ): Promise<Patient> {
    const patient = await this.findOne(agencyId, patientId);

    const oldStatus = patient.journeyStatus;
    const newStatus = updateDto.journeyStatus;

    // Don't create history if status hasn't changed
    if (oldStatus === newStatus) {
      return patient;
    }

    // Update patient journey status
    patient.journeyStatus = newStatus;
    patient.journeyStageChangedAt = new Date();

    const updatedPatient = await this.patientRepository.save(patient);

    // Create journey history entry
    const historyEntry = this.journeyHistoryRepository.create({
      patientId: patient.id,
      fromStatus: oldStatus,
      toStatus: newStatus,
      changedBy: userId,
      notes: updateDto.notes || null,
    });

    await this.journeyHistoryRepository.save(historyEntry);

    return updatedPatient;
  }

  /**
   * Get patient journey history
   */
  async getJourneyHistory(
    agencyId: string,
    patientId: string,
  ): Promise<PatientJourneyHistory[]> {
    // Verify patient belongs to agency
    await this.findOne(agencyId, patientId);

    return await this.journeyHistoryRepository.find({
      where: { patientId },
      relations: ['changedByUser'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Assign coordinator to patient
   */
  async assignCoordinator(
    agencyId: string,
    patientId: string,
    assignDto: AssignCoordinatorDto,
  ): Promise<Patient> {
    const patient = await this.findOne(agencyId, patientId);

    // Validate coordinator
    await this.validateCoordinator(agencyId, assignDto.coordinatorId);

    patient.assignedCoordinatorId = assignDto.coordinatorId;

    // Validate and assign travel coordinator if provided
    if (assignDto.travelCoordinatorId) {
      await this.validateCoordinator(agencyId, assignDto.travelCoordinatorId);
      patient.assignedTravelCoordinatorId = assignDto.travelCoordinatorId;
    }

    return await this.patientRepository.save(patient);
  }

  /**
   * Get patient timeline (simplified version - can be expanded with more entities later)
   */
  async getPatientTimeline(
    agencyId: string,
    patientId: string,
  ): Promise<any[]> {
    // Verify patient belongs to agency
    await this.findOne(agencyId, patientId);

    // Get journey history
    const journeyHistory = await this.journeyHistoryRepository.find({
      where: { patientId },
      relations: ['changedByUser'],
      order: { createdAt: 'DESC' },
    });

    // Format timeline entries
    const timeline = journeyHistory.map((entry) => ({
      id: entry.id,
      type: 'journey_status_change',
      title: `Journey status changed`,
      description: `Status changed from ${entry.fromStatus || 'none'} to ${entry.toStatus}`,
      notes: entry.notes,
      createdAt: entry.createdAt,
      user: entry.changedByUser
        ? {
            id: entry.changedByUser.id,
            name: `${entry.changedByUser.firstName} ${entry.changedByUser.lastName}`,
            email: entry.changedByUser.email,
          }
        : null,
    }));

    // TODO: Add more timeline entries from other modules
    // - Treatment requests
    // - Proposals
    // - Scheduled treatments
    // - Documents uploaded
    // - Travel arrangements
    // - Invoices
    // - Payments

    return timeline;
  }

  /**
   * Get patient statistics
   */
  async getStats(agencyId: string): Promise<any> {
    // Total patients
    const total = await this.patientRepository.count({
      where: { agencyId },
    });

    // Active patients
    const active = await this.patientRepository.count({
      where: { agencyId, status: PatientStatus.ACTIVE },
    });

    // Inactive patients
    const inactive = await this.patientRepository.count({
      where: { agencyId, status: PatientStatus.INACTIVE },
    });

    // Archived patients
    const archived = await this.patientRepository.count({
      where: { agencyId, status: PatientStatus.ARCHIVED },
    });

    // Journey status breakdown
    const journeyStatusBreakdown = await this.patientRepository
      .createQueryBuilder('patient')
      .select('patient.journeyStatus', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('patient.agencyId = :agencyId', { agencyId })
      .groupBy('patient.journeyStatus')
      .getRawMany();

    // Format journey status breakdown
    const journeyStats = {};
    journeyStatusBreakdown.forEach((item) => {
      journeyStats[item.status] = parseInt(item.count);
    });

    // Patients by source
    const sourceBreakdown = await this.patientRepository
      .createQueryBuilder('patient')
      .select('patient.source', 'source')
      .addSelect('COUNT(*)', 'count')
      .where('patient.agencyId = :agencyId', { agencyId })
      .andWhere('patient.source IS NOT NULL')
      .groupBy('patient.source')
      .getRawMany();

    // Format source breakdown
    const sourceStats = {};
    sourceBreakdown.forEach((item) => {
      sourceStats[item.source] = parseInt(item.count);
    });

    // Recent patients (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentPatients = await this.patientRepository.count({
      where: {
        agencyId,
        createdAt: In([sevenDaysAgo]),
      },
    });

    return {
      total,
      active,
      inactive,
      archived,
      journeyStatus: journeyStats,
      source: sourceStats,
      recentCount: recentPatients,
    };
  }

  /**
   * Private helper: Validate coordinator exists and belongs to agency
   */
  private async validateCoordinator(
    agencyId: string,
    coordinatorId: string,
  ): Promise<void> {
    const coordinator = await this.teamMemberRepository.findOne({
      where: { id: coordinatorId, agencyId },
    });

    if (!coordinator) {
      throw new NotFoundException(
        `Coordinator with ID ${coordinatorId} not found`,
      );
    }

    // Optionally check if the coordinator has the right role
    const validRoles = [
      Role.OWNER,
      Role.OPERATIONS_MANAGER,
      Role.PATIENT_COORDINATOR,
      Role.TRAVEL_COORDINATOR,
    ];

    if (!validRoles.includes(coordinator.role)) {
      throw new ForbiddenException(
        'Team member does not have coordinator permissions',
      );
    }
  }
}
