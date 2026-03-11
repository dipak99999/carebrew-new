import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, ILike, IsNull, Not } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { Doctor, VerificationStatus, DoctorStatus } from './entities/doctor.entity';
import { DoctorInvitation, DoctorInvitationStatus } from './entities/doctor-invitation.entity';
import { User } from '../users/entities/user.entity';
import { Hospital } from '../settings/entities/hospital.entity';
import { Patient, PatientStatus } from '../patients/entities/patient.entity';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { VerifyDoctorDto } from './dto/verify-doctor.dto';
import { DoctorFilterDto } from './dto/doctor-filter.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';
import { InviteDoctorDto } from './dto/invite-doctor.dto';
import { EmailService } from '../../common/services/email.service';
import { DoctorSyncService } from './doctor-sync.service';

@Injectable()
export class DoctorsService {
  private readonly logger = new Logger(DoctorsService.name);

  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Hospital)
    private readonly hospitalRepository: Repository<Hospital>,
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
    @InjectRepository(DoctorInvitation)
    private readonly invitationRepository: Repository<DoctorInvitation>,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
    private readonly doctorSyncService: DoctorSyncService,
  ) {}

  /**
   * Create a new doctor profile linked to a user
   */
  async create(createDoctorDto: CreateDoctorDto): Promise<Doctor> {
    // Validate user exists
    const user = await this.userRepository.findOne({
      where: { id: createDoctorDto.userId },
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${createDoctorDto.userId} not found`);
    }

    // Validate hospital exists
    const hospital = await this.hospitalRepository.findOne({
      where: { id: createDoctorDto.hospitalId },
    });
    if (!hospital) {
      throw new NotFoundException(`Hospital with ID ${createDoctorDto.hospitalId} not found`);
    }

    // Check if doctor profile already exists for this user
    const existingDoctor = await this.doctorRepository.findOne({
      where: { userId: createDoctorDto.userId },
    });
    if (existingDoctor) {
      throw new ConflictException('Doctor profile already exists for this user');
    }

    // Check if license number is unique
    const existingLicense = await this.doctorRepository.findOne({
      where: { licenseNumber: createDoctorDto.licenseNumber },
    });
    if (existingLicense) {
      throw new ConflictException('License number already exists');
    }

    // Validate license expiry date is in the future
    const licenseExpiryDate = new Date(createDoctorDto.licenseExpiryDate);
    if (licenseExpiryDate <= new Date()) {
      throw new BadRequestException('License expiry date must be in the future');
    }

    // Validate consultation fee is positive
    if (createDoctorDto.consultationFee <= 0) {
      throw new BadRequestException('Consultation fee must be positive');
    }

    // Validate available days and time slots if provided
    if (createDoctorDto.availableDays) {
      const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      for (const day of createDoctorDto.availableDays) {
        if (!validDays.includes(day.toLowerCase())) {
          throw new BadRequestException(`Invalid day: ${day}. Must be one of ${validDays.join(', ')}`);
        }
      }
    }

    // Validate time slots format
    if (createDoctorDto.availableTimeSlots) {
      this.validateTimeSlots(createDoctorDto.availableTimeSlots);
    }

    // Create doctor
    const doctor = this.doctorRepository.create({
      ...createDoctorDto,
      licenseExpiryDate,
      verificationStatus: VerificationStatus.PENDING,
    });

    const savedDoctor = await this.doctorRepository.save(doctor);

    // Sync to Patient Portal (async, non-blocking)
    this.syncDoctorToPatientPortalAsync(savedDoctor.id);

    return savedDoctor;
  }

  /**
   * Invite a doctor to register via email
   * Creates an invitation record and sends an email with registration link
   */
  async inviteDoctor(
    dto: InviteDoctorDto,
    invitedById: string,
    hospitalId: string,
    hospitalName?: string,
  ): Promise<{
    message: string;
    invitationId: string;
    email: string;
    expiresAt: Date;
  }> {
    // Check if email already has an active doctor in this hospital
    const existingDoctor = await this.doctorRepository
      .createQueryBuilder('doctor')
      .leftJoinAndSelect('doctor.user', 'user')
      .where('user.email = :email', { email: dto.email })
      .andWhere('doctor.hospitalId = :hospitalId', { hospitalId })
      .getOne();

    if (existingDoctor) {
      throw new ConflictException('A doctor with this email already exists in your hospital');
    }

    // Check for existing pending invitation for this email + hospital
    const existingInvitation = await this.invitationRepository.findOne({
      where: {
        email: dto.email,
        hospitalId,
        status: DoctorInvitationStatus.PENDING,
      },
    });

    if (existingInvitation) {
      // Revoke the existing invitation
      existingInvitation.status = DoctorInvitationStatus.REVOKED;
      await this.invitationRepository.save(existingInvitation);
    }

    // Get hospital name - use provided name or try to look up from database
    let resolvedHospitalName = hospitalName;
    if (!resolvedHospitalName) {
      const hospital = await this.hospitalRepository.findOne({
        where: { id: hospitalId },
      });
      resolvedHospitalName = hospital?.name || 'Your Hospital';
    }

    // Create new invitation
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

    const invitation = this.invitationRepository.create({
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      specialization: dto.specialization || null,
      hospitalId,
      inviteToken: randomUUID(),
      status: DoctorInvitationStatus.PENDING,
      invitedBy: invitedById,
      expiresAt,
    });

    await this.invitationRepository.save(invitation);

    // Build registration link to Doctor Portal
    const doctorPortalUrl = this.configService.get('DOCTOR_PORTAL_URL') || 'http://localhost:8002';
    const registrationLink = `${doctorPortalUrl}/register?token=${invitation.inviteToken}&hospital=${hospitalId}`;

    // Send invitation email
    try {
      await this.emailService.sendDoctorInvitationEmail(
        dto.email,
        dto.firstName,
        resolvedHospitalName,
        registrationLink,
      );
      this.logger.log(`Doctor invitation email sent to ${dto.email}`);
    } catch (error) {
      this.logger.error(`Failed to send invitation email to ${dto.email}:`, error);
      // Non-blocking - continue even if email fails
    }

    return {
      message: 'Doctor invitation sent successfully',
      invitationId: invitation.id,
      email: dto.email,
      expiresAt: invitation.expiresAt,
    };
  }

  /**
   * Find all doctors with optional filters
   */
  async findAll(filterDto: DoctorFilterDto): Promise<{ data: Doctor[]; total: number; page: number; limit: number }> {
    const {
      specialization,
      verificationStatus,
      status,
      isAcceptingPatients,
      search,
      hospitalId,
      department,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = filterDto;

    const queryBuilder = this.doctorRepository
      .createQueryBuilder('doctor')
      .leftJoinAndSelect('doctor.user', 'user')
      .leftJoinAndSelect('doctor.hospital', 'hospital')
      .leftJoinAndSelect('doctor.verifiedBy', 'verifiedBy');

    // Apply filters
    if (specialization) {
      queryBuilder.andWhere('doctor.specialization ILIKE :specialization', {
        specialization: `%${specialization}%`,
      });
    }

    if (verificationStatus) {
      queryBuilder.andWhere('doctor.verificationStatus = :verificationStatus', { verificationStatus });
    }

    if (status) {
      queryBuilder.andWhere('doctor.status = :status', { status });
    }

    if (isAcceptingPatients !== undefined) {
      queryBuilder.andWhere('doctor.isAcceptingPatients = :isAcceptingPatients', { isAcceptingPatients });
    }

    if (hospitalId) {
      queryBuilder.andWhere('doctor.hospitalId = :hospitalId', { hospitalId });
    }

    if (department) {
      queryBuilder.andWhere('doctor.department ILIKE :department', { department: `%${department}%` });
    }

    if (search) {
      queryBuilder.andWhere(
        '(user.firstName ILIKE :search OR user.lastName ILIKE :search OR user.email ILIKE :search OR doctor.licenseNumber ILIKE :search OR doctor.specialization ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    // Apply sorting
    const validSortFields = ['createdAt', 'updatedAt', 'specialization', 'consultationFee', 'verificationStatus', 'status'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`doctor.${sortField}`, sortOrder);

    // Apply pagination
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
   * Find one doctor by ID with relations
   */
  async findOne(id: string): Promise<Doctor> {
    const doctor = await this.doctorRepository.findOne({
      where: { id },
      relations: ['user', 'hospital', 'verifiedBy'],
    });

    if (!doctor) {
      throw new NotFoundException(`Doctor with ID ${id} not found`);
    }

    return doctor;
  }

  /**
   * Update doctor profile
   */
  async update(id: string, updateDoctorDto: UpdateDoctorDto): Promise<Doctor> {
    const doctor = await this.findOne(id);

    // If updating license number, check uniqueness
    if (updateDoctorDto.licenseNumber && updateDoctorDto.licenseNumber !== doctor.licenseNumber) {
      const existingLicense = await this.doctorRepository.findOne({
        where: { licenseNumber: updateDoctorDto.licenseNumber },
      });
      if (existingLicense) {
        throw new ConflictException('License number already exists');
      }
    }

    // Validate license expiry date if updating
    if (updateDoctorDto.licenseExpiryDate) {
      const licenseExpiryDate = new Date(updateDoctorDto.licenseExpiryDate);
      if (licenseExpiryDate <= new Date()) {
        throw new BadRequestException('License expiry date must be in the future');
      }
      updateDoctorDto.licenseExpiryDate = licenseExpiryDate.toISOString();
    }

    // Validate consultation fee if updating
    if (updateDoctorDto.consultationFee !== undefined && updateDoctorDto.consultationFee <= 0) {
      throw new BadRequestException('Consultation fee must be positive');
    }

    // Validate available days if updating
    if (updateDoctorDto.availableDays) {
      const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      for (const day of updateDoctorDto.availableDays) {
        if (!validDays.includes(day.toLowerCase())) {
          throw new BadRequestException(`Invalid day: ${day}. Must be one of ${validDays.join(', ')}`);
        }
      }
    }

    // Validate time slots if updating
    if (updateDoctorDto.availableTimeSlots) {
      this.validateTimeSlots(updateDoctorDto.availableTimeSlots);
    }

    // If updating hospital, validate it exists
    if (updateDoctorDto.hospitalId && updateDoctorDto.hospitalId !== doctor.hospitalId) {
      const hospital = await this.hospitalRepository.findOne({
        where: { id: updateDoctorDto.hospitalId },
      });
      if (!hospital) {
        throw new NotFoundException(`Hospital with ID ${updateDoctorDto.hospitalId} not found`);
      }
    }

    // Update doctor
    Object.assign(doctor, updateDoctorDto);
    const updatedDoctor = await this.doctorRepository.save(doctor);

    // Sync to Patient Portal (async, non-blocking)
    this.syncDoctorToPatientPortalAsync(updatedDoctor.id);

    return updatedDoctor;
  }

  /**
   * Soft delete doctor (cascades to user)
   */
  async remove(id: string): Promise<void> {
    const doctor = await this.findOne(id);

    // Check if doctor has active patients
    const activePatients = await this.patientRepository.count({
      where: {
        assignedDoctorId: id,
        status: Not(IsNull()),
      },
    });

    if (activePatients > 0) {
      throw new BadRequestException(
        `Cannot delete doctor with active patients. Please reassign ${activePatients} patient(s) first.`
      );
    }

    await this.doctorRepository.softDelete(id);

    // Soft delete the associated user
    await this.userRepository.softDelete(doctor.userId);
  }

  /**
   * Verify doctor credentials
   * Updates verification status, sets verifiedBy and verifiedAt
   */
  async verifyDoctor(id: string, verifyDto: VerifyDoctorDto, verifiedById: string): Promise<Doctor> {
    const doctor = await this.findOne(id);

    // Validate verifiedBy user exists
    const verifier = await this.userRepository.findOne({
      where: { id: verifiedById },
    });
    if (!verifier) {
      throw new NotFoundException(`Verifier user with ID ${verifiedById} not found`);
    }

    // If rejecting, ensure verification notes are provided
    if (verifyDto.verificationStatus === VerificationStatus.REJECTED && !verifyDto.verificationNotes) {
      throw new BadRequestException('Verification notes are required when rejecting a doctor');
    }

    // Check if license has expired
    if (doctor.licenseExpiryDate && new Date(doctor.licenseExpiryDate) < new Date()) {
      verifyDto.verificationStatus = VerificationStatus.EXPIRED;
      verifyDto.verificationNotes =
        (verifyDto.verificationNotes || '') + ' [Auto-marked as EXPIRED due to expired license]';
    }

    // Update verification details
    doctor.verificationStatus = verifyDto.verificationStatus;
    doctor.verificationNotes = verifyDto.verificationNotes ?? null;
    doctor.verifiedById = verifiedById;
    doctor.verifiedAt = new Date();

    // If verified, ensure doctor is active
    if (verifyDto.verificationStatus === VerificationStatus.VERIFIED) {
      if (doctor.status === DoctorStatus.SUSPENDED) {
        doctor.status = DoctorStatus.ACTIVE;
      }
    }

    // If rejected or expired, set doctor as inactive
    if (
      verifyDto.verificationStatus === VerificationStatus.REJECTED ||
      verifyDto.verificationStatus === VerificationStatus.EXPIRED
    ) {
      doctor.status = DoctorStatus.SUSPENDED;
      doctor.isAcceptingPatients = false;
    }

    const verifiedDoctor = await this.doctorRepository.save(doctor);

    // Sync to Patient Portal (async, non-blocking)
    this.syncDoctorToPatientPortalAsync(verifiedDoctor.id);

    return verifiedDoctor;
  }

  /**
   * Update doctor availability
   */
  async updateAvailability(id: string, updateAvailabilityDto: UpdateAvailabilityDto): Promise<Doctor> {
    const doctor = await this.findOne(id);

    // Validate available days if provided
    if (updateAvailabilityDto.availableDays) {
      const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
      for (const day of updateAvailabilityDto.availableDays) {
        if (!validDays.includes(day.toLowerCase())) {
          throw new BadRequestException(`Invalid day: ${day}. Must be one of ${validDays.join(', ')}`);
        }
      }
    }

    // Validate time slots if provided
    if (updateAvailabilityDto.availableTimeSlots) {
      this.validateTimeSlots(updateAvailabilityDto.availableTimeSlots);
    }

    // Update availability fields
    Object.assign(doctor, updateAvailabilityDto);
    const updatedDoctor = await this.doctorRepository.save(doctor);

    // Sync to Patient Portal (async, non-blocking)
    this.syncDoctorToPatientPortalAsync(updatedDoctor.id);

    return updatedDoctor;
  }

  /**
   * Get patients assigned to a doctor
   */
  async getPatients(
    doctorId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: Patient[]; total: number; page: number; limit: number }> {
    await this.findOne(doctorId); // Verify doctor exists

    const skip = (page - 1) * limit;

    const [data, total] = await this.patientRepository.findAndCount({
      where: { assignedDoctorId: doctorId },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      data,
      total,
      page,
      limit,
    };
  }

  /**
   * Get doctor performance statistics
   */
  async getStatistics(doctorId: string): Promise<any> {
    const doctor = await this.findOne(doctorId);

    // Get total patients assigned
    const totalPatientsAssigned = await this.patientRepository.count({
      where: { assignedDoctorId: doctorId },
    });

    // Get active patients
    const activePatients = await this.patientRepository.count({
      where: {
        assignedDoctorId: doctorId,
        status: PatientStatus.ACTIVE,
      },
    });

    // Get discharged patients
    const dischargedPatients = await this.patientRepository.count({
      where: {
        assignedDoctorId: doctorId,
        status: PatientStatus.DISCHARGED,
      },
    });

    // Calculate patient distribution by stage
    const patientsByStage = await this.patientRepository
      .createQueryBuilder('patient')
      .select('patient.currentStage', 'stage')
      .addSelect('COUNT(*)', 'count')
      .where('patient.assignedDoctorId = :doctorId', { doctorId })
      .groupBy('patient.currentStage')
      .getRawMany();

    return {
      doctorInfo: {
        id: doctor.id,
        name: doctor.user?.fullName,
        specialization: doctor.specialization,
        verificationStatus: doctor.verificationStatus,
        status: doctor.status,
      },
      performance: {
        totalPatientsTreated: doctor.totalPatientsTreated,
        totalSurgeriesPerformed: doctor.totalSurgeriesPerformed,
        successRate: doctor.successRate,
        patientSatisfactionScore: doctor.patientSatisfactionScore,
        averageTreatmentDuration: doctor.averageTreatmentDuration,
        yearsOfExperience: doctor.yearsOfExperience,
      },
      currentPatients: {
        totalAssigned: totalPatientsAssigned,
        active: activePatients,
        discharged: dischargedPatients,
        byStage: patientsByStage,
      },
      availability: {
        isAcceptingPatients: doctor.isAcceptingPatients,
        maxPatientsPerDay: doctor.maxPatientsPerDay,
        consultationFee: doctor.consultationFee,
        currency: doctor.currency,
        consultationDuration: doctor.consultationDuration,
        availableDays: doctor.availableDays,
      },
    };
  }

  /**
   * Search doctors by specialization
   */
  async searchBySpecialization(specialization: string): Promise<Doctor[]> {
    return await this.doctorRepository.find({
      where: {
        specialization: ILike(`%${specialization}%`),
        verificationStatus: VerificationStatus.VERIFIED,
        status: DoctorStatus.ACTIVE,
      },
      relations: ['user', 'hospital'],
      order: { patientSatisfactionScore: 'DESC' },
    });
  }

  /**
   * Get list of unique specializations
   */
  async getSpecializations(): Promise<string[]> {
    const result = await this.doctorRepository
      .createQueryBuilder('doctor')
      .select('DISTINCT doctor.specialization', 'specialization')
      .where('doctor.specialization IS NOT NULL')
      .orderBy('doctor.specialization', 'ASC')
      .getRawMany();

    return result.map((r) => r.specialization);
  }

  /**
   * Validate time slots format and logic
   */
  private validateTimeSlots(timeSlots: any): void {
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;

    for (const day in timeSlots) {
      const slots = timeSlots[day];
      if (!Array.isArray(slots)) {
        throw new BadRequestException(`Time slots for ${day} must be an array`);
      }

      for (const slot of slots) {
        if (!slot.start || !slot.end) {
          throw new BadRequestException(`Each time slot must have 'start' and 'end' properties`);
        }

        if (!timeRegex.test(slot.start) || !timeRegex.test(slot.end)) {
          throw new BadRequestException(`Time must be in HH:mm format (e.g., 09:00, 17:30)`);
        }

        // Validate that end time is after start time
        const [startHour, startMin] = slot.start.split(':').map(Number);
        const [endHour, endMin] = slot.end.split(':').map(Number);
        const startMinutes = startHour * 60 + startMin;
        const endMinutes = endHour * 60 + endMin;

        if (endMinutes <= startMinutes) {
          throw new BadRequestException(`End time must be after start time for ${day} slot: ${slot.start} - ${slot.end}`);
        }
      }
    }
  }

  /**
   * Update doctor performance metrics
   * This would typically be called by other services (appointments, treatments, etc.)
   */
  async updatePerformanceMetrics(
    doctorId: string,
    metrics: {
      incrementPatientsTreated?: boolean;
      incrementSurgeries?: boolean;
      satisfactionScore?: number;
      treatmentDuration?: number;
    }
  ): Promise<Doctor> {
    const doctor = await this.findOne(doctorId);

    if (metrics.incrementPatientsTreated) {
      doctor.totalPatientsTreated += 1;
    }

    if (metrics.incrementSurgeries) {
      doctor.totalSurgeriesPerformed += 1;
    }

    if (metrics.satisfactionScore !== undefined) {
      // Calculate rolling average
      const currentScore = doctor.patientSatisfactionScore || 0;
      const totalPatients = doctor.totalPatientsTreated || 1;
      doctor.patientSatisfactionScore =
        (currentScore * (totalPatients - 1) + metrics.satisfactionScore) / totalPatients;
    }

    if (metrics.treatmentDuration !== undefined) {
      // Calculate rolling average
      const currentDuration = doctor.averageTreatmentDuration || 0;
      const totalPatients = doctor.totalPatientsTreated || 1;
      doctor.averageTreatmentDuration =
        Math.round((currentDuration * (totalPatients - 1) + metrics.treatmentDuration) / totalPatients);
    }

    return await this.doctorRepository.save(doctor);
  }

  /**
   * Helper method to sync doctor to Patient Portal asynchronously
   * Fetches the complete doctor with relations and syncs to Patient Portal
   */
  private async syncDoctorToPatientPortalAsync(doctorId: string): Promise<void> {
    try {
      const doctor = await this.doctorRepository.findOne({
        where: { id: doctorId },
        relations: ['user', 'hospital'],
      });

      if (doctor && doctor.hospital) {
        await this.doctorSyncService.syncDoctorToPatientPortal(doctor, doctor.hospital);
      }
    } catch (error) {
      this.logger.error(`Failed to sync doctor ${doctorId} to Patient Portal:`, error);
      // Non-blocking - don't throw
    }
  }
}
