import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DoctorAvailability, TimeSlot } from './entities/doctor-availability.entity';
import { Doctor } from '../doctors/entities/doctor-profile.entity';
import {
  CreateAvailabilityDto,
  UpdateAvailabilityDto,
  QueryAvailabilityDto,
} from './dto';

@Injectable()
export class AvailabilityService {
  constructor(
    @InjectRepository(DoctorAvailability)
    private readonly availabilityRepository: Repository<DoctorAvailability>,
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
  ) {}

  /**
   * Create availability schedule
   */
  async create(
    createAvailabilityDto: CreateAvailabilityDto,
    doctorId: string,
  ): Promise<DoctorAvailability> {
    const doctor = await this.doctorRepository.findOne({
      where: { id: doctorId },
    });

    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${doctorId} not found`);
    }

    const availability = new DoctorAvailability();
    availability.doctorId = doctorId;
    availability.dayOfWeek = createAvailabilityDto.dayOfWeek;
    availability.startTime = createAvailabilityDto.startTime + ':00';
    availability.endTime = createAvailabilityDto.endTime + ':00';
    availability.slotDuration = createAvailabilityDto.slotDuration || 30;
    availability.isRecurring = createAvailabilityDto.isRecurring ?? true;
    availability.date = createAvailabilityDto.date
      ? new Date(createAvailabilityDto.date)
      : null;
    availability.location = createAvailabilityDto.location;
    availability.allowVideoConsultation =
      createAvailabilityDto.allowVideoConsultation ?? true;
    availability.allowInPersonConsultation =
      createAvailabilityDto.allowInPersonConsultation ?? false;
    availability.consultationFee = createAvailabilityDto.consultationFee;
    availability.isActive = true;
    availability.isAvailable = true;
    availability.createdBy = doctorId;

    // Generate time slots
    availability.timeSlots = this.generateTimeSlots(
      availability.startTime,
      availability.endTime,
      availability.slotDuration,
    );
    availability.totalSlots = availability.timeSlots.length;
    availability.availableSlots = availability.timeSlots.length;
    availability.bookedSlots = 0;

    return this.availabilityRepository.save(availability);
  }

  /**
   * Get all availability schedules
   */
  async findAll(
    query: QueryAvailabilityDto,
    doctorId: string,
  ): Promise<DoctorAvailability[]> {
    const queryBuilder = this.availabilityRepository
      .createQueryBuilder('availability')
      .where('availability.doctorId = :doctorId', { doctorId });

    if (query.dayOfWeek !== undefined) {
      queryBuilder.andWhere('availability.dayOfWeek = :dayOfWeek', {
        dayOfWeek: query.dayOfWeek,
      });
    }

    if (query.startDate && query.endDate) {
      queryBuilder.andWhere('availability.date BETWEEN :startDate AND :endDate', {
        startDate: query.startDate,
        endDate: query.endDate,
      });
    }

    if (query.onlyActive) {
      queryBuilder.andWhere('availability.isActive = :isActive', { isActive: true });
    }

    if (query.onlyAvailable) {
      queryBuilder.andWhere('availability.isAvailable = :isAvailable', {
        isAvailable: true,
      });
    }

    queryBuilder.orderBy('availability.dayOfWeek', 'ASC');
    queryBuilder.addOrderBy('availability.startTime', 'ASC');

    return queryBuilder.getMany();
  }

  /**
   * Get availability by ID
   */
  async findOne(id: string, doctorId: string): Promise<DoctorAvailability> {
    const availability = await this.availabilityRepository.findOne({
      where: { id, doctorId },
      relations: ['doctor'],
    });

    if (!availability) {
      throw new NotFoundException(`Availability with ID ${id} not found`);
    }

    return availability;
  }

  /**
   * Update availability
   */
  async update(
    id: string,
    updateAvailabilityDto: UpdateAvailabilityDto,
    doctorId: string,
  ): Promise<DoctorAvailability> {
    const availability = await this.findOne(id, doctorId);

    Object.assign(availability, updateAvailabilityDto);

    if (updateAvailabilityDto.startTime) {
      availability.startTime = updateAvailabilityDto.startTime + ':00';
    }

    if (updateAvailabilityDto.endTime) {
      availability.endTime = updateAvailabilityDto.endTime + ':00';
    }

    // Regenerate time slots if times changed
    if (
      updateAvailabilityDto.startTime ||
      updateAvailabilityDto.endTime ||
      updateAvailabilityDto.slotDuration
    ) {
      availability.timeSlots = this.generateTimeSlots(
        availability.startTime,
        availability.endTime,
        availability.slotDuration,
      );
      availability.totalSlots = availability.timeSlots.length;
      availability.availableSlots = availability.timeSlots.filter(
        (slot) => slot.isAvailable,
      ).length;
    }

    availability.lastModifiedBy = doctorId;
    availability.lastModifiedAt = new Date();

    return this.availabilityRepository.save(availability);
  }

  /**
   * Delete availability (soft delete)
   */
  async remove(id: string, doctorId: string): Promise<void> {
    const availability = await this.findOne(id, doctorId);
    await this.availabilityRepository.softDelete(id);
  }

  /**
   * Get available slots for a specific date
   */
  async getAvailableSlots(doctorId: string, date: Date): Promise<TimeSlot[]> {
    const dayOfWeek = date.getDay();

    const availability = await this.availabilityRepository.findOne({
      where: {
        doctorId,
        dayOfWeek,
        isActive: true,
        isAvailable: true,
      },
    });

    if (!availability) {
      return [];
    }

    return availability.timeSlots.filter((slot) => slot.isAvailable);
  }

  /**
   * Generate time slots
   */
  private generateTimeSlots(
    startTime: string,
    endTime: string,
    duration: number,
  ): TimeSlot[] {
    const slots: TimeSlot[] = [];
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);

    let currentMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    while (currentMinutes + duration <= endMinutes) {
      const slotStartHour = Math.floor(currentMinutes / 60);
      const slotStartMin = currentMinutes % 60;
      const slotEndMinutes = currentMinutes + duration;
      const slotEndHour = Math.floor(slotEndMinutes / 60);
      const slotEndMin = slotEndMinutes % 60;

      slots.push({
        startTime: `${String(slotStartHour).padStart(2, '0')}:${String(slotStartMin).padStart(2, '0')}`,
        endTime: `${String(slotEndHour).padStart(2, '0')}:${String(slotEndMin).padStart(2, '0')}`,
        duration,
        isAvailable: true,
      });

      currentMinutes += duration;
    }

    return slots;
  }
}
