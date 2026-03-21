import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Doctor, DoctorStatus, VerificationStatus } from './entities/doctor.entity';
import { Hospital } from '../settings/entities/hospital.entity';
import { randomUUID } from 'crypto';

@Injectable()
export class DoctorSyncService {
  private readonly logger = new Logger(DoctorSyncService.name);

  constructor(
    @InjectDataSource('patientPortal')
    private readonly patientPortalDb: DataSource,
  ) {}

  /**
   * Sync a hospital-affiliated doctor to the Patient Portal providers table
   * This creates or updates the provider record in Patient Portal
   */
  async syncDoctorToPatientPortal(
    doctor: Doctor,
    hospital: Hospital,
  ): Promise<void> {
    try {
      // Check if provider already exists by sourceType + sourceId
      const [existing] = await this.patientPortalDb.query(
        'SELECT id FROM providers WHERE sourceType = ? AND sourceId = ?',
        ['hospital_admin', doctor.id],
      );

      const providerName = doctor.user
        ? `Dr. ${doctor.user.firstName} ${doctor.user.lastName}`
        : 'Unknown Doctor';

      const providerEmail = doctor.user?.email || '';
      const providerPhone = doctor.user?.phone || '';

      // Determine status for Patient Portal
      const patientPortalStatus = this.mapDoctorStatus(doctor.status as any);
      const isVerified = doctor.verificationStatus === VerificationStatus.VERIFIED;

      // Build specialties array
      const specialties = [doctor.specialization];
      if (doctor.subSpecialization) {
        specialties.push(doctor.subSpecialization);
      }

      // Get hospital address
      const hospitalAddress = hospital.address || {};

      if (existing) {
        // Update existing provider
        await this.patientPortalDb.query(
          `UPDATE providers SET
            name = ?,
            specialty = ?,
            specialties = ?,
            email = ?,
            phone = ?,
            address = ?,
            city = ?,
            state = ?,
            country = ?,
            postalCode = ?,
            hospitalId = ?,
            hospitalName = ?,
            yearsOfExperience = ?,
            successRate = ?,
            priceRangeMin = ?,
            priceRangeMax = ?,
            currency = ?,
            languagesSpoken = ?,
            avatar = ?,
            status = ?,
            verified = ?,
            acceptingNewPatients = ?,
            education = ?,
            updatedAt = NOW()
          WHERE id = ?`,
          [
            providerName,
            doctor.specialization || '',
            JSON.stringify(specialties),
            providerEmail,
            providerPhone,
            (hospitalAddress as any).street || '',
            (hospitalAddress as any).city || '',
            (hospitalAddress as any).state || '',
            (hospitalAddress as any).country || '',
            (hospitalAddress as any).postalCode || '',
            hospital.id,
            hospital.name,
            doctor.yearsOfExperience || 0,
            doctor.successRate || 0,
            doctor.consultationFee || 0,
            (doctor.consultationFee || 0) * 2,
            doctor.currency || 'USD',
            JSON.stringify(doctor.languagesSpoken || []),
            doctor.profileImage || null,
            patientPortalStatus,
            isVerified ? 1 : 0,
            doctor.isAcceptingPatients ? 1 : 0,
            doctor.medicalDegree || '',
            existing.id,
          ],
        );

        this.logger.log(
          `Updated provider ${existing.id} for doctor ${doctor.id} in Patient Portal`,
        );
      } else {
        // Insert new provider
        const newId = randomUUID();

        await this.patientPortalDb.query(
          `INSERT INTO providers (
            id, type, affiliationType, hospitalId, hospitalName,
            sourceType, sourceId,
            name, description, specialty, specialties,
            email, phone, address, city, state, country, postalCode,
            rating, reviewCount, verified,
            successRate, procedureCount, patientCount,
            priceRangeMin, priceRangeMax, currency,
            languagesSpoken, avatar, acceptingNewPatients,
            yearsOfExperience, education, status,
            createdAt, updatedAt
          ) VALUES (
            ?, 'doctor', 'hospital_affiliated', ?, ?,
            'hospital_admin', ?,
            ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?, ?,
            0, 0, ?,
            ?, 0, ?,
            ?, ?, ?,
            ?, ?, ?,
            ?, ?, ?,
            NOW(), NOW()
          )`,
          [
            newId,
            hospital.id,
            hospital.name,
            doctor.id,
            providerName,
            doctor.bio || '',
            doctor.specialization || '',
            JSON.stringify(specialties),
            providerEmail,
            providerPhone,
            (hospitalAddress as any).street || '',
            (hospitalAddress as any).city || '',
            (hospitalAddress as any).state || '',
            (hospitalAddress as any).country || '',
            (hospitalAddress as any).postalCode || '',
            isVerified ? 1 : 0,
            doctor.successRate || 0,
            doctor.totalPatientsTreated || 0,
            doctor.consultationFee || 0,
            (doctor.consultationFee || 0) * 2,
            doctor.currency || 'USD',
            JSON.stringify(doctor.languagesSpoken || []),
            doctor.profileImage || null,
            doctor.isAcceptingPatients ? 1 : 0,
            doctor.yearsOfExperience || 0,
            doctor.medicalDegree || '',
            patientPortalStatus,
          ],
        );

        this.logger.log(
          `Created provider ${newId} for doctor ${doctor.id} in Patient Portal`,
        );
      }
    } catch (error) {
      this.logger.error(
        `Failed to sync doctor ${doctor.id} to Patient Portal:`,
        error,
      );
      // Don't throw - sync failures shouldn't block the main operation
    }
  }

