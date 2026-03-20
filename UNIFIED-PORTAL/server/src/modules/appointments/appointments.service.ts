import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import {
  Appointment,
  AppointmentStatus,
  RescheduleHistory,
} from './entities/appointment.entity';
import { Doctor } from '../doctors/entities/doctor-profile.entity';
import { EmailService } from '../../common/services/email.service';
import {
  CreateAppointmentDto,
  UpdateAppointmentDto,
  QueryAppointmentsDto,
  RescheduleAppointmentDto,
  CancelAppointmentDto,
} from './dto';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Create a new appointment
   */
  async create(
    createAppointmentDto: CreateAppointmentDto,
    doctorId?: string,
  ): Promise<Appointment> {
    const doctor = doctorId
      ? await this.doctorRepository.findOne({ where: { id: doctorId } })
      : null;

    const appointment = new Appointment();
    appointment.doctorId = doctorId;
    appointment.title = createAppointmentDto.title;
    appointment.description = createAppointmentDto.description;
    appointment.appointmentType = createAppointmentDto.appointmentType;
    appointment.patientInfo = createAppointmentDto.patientInfo;
    appointment.patientName = createAppointmentDto.patientInfo.patientName;
    appointment.patientEmail = createAppointmentDto.patientInfo.patientEmail;
    appointment.patientPhone = createAppointmentDto.patientInfo.patientPhone;
    appointment.patientCaseId = createAppointmentDto.patientCaseId;
    appointment.scheduledAt = new Date(createAppointmentDto.scheduledAt);
    appointment.scheduledEndAt = createAppointmentDto.scheduledEndAt
      ? new Date(createAppointmentDto.scheduledEndAt)
      : null;
    appointment.duration = createAppointmentDto.duration || 30;
    appointment.location = createAppointmentDto.location;
    appointment.isVideoCall = createAppointmentDto.isVideoCall || false;
    appointment.reasonForVisit = createAppointmentDto.reasonForVisit;
    appointment.chiefComplaint = createAppointmentDto.chiefComplaint;
    appointment.consultationFee = createAppointmentDto.consultationFee;
    appointment.status = AppointmentStatus.SCHEDULED;
    appointment.createdBy = doctorId || 'system';
    appointment.createdSource = 'web';

    const savedAppointment = await this.appointmentRepository.save(appointment);

    // TODO: Send confirmation email
    console.log(`Appointment confirmation email would be sent to ${appointment.patientEmail}`);

    return savedAppointment;
  }

  /**
   * Find all appointments
   */
  async findAll(
    query: QueryAppointmentsDto,
    doctorId?: string,
  ): Promise<{ data: Appointment[]; total: number; page: number; limit: number }> {
    const {
      status,
      appointmentType,
      patientCaseId,
      startDate,
      endDate,
      upcomingOnly,
      search,
      page = 1,
      limit = 20,
      sortBy = 'scheduledAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.appointmentRepository
      .createQueryBuilder('appointment')
      .leftJoinAndSelect('appointment.doctor', 'doctor')
      .where('appointment.doctorId = :doctorId', { doctorId });

    if (status) {
      queryBuilder.andWhere('appointment.status = :status', { status });
    }

    if (appointmentType) {
      queryBuilder.andWhere('appointment.appointmentType = :appointmentType', {
        appointmentType,
      });
    }

    if (patientCaseId) {
      queryBuilder.andWhere('appointment.patientCaseId = :patientCaseId', {
        patientCaseId,
      });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('appointment.scheduledAt BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    } else if (startDate) {
      queryBuilder.andWhere('appointment.scheduledAt >= :startDate', { startDate });
    } else if (endDate) {
      queryBuilder.andWhere('appointment.scheduledAt <= :endDate', { endDate });
    }

    if (upcomingOnly) {
      queryBuilder.andWhere('appointment.scheduledAt > :now', { now: new Date() });
      queryBuilder.andWhere('appointment.status IN (:...statuses)', {
        statuses: [AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED],
      });
    }

    if (search) {
      queryBuilder.andWhere(
        '(appointment.title LIKE :search OR appointment.patientName LIKE :search OR appointment.reasonForVisit LIKE :search)',
        { search: `%${search}%` },
      );
    }

    const allowedSortFields = ['scheduledAt', 'createdAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'scheduledAt';
    queryBuilder.orderBy(`appointment.${sortField}`, sortOrder);

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  /**
   * Get a single appointment
   */
  async findOne(id: string, doctorId?: string): Promise<Appointment> {
    const appointment = await this.appointmentRepository.findOne({
      where: { id, doctorId },
      relations: ['doctor'],
    });

    if (!appointment) {
      throw new NotFoundException(`Appointment with ID ${id} not found`);
    }

    return appointment;
  }

  /**
   * Update an appointment
   */
  async update(
    id: string,
    updateAppointmentDto: UpdateAppointmentDto,
    doctorId?: string,
  ): Promise<Appointment> {
    const appointment = await this.findOne(id, doctorId);

    Object.assign(appointment, updateAppointmentDto);

    if (updateAppointmentDto.scheduledAt) {
      appointment.scheduledAt = new Date(updateAppointmentDto.scheduledAt);
    }

    return this.appointmentRepository.save(appointment);
  }

  /**
   * Confirm appointment
   */
  async confirm(id: string, doctorId?: string): Promise<Appointment> {
    const appointment = await this.findOne(id, doctorId);

    if (appointment.status !== AppointmentStatus.SCHEDULED) {
      throw new BadRequestException('Only scheduled appointments can be confirmed');
    }

    appointment.isConfirmed = true;
    appointment.confirmedAt = new Date();
    appointment.confirmedBy = doctorId;
    appointment.status = AppointmentStatus.CONFIRMED;

    return this.appointmentRepository.save(appointment);
  }

  /**
   * Start appointment
   */
  async start(id: string, doctorId?: string): Promise<Appointment> {
    const appointment = await this.findOne(id, doctorId);

    if (![AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED].includes(appointment.status)) {
      throw new BadRequestException('Invalid appointment status for starting');
    }

    appointment.status = AppointmentStatus.IN_PROGRESS;
    appointment.actualStartTime = new Date();

    return this.appointmentRepository.save(appointment);
  }

  /**
   * Complete appointment
   */
  async complete(id: string, doctorId?: string): Promise<Appointment> {
    const appointment = await this.findOne(id, doctorId);

    if (appointment.status !== AppointmentStatus.IN_PROGRESS) {
      throw new BadRequestException('Only in-progress appointments can be completed');
    }

    appointment.status = AppointmentStatus.COMPLETED;
    appointment.actualEndTime = new Date();
    appointment.completedAt = new Date();

    if (appointment.actualStartTime) {
      const duration = Math.floor(
        (appointment.actualEndTime.getTime() - appointment.actualStartTime.getTime()) / (1000 * 60),
      );
      appointment.actualDuration = duration;
    }

    return this.appointmentRepository.save(appointment);
  }

  /**
   * Reschedule appointment
   */
  async reschedule(
    id: string,
    rescheduleDto: RescheduleAppointmentDto,
    doctorId?: string,
  ): Promise<Appointment> {
    const appointment = await this.findOne(id, doctorId);

    if (!appointment.canBeRescheduled) {
      throw new BadRequestException('This appointment cannot be rescheduled');
    }

    const rescheduleEntry: RescheduleHistory = {
      id: `${Date.now()}`,
      previousDate: appointment.scheduledAt,
      newDate: new Date(rescheduleDto.newScheduledAt),
      reason: rescheduleDto.reason || 'No reason provided',
      rescheduledBy: doctorId || 'system',
      rescheduledAt: new Date(),
    };

    appointment.rescheduleHistory = appointment.rescheduleHistory || [];
    appointment.rescheduleHistory.push(rescheduleEntry);
    appointment.rescheduleCount = (appointment.rescheduleCount || 0) + 1;

    if (!appointment.originalScheduledAt) {
      appointment.originalScheduledAt = appointment.scheduledAt;
    }

    appointment.scheduledAt = new Date(rescheduleDto.newScheduledAt);
    appointment.isRescheduled = true;
    appointment.status = AppointmentStatus.RESCHEDULED;

    return this.appointmentRepository.save(appointment);
  }

  /**
   * Cancel appointment
   */
  async cancel(
    id: string,
    cancelDto: CancelAppointmentDto,
    doctorId?: string,
  ): Promise<Appointment> {
    const appointment = await this.findOne(id, doctorId);

    if (!appointment.canBeCancelled) {
      throw new BadRequestException('This appointment cannot be cancelled');
    }

    appointment.status = AppointmentStatus.CANCELLED;
    appointment.cancelledAt = new Date();
    appointment.cancelledBy = doctorId;
    appointment.cancellationReason = cancelDto.cancellationReason;
    appointment.cancellationNotes = cancelDto.cancellationNotes;

    return this.appointmentRepository.save(appointment);
  }

  /**
   * Delete appointment (soft delete)
   */
  async remove(id: string, doctorId?: string): Promise<void> {
    const appointment = await this.findOne(id, doctorId);
    await this.appointmentRepository.softDelete(id);
  }

  /**
   * Get appointment statistics
   */
  async getStats(doctorId: string): Promise<any> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      totalAppointments,
      todayAppointments,
      upcomingAppointments,
      completedAppointments,
      cancelledAppointments,
    ] = await Promise.all([
      this.appointmentRepository.count({ where: { doctorId } }),
      this.appointmentRepository.count({
        where: {
          doctorId,
          scheduledAt: Between(today, tomorrow),
        },
      }),
      this.appointmentRepository.count({
        where: {
          doctorId,
          scheduledAt: MoreThanOrEqual(new Date()),
          status: AppointmentStatus.SCHEDULED,
        },
      }),
      this.appointmentRepository.count({
        where: { doctorId, status: AppointmentStatus.COMPLETED },
      }),
      this.appointmentRepository.count({
        where: { doctorId, status: AppointmentStatus.CANCELLED },
      }),
    ]);

    return {
      totalAppointments,
      todayAppointments,
      upcomingAppointments,
      completedAppointments,
      cancelledAppointments,
      completionRate:
        totalAppointments > 0
          ? ((completedAppointments / totalAppointments) * 100).toFixed(2)
          : 0,
    };
  }
}
