import {
  Injectable,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Doctor } from './entities/doctor.entity';
import { PatientCase, CaseStatus } from '../cases/entities/patient-case.entity';
import { TreatmentPlan, TreatmentPlanStatus } from '../treatment-plans/entities/treatment-plan.entity';
import { Appointment, AppointmentStatus } from '../appointments/entities/appointment.entity';
import { StorageService } from '../storage/storage.service';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
import { FileCategory } from '../storage/interfaces/uploaded-file.interface';

type SanitizedDoctor = Omit<Doctor, 'password' | 'refreshToken' | 'twoFactorSecret' | 'loginOtp' | 'bankDetails'>;

@Injectable()
export class DoctorsService {
  private readonly logger = new Logger(DoctorsService.name);

  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
    @InjectRepository(PatientCase)
    private readonly caseRepository: Repository<PatientCase>,
    @InjectRepository(TreatmentPlan)
    private readonly treatmentPlanRepository: Repository<TreatmentPlan>,
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
    private readonly storageService: StorageService,
  ) {}

  /**
   * Get current doctor profile with all fields
   */
  async getCurrentDoctor(doctorId: string): Promise<SanitizedDoctor> {
    try {
      const doctor = await this.doctorRepository.findOne({
        where: { id: doctorId },
        relations: ['credentials', 'availability'],
      });

      if (!doctor) {
        throw new NotFoundException('Doctor not found');
      }

      this.logger.log(`Retrieved profile for doctor: ${doctorId}`);
      return this.sanitizeDoctorResponse(doctor);
    } catch (error) {
      this.logger.error(
        `Error retrieving doctor profile: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Get doctor by ID (for public viewing)
   */
  async getDoctorById(doctorId: string): Promise<Partial<Doctor>> {
    try {
      const doctor = await this.doctorRepository.findOne({
        where: { id: doctorId },
        select: [
          'id',
          'firstName',
          'lastName',
          'email',
          'avatar',
          'specialization',
          'subSpecializations',
          'yearsOfExperience',
          'bio',
          'languages',
          'certifications',
          'awards',
          'currentHospital',
          'clinicName',
          'clinicAddress',
          'consultationType',
          'consultationFee',
          'consultationDuration',
          'acceptsNewPatients',
          'acceptsEmergency',
          'acceptsInsurance',
          'insuranceProviders',
          'averageRating',
          'totalReviews',
          'totalCases',
          'completedCases',
          'linkedInUrl',
          'websiteUrl',
          'isOnline',
          'isAvailableForConsultation',
          'createdAt',
        ],
      });

      if (!doctor) {
        throw new NotFoundException('Doctor not found');
      }

      this.logger.log(`Retrieved public profile for doctor: ${doctorId}`);
      return doctor;
    } catch (error) {
      this.logger.error(
        `Error retrieving doctor by ID: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Update doctor profile
   */
  async updateProfile(
    doctorId: string,
    updateDoctorDto: UpdateDoctorDto,
  ): Promise<SanitizedDoctor> {
    try {
      const doctor = await this.doctorRepository.findOne({
        where: { id: doctorId },
      });

      if (!doctor) {
        throw new NotFoundException('Doctor not found');
      }

      // Validate phone uniqueness if phone is being updated
      if (updateDoctorDto.phone && updateDoctorDto.phone !== doctor.phone) {
        const existingDoctor = await this.doctorRepository.findOne({
          where: { phone: updateDoctorDto.phone },
        });

        if (existingDoctor) {
          throw new BadRequestException('Phone number already in use');
        }
      }

      // Update doctor fields
      Object.assign(doctor, updateDoctorDto);

      const updatedDoctor = await this.doctorRepository.save(doctor);

      this.logger.log(`Updated profile for doctor: ${doctorId}`);
      return this.sanitizeDoctorResponse(updatedDoctor);
    } catch (error) {
      this.logger.error(
        `Error updating doctor profile: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Change password
   */
  async changePassword(
    doctorId: string,
    updatePasswordDto: UpdatePasswordDto,
  ): Promise<{ message: string }> {
    try {
      const doctor = await this.doctorRepository.findOne({
        where: { id: doctorId },
        select: ['id', 'password', 'email'],
      });

      if (!doctor) {
        throw new NotFoundException('Doctor not found');
      }

      // Verify old password
      const isPasswordValid = await bcrypt.compare(
        updatePasswordDto.oldPassword,
        doctor.password,
      );

      if (!isPasswordValid) {
        throw new UnauthorizedException('Current password is incorrect');
      }

      // Check if new password is same as old password
      const isSamePassword = await bcrypt.compare(
        updatePasswordDto.newPassword,
        doctor.password,
      );

      if (isSamePassword) {
        throw new BadRequestException(
          'New password must be different from current password',
        );
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(updatePasswordDto.newPassword, 10);

      // Update password
      doctor.password = hashedPassword;

      // Clear refresh token to log out all sessions
      doctor.refreshToken = null;

      await this.doctorRepository.save(doctor);

      this.logger.log(`Password changed successfully for doctor: ${doctorId}`);

      return {
        message:
          'Password changed successfully. Please log in again with your new password.',
      };
    } catch (error) {
      this.logger.error(
        `Error changing password: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Upload profile avatar
   */
  async uploadAvatar(
    doctorId: string,
    file: Express.Multer.File,
  ): Promise<SanitizedDoctor> {
    try {
      const doctor = await this.doctorRepository.findOne({
        where: { id: doctorId },
      });

      if (!doctor) {
        throw new NotFoundException('Doctor not found');
      }

      // Validate file type
      const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!this.storageService.validateFileType(file.mimetype, allowedMimeTypes)) {
        throw new BadRequestException(
          'Invalid file type. Only JPG, PNG, GIF, and WebP are allowed.',
        );
      }

      // Validate file size (max 5MB for avatars)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (!this.storageService.validateFileSize(file.size, maxSize)) {
        throw new BadRequestException('File size exceeds maximum of 5MB');
      }

      // Delete old avatar if exists
      if (doctor.avatar) {
        try {
          const oldFilename = doctor.avatar.split('/').pop();
          if (oldFilename) {
            await this.storageService.deleteFile(oldFilename, FileCategory.AVATAR);
          }
        } catch (err) {
          this.logger.warn(`Failed to delete old avatar: ${err.message}`);
        }
      }

      // Process and save new avatar
      const uploadedFile = await this.storageService.processUploadedFile(file);
      doctor.avatar = uploadedFile.url;

      const updatedDoctor = await this.doctorRepository.save(doctor);

      this.logger.log(`Avatar uploaded successfully for doctor: ${doctorId}`);
      return this.sanitizeDoctorResponse(updatedDoctor);
    } catch (error) {
      this.logger.error(`Error uploading avatar: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get doctor statistics
   */
  async getDoctorStats(doctorId: string): Promise<any> {
    try {
      const doctor = await this.doctorRepository.findOne({
        where: { id: doctorId },
      });

      if (!doctor) {
        throw new NotFoundException('Doctor not found');
      }

      // Get current month date range
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

      // Calculate statistics from database
      const [
        totalCases,
        activeCases,
        completedCases,
        pendingProposals,
        consultationsThisMonth,
      ] = await Promise.all([
        // Total cases
        this.caseRepository.count({
          where: { doctor: { id: doctorId } },
        }),

        // Active cases
        this.caseRepository.count({
          where: {
            doctor: { id: doctorId },
            status: CaseStatus.IN_PROGRESS,
          },
        }),

        // Completed cases
        this.caseRepository.count({
          where: {
            doctor: { id: doctorId },
            status: CaseStatus.COMPLETED,
          },
        }),

        // Pending treatment proposals
        this.treatmentPlanRepository.count({
          where: {
            doctor: { id: doctorId },
            status: TreatmentPlanStatus.DRAFT,
          },
        }),

        // Consultations this month
        this.appointmentRepository.count({
          where: {
            doctor: { id: doctorId },
            scheduledAt: Between(startOfMonth, endOfMonth),
            status: AppointmentStatus.COMPLETED,
          },
        }),
      ]);

      const stats = {
        totalCases,
        activeCases,
        completedCases,
        pendingProposals,
        consultationsThisMonth,
        totalAppointments: doctor.totalAppointments || 0,
        completedAppointments: doctor.completedAppointments || 0,
        averageRating: parseFloat(doctor.averageRating.toString()) || 0,
        totalReviews: doctor.totalReviews || 0,
        responseTimeAvg: parseFloat(doctor.responseTimeAvg.toString()) || 0,
        totalEarnings: parseFloat(doctor.totalEarnings.toString()) || 0,
        successRate: doctor.successRate,
        unreadMessages: doctor.unreadMessages || 0,
        unreadNotifications: doctor.unreadNotifications || 0,
      };

      this.logger.log(`Retrieved statistics for doctor: ${doctorId}`);
      return stats;
    } catch (error) {
      this.logger.error(
        `Error retrieving doctor stats: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Update notification preferences
   */
  async updatePreferences(
    doctorId: string,
    updatePreferencesDto: UpdatePreferencesDto,
  ): Promise<SanitizedDoctor> {
    try {
      const doctor = await this.doctorRepository.findOne({
        where: { id: doctorId },
      });

      if (!doctor) {
        throw new NotFoundException('Doctor not found');
      }

      // Update preferences
      Object.assign(doctor, updatePreferencesDto);

      const updatedDoctor = await this.doctorRepository.save(doctor);

      this.logger.log(`Updated preferences for doctor: ${doctorId}`);
      return this.sanitizeDoctorResponse(updatedDoctor);
    } catch (error) {
      this.logger.error(
        `Error updating preferences: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Sanitize doctor response by excluding sensitive fields
   */
  private sanitizeDoctorResponse(doctor: Doctor): SanitizedDoctor {
    // Use Object.assign to preserve the prototype chain and getters
    const sanitized = Object.assign({}, doctor) as any;
    delete sanitized.password;
    delete sanitized.refreshToken;
    delete sanitized.twoFactorSecret;
    delete sanitized.loginOtp;
    delete sanitized.bankDetails;
    return sanitized as SanitizedDoctor;
  }

  /**
   * Find doctor by email (for auth service)
   */
  async findByEmail(email: string): Promise<Doctor | null> {
    try {
      return await this.doctorRepository.findOne({ where: { email } });
    } catch (error) {
      this.logger.error(
        `Error finding doctor by email: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to find doctor');
    }
  }

  /**
   * Find doctor by ID (for auth service)
   */
  async findById(id: string): Promise<Doctor | null> {
    try {
      return await this.doctorRepository.findOne({ where: { id } });
    } catch (error) {
      this.logger.error(
        `Error finding doctor by ID: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to find doctor');
    }
  }

  /**
   * Update doctor (for auth service)
   */
  async update(id: string, updateData: Partial<Doctor>): Promise<Doctor> {
    try {
      await this.doctorRepository.update(id, updateData);
      return await this.findById(id);
    } catch (error) {
      this.logger.error(`Error updating doctor: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to update doctor');
    }
  }
}