  /**
   * Sync a hospital to the Patient Portal providers table
   */
  async syncHospitalToPatientPortal(hospital: Hospital): Promise<void> {
    try {
      // Check if hospital provider already exists
      const [existing] = await this.patientPortalDb.query(
        'SELECT id FROM providers WHERE sourceType = ? AND sourceId = ?',
        ['hospital_admin', hospital.id],
      );

      const hospitalAddress = hospital.address || {};

      // Build specialties from hospital specializations
      const specialties = hospital.specializations || [];

      if (existing) {
        // Update existing hospital provider
        await this.patientPortalDb.query(
          `UPDATE providers SET
            name = ?,
            specialty = ?,
            specialties = ?,
            email = ?,
            phone = ?,
            website = ?,
            address = ?,
            city = ?,
            state = ?,
            country = ?,
            postalCode = ?,
            status = ?,
            verified = ?,
            acceptingNewPatients = ?,
            facilities = ?,
            services = ?,
            accreditations = ?,
            updatedAt = NOW()
          WHERE id = ?`,
          [
            hospital.name,
            specialties[0] || '',
            JSON.stringify(specialties),
            hospital.email,
            hospital.phone || '',
            hospital.website || '',
            (hospitalAddress as any).street || '',
            (hospitalAddress as any).city || '',
            (hospitalAddress as any).state || '',
            (hospitalAddress as any).country || '',
            (hospitalAddress as any).postalCode || '',
            'active',
            1,
            1,
            JSON.stringify(hospital.facilities || []),
            JSON.stringify(hospital.departments || []),
            JSON.stringify(
              (hospital.accreditations || []).map((a: any) => a.name),
            ),
            existing.id,
          ],
        );

        this.logger.log(
          `Updated hospital provider ${existing.id} in Patient Portal`,
        );
      } else {
        // Insert new hospital provider
        const newId = randomUUID();

        await this.patientPortalDb.query(
          `INSERT INTO providers (
            id, type, affiliationType,
            sourceType, sourceId,
            name, specialty, specialties,
            email, phone, website,
            address, city, state, country, postalCode,
            rating, reviewCount, verified,
            status, acceptingNewPatients,
            facilities, services, accreditations,
            createdAt, updatedAt
          ) VALUES (
            ?, 'hospital', 'independent',
            'hospital_admin', ?,
            ?, ?, ?,
            ?, ?, ?,
            ?, ?, ?, ?, ?,
            0, 0, 1,
            'active', 1,
            ?, ?, ?,
            NOW(), NOW()
          )`,
          [
            newId,
            hospital.id,
            hospital.name,
            specialties[0] || '',
            JSON.stringify(specialties),
            hospital.email,
            hospital.phone || '',
            hospital.website || '',
            (hospitalAddress as any).street || '',
            (hospitalAddress as any).city || '',
            (hospitalAddress as any).state || '',
            (hospitalAddress as any).country || '',
            (hospitalAddress as any).postalCode || '',
            JSON.stringify(hospital.facilities || []),
            JSON.stringify(hospital.departments || []),
            JSON.stringify(
              (hospital.accreditations || []).map((a: any) => a.name),
            ),
          ],
        );

        this.logger.log(
          `Created hospital provider ${newId} in Patient Portal`,
        );
      }
    } catch (error) {
      this.logger.error(
        `Failed to sync hospital ${hospital.id} to Patient Portal:`,
        error,
      );
    }
  }

  /**
   * Remove a doctor from Patient Portal providers
   */
  async removeDoctorFromPatientPortal(doctorId: string): Promise<void> {
    try {
      await this.patientPortalDb.query(
        'DELETE FROM providers WHERE sourceType = ? AND sourceId = ?',
        ['hospital_admin', doctorId],
      );

      this.logger.log(`Removed doctor ${doctorId} from Patient Portal providers`);
    } catch (error) {
      this.logger.error(
        `Failed to remove doctor ${doctorId} from Patient Portal:`,
        error,
      );
    }
  }

  /**
   * Map doctor status to Patient Portal status
   */
  private mapDoctorStatus(status: DoctorStatus): string {
    switch (status) {
      case DoctorStatus.ACTIVE:
        return 'active';
      case DoctorStatus.INACTIVE:
      case DoctorStatus.ON_LEAVE:
      case DoctorStatus.RETIRED:
        return 'inactive';
      case DoctorStatus.SUSPENDED:
        return 'suspended';
      default:
        return 'pending_verification';
    }
  }
}
