import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import {
  ScheduledTreatment,
  ScheduledTreatmentStatus,
  ChecklistItem,
} from './entities/scheduled-treatment.entity';
import { Proposal } from '../proposals/entities/proposal.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Hospital } from '../hospitals/entities/hospital.entity';
import { TeamMember } from '../team-members/entities/team-member.entity';
import { CreateScheduledTreatmentDto } from './dto/create-scheduled-treatment.dto';
import { UpdateScheduledTreatmentDto } from './dto/update-scheduled-treatment.dto';
import { UpdateChecklistDto } from './dto/update-checklist.dto';

@Injectable()
export class ScheduledTreatmentsService {
  constructor(
    @InjectRepository(ScheduledTreatment)
    private readonly scheduledTreatmentRepository: Repository<ScheduledTreatment>,
    @InjectRepository(Proposal)
    private readonly proposalRepository: Repository<Proposal>,
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
    @InjectRepository(Hospital)
    private readonly hospitalRepository: Repository<Hospital>,
    @InjectRepository(TeamMember)
    private readonly teamMemberRepository: Repository<TeamMember>,
  ) {}

  /**
   * Create a new scheduled treatment
   */
  async create(
    agencyId: string,
    createDto: CreateScheduledTreatmentDto,
  ): Promise<ScheduledTreatment> {
    // Validate proposal belongs to agency
    const proposal = await this.proposalRepository.findOne({
      where: { id: createDto.proposalId, agencyId },
    });

    if (!proposal) {
      throw new NotFoundException(
        `Proposal with ID ${createDto.proposalId} not found`,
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

    // Validate coordinator if provided
    if (createDto.coordinatorId) {
      const coordinator = await this.teamMemberRepository.findOne({
        where: { id: createDto.coordinatorId, agencyId },
      });

      if (!coordinator) {
        throw new NotFoundException(
          `Coordinator with ID ${createDto.coordinatorId} not found`,
        );
      }
    }

    // Calculate checklist counts
    const checklist = createDto.checklist || [];
    const checklistCompletedCount = checklist.filter((item) => item.completed).length;
    const checklistTotalCount = checklist.length;

    // Create scheduled treatment
    const scheduledTreatment = this.scheduledTreatmentRepository.create({
      ...createDto,
      agencyId,
      status: ScheduledTreatmentStatus.CONFIRMED,
      confirmedAt: new Date(),
      paidAmount: 0,
      balanceAmount: createDto.totalCost,
      currency: createDto.currency || 'USD',
      checklist,
      checklistCompletedCount,
      checklistTotalCount,
      hasAlerts: false,
    });

    return await this.scheduledTreatmentRepository.save(scheduledTreatment);
  }

  /**
   * List all scheduled treatments with filtering
   */
  async findAll(
    agencyId: string,
    filters?: {
      page?: number;
      limit?: number;
      search?: string;
      status?: ScheduledTreatmentStatus;
      patientId?: string;
      hospitalId?: string;
      coordinatorId?: string;
      startDate?: string;
      endDate?: string;
    },
  ): Promise<{
    data: ScheduledTreatment[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      page = 1,
      limit = 20,
      search,
      status,
      patientId,
      hospitalId,
      coordinatorId,
      startDate,
      endDate,
    } = filters || {};

    const query = this.scheduledTreatmentRepository
      .createQueryBuilder('scheduledTreatment')
      .leftJoinAndSelect('scheduledTreatment.proposal', 'proposal')
      .leftJoinAndSelect('scheduledTreatment.patient', 'patient')
      .leftJoinAndSelect('scheduledTreatment.hospital', 'hospital')
      .leftJoinAndSelect('scheduledTreatment.coordinator', 'coordinator')
      .where('scheduledTreatment.agencyId = :agencyId', { agencyId });

    // Search filter
    if (search) {
      query.andWhere(
        '(scheduledTreatment.treatmentType LIKE :search OR scheduledTreatment.treatmentDescription LIKE :search OR patient.firstName LIKE :search OR patient.lastName LIKE :search OR hospital.name LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Status filter
    if (status) {
      query.andWhere('scheduledTreatment.status = :status', { status });
    }

    // Patient filter
    if (patientId) {
      query.andWhere('scheduledTreatment.patientId = :patientId', {
        patientId,
      });
    }

    // Hospital filter
    if (hospitalId) {
      query.andWhere('scheduledTreatment.hospitalId = :hospitalId', {
        hospitalId,
      });
    }

    // Coordinator filter
    if (coordinatorId) {
      query.andWhere('scheduledTreatment.coordinatorId = :coordinatorId', {
        coordinatorId,
      });
    }

    // Date range filter
    if (startDate && endDate) {
      query.andWhere(
        'scheduledTreatment.scheduledDate BETWEEN :startDate AND :endDate',
        { startDate, endDate },
      );
    } else if (startDate) {
      query.andWhere('scheduledTreatment.scheduledDate >= :startDate', {
        startDate,
      });
    } else if (endDate) {
      query.andWhere('scheduledTreatment.scheduledDate <= :endDate', {
        endDate,
      });
    }

    // Pagination
    const skip = (page - 1) * limit;
    query.skip(skip).take(limit);

    // Order by scheduled date (nearest first)
    query.orderBy('scheduledTreatment.scheduledDate', 'ASC');

    const [data, total] = await query.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  /**
   * Get a single scheduled treatment by ID
   */
  async findOne(agencyId: string, id: string): Promise<ScheduledTreatment> {
    const scheduledTreatment = await this.scheduledTreatmentRepository.findOne(
      {
        where: { id, agencyId },
        relations: ['proposal', 'patient', 'hospital', 'coordinator'],
      },
    );

    if (!scheduledTreatment) {
      throw new NotFoundException(
        `Scheduled treatment with ID ${id} not found`,
      );
    }

    return scheduledTreatment;
  }

  /**
   * Update a scheduled treatment
   */
  async update(
    agencyId: string,
    id: string,
    updateDto: UpdateScheduledTreatmentDto,
  ): Promise<ScheduledTreatment> {
    const scheduledTreatment = await this.findOne(agencyId, id);

    // Validate patient if changing
    if (
      updateDto.patientId &&
      updateDto.patientId !== scheduledTreatment.patientId
    ) {
      const patient = await this.patientRepository.findOne({
        where: { id: updateDto.patientId, agencyId },
      });

      if (!patient) {
        throw new NotFoundException(
          `Patient with ID ${updateDto.patientId} not found`,
        );
      }
    }

    // Validate hospital if changing
    if (
      updateDto.hospitalId &&
      updateDto.hospitalId !== scheduledTreatment.hospitalId
    ) {
      const hospital = await this.hospitalRepository.findOne({
        where: { id: updateDto.hospitalId },
      });

      if (!hospital) {
        throw new NotFoundException(
          `Hospital with ID ${updateDto.hospitalId} not found`,
        );
      }
    }

    // Validate coordinator if changing
    if (updateDto.coordinatorId) {
      const coordinator = await this.teamMemberRepository.findOne({
        where: { id: updateDto.coordinatorId, agencyId },
      });

      if (!coordinator) {
        throw new NotFoundException(
          `Coordinator with ID ${updateDto.coordinatorId} not found`,
        );
      }
    }

    // Update checklist counts if checklist is updated
    if (updateDto.checklist) {
      const checklistCompletedCount = updateDto.checklist.filter(
        (item) => item.completed,
      ).length;
      const checklistTotalCount = updateDto.checklist.length;

      Object.assign(scheduledTreatment, updateDto, {
        checklistCompletedCount,
        checklistTotalCount,
      });
    } else {
      Object.assign(scheduledTreatment, updateDto);
    }

    // Recalculate balance if totalCost or paidAmount changed
    if (updateDto.totalCost !== undefined || updateDto.paidAmount !== undefined) {
      const totalCost = updateDto.totalCost ?? scheduledTreatment.totalCost;
      const paidAmount = updateDto.paidAmount ?? scheduledTreatment.paidAmount;
      scheduledTreatment.balanceAmount = totalCost - paidAmount;
    }

    return await this.scheduledTreatmentRepository.save(scheduledTreatment);
  }

  /**
   * Update status of a scheduled treatment
   */
  async updateStatus(
    agencyId: string,
    id: string,
    status: ScheduledTreatmentStatus,
  ): Promise<ScheduledTreatment> {
    const scheduledTreatment = await this.findOne(agencyId, id);

    scheduledTreatment.status = status;

    // Update timestamp based on status
    switch (status) {
      case ScheduledTreatmentStatus.IN_PROGRESS:
        scheduledTreatment.startedAt = new Date();
        break;
      case ScheduledTreatmentStatus.COMPLETED:
        scheduledTreatment.completedAt = new Date();
        if (!scheduledTreatment.actualDischargeDate) {
          scheduledTreatment.actualDischargeDate = new Date();
        }
        break;
      case ScheduledTreatmentStatus.CANCELLED:
        scheduledTreatment.cancelledAt = new Date();
        break;
    }

    return await this.scheduledTreatmentRepository.save(scheduledTreatment);
  }

  /**
   * Update checklist
   */
  async updateChecklist(
    agencyId: string,
    id: string,
    updateChecklistDto: UpdateChecklistDto,
  ): Promise<ScheduledTreatment> {
    const scheduledTreatment = await this.findOne(agencyId, id);

    const checklist = updateChecklistDto.checklist;
    const checklistCompletedCount = checklist.filter(
      (item) => item.completed,
    ).length;
    const checklistTotalCount = checklist.length;

    scheduledTreatment.checklist = checklist;
    scheduledTreatment.checklistCompletedCount = checklistCompletedCount;
    scheduledTreatment.checklistTotalCount = checklistTotalCount;

    return await this.scheduledTreatmentRepository.save(scheduledTreatment);
  }

  /**
   * Get upcoming treatments (next 30 days)
   */
  async getUpcoming(
    agencyId: string,
    days: number = 30,
  ): Promise<ScheduledTreatment[]> {
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + days);

    return await this.scheduledTreatmentRepository.find({
      where: {
        agencyId,
        scheduledDate: Between(today, futureDate),
        status: ScheduledTreatmentStatus.CONFIRMED,
      },
      relations: ['patient', 'hospital', 'coordinator'],
      order: { scheduledDate: 'ASC' },
    });
  }

  /**
   * Get calendar view of treatments
   */
  async getCalendar(
    agencyId: string,
    startDate: string,
    endDate: string,
  ): Promise<ScheduledTreatment[]> {
    return await this.scheduledTreatmentRepository.find({
      where: {
        agencyId,
        scheduledDate: Between(new Date(startDate), new Date(endDate)),
      },
      relations: ['patient', 'hospital', 'coordinator'],
      order: { scheduledDate: 'ASC' },
    });
  }

  /**
   * Get scheduled treatments statistics
   */
  async getStats(agencyId: string): Promise<any> {
    const total = await this.scheduledTreatmentRepository.count({
      where: { agencyId },
    });

    const byStatus = await this.scheduledTreatmentRepository
      .createQueryBuilder('st')
      .select('st.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .where('st.agencyId = :agencyId', { agencyId })
      .groupBy('st.status')
      .getRawMany();

    const statusStats = {};
    byStatus.forEach((item) => {
      statusStats[item.status] = parseInt(item.count);
    });

    // Upcoming treatments (next 7 days)
    const today = new Date();
    const sevenDaysLater = new Date();
    sevenDaysLater.setDate(today.getDate() + 7);

    const upcoming = await this.scheduledTreatmentRepository.count({
      where: {
        agencyId,
        scheduledDate: Between(today, sevenDaysLater),
        status: ScheduledTreatmentStatus.CONFIRMED,
      },
    });

    // Average completion rate of checklists
    const avgCompletion = await this.scheduledTreatmentRepository
      .createQueryBuilder('st')
      .select('AVG(st.checklistCompletedCount / st.checklistTotalCount * 100)', 'avgRate')
      .where('st.agencyId = :agencyId', { agencyId })
      .andWhere('st.checklistTotalCount > 0')
      .getRawOne();

    return {
      total,
      byStatus: statusStats,
      upcoming,
      checklistCompletionRate: parseFloat(avgCompletion.avgRate) || 0,
    };
  }
}
