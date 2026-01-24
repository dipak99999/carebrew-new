import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { PatientQueryDto } from './dto/patient-query.dto';
import { UpdatePatientStatusDto } from './dto/update-patient-status.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../../common/types/admin-role.enum';
import { EmailService } from '../../common/services/email.service';

@Injectable()
export class PatientsService {
  constructor(
    @InjectDataSource('patientPortal')
    private readonly patientPortalDb: DataSource,
    private readonly configService: ConfigService,
    private readonly auditService: AuditService,
    private readonly emailService: EmailService,
  ) {}

  // Get all patients with filtering and pagination
  async findAll(query: PatientQueryDto, adminUserId: string) {
    const { page = 1, limit = 25, search, status, country, registrationStartDate, registrationEndDate } = query;
    const skip = (page - 1) * limit;

    let whereConditions: string[] = [];
    let params: any[] = [];
    let paramIndex = 1;

    // Search by name or email
    if (search) {
      whereConditions.push(`(firstName LIKE ? OR lastName LIKE ? OR email LIKE ?)`);
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
      paramIndex += 3;
    }

    // Filter by status
    if (status) {
      whereConditions.push(`status = ?`);
      params.push(status);
      paramIndex++;
    }

    // Filter by country
    if (country) {
      whereConditions.push(`nationality = ?`);
      params.push(country);
      paramIndex++;
    }

    // Filter by registration date
    if (registrationStartDate) {
      whereConditions.push(`createdAt >= ?`);
      params.push(registrationStartDate);
      paramIndex++;
    }

    if (registrationEndDate) {
      whereConditions.push(`createdAt <= ?`);
      params.push(registrationEndDate);
      paramIndex++;
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM users
      ${whereClause}
    `;
    const [countResult] = await this.patientPortalDb.query(countQuery, params);
    const total = countResult.total;

    // Get patients
    const query_str = `
      SELECT
        id,
        firstName,
        lastName,
        email,
        phone,
        dateOfBirth,
        gender,
        nationality,
        status,
        emailVerified,
        phoneVerified,
        avatar,
        createdAt,
        updatedAt,
        lastLoginAt
      FROM users
      ${whereClause}
      ORDER BY createdAt DESC
      LIMIT ? OFFSET ?
    `;

    const patients = await this.patientPortalDb.query(query_str, [...params, limit, skip]);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'patients',
      details: { filters: query, resultsCount: patients.length },
    });

    return {
      data: patients,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get patient by ID with full details
  async findOne(patientId: string, adminUserId: string) {
    const query = `
      SELECT
        id,
        firstName,
        lastName,
        email,
        phone,
        dateOfBirth,
        gender,
        nationality,
        passportNumber,
        bloodType,
        allergies,
        chronicConditions,
        currentMedications,
        pastSurgeries,
        familyMedicalHistory,
        height,
        weight,
        emergencyContactName,
        emergencyContactPhone,
        emergencyContactRelation,
        status,
        emailVerified,
        phoneVerified,
        twoFactorEnabled,
        avatar,
        preferredLanguage,
        timezone,
        emailNotifications,
        smsNotifications,
        pushNotifications,
        createdAt,
        updatedAt,
        lastLoginAt
      FROM users
      WHERE id = ?
    `;

    const [patient] = await this.patientPortalDb.query(query, [patientId]);

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    // Get patient's treatment count
    const [treatmentCount] = await this.patientPortalDb.query(
      'SELECT COUNT(*) as count FROM treatment_plans WHERE patientId = ?',
      [patientId]
    );
    patient.treatmentsCount = treatmentCount.count;

    // Get medical records count
    const [recordsCount] = await this.patientPortalDb.query(
      'SELECT COUNT(*) as count FROM medical_records WHERE patientId = ?',
      [patientId]
    );
    patient.medicalRecordsCount = recordsCount.count;

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'patient',
      resourceId: patientId,
    });

    return patient;
  }

  // Get patient's treatments
  async getPatientTreatments(patientId: string, adminUserId: string) {
    const query = `
      SELECT
        id,
        procedure,
        diagnosis,
        hospitalName,
        doctorName,
        status,
        totalCost,
        currency,
        proposedDate,
        confirmedDate,
        createdAt,
        updatedAt
      FROM treatment_plans
      WHERE patientId = ?
      ORDER BY createdAt DESC
    `;

    const treatments = await this.patientPortalDb.query(query, [patientId]);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'patient_treatments',
      resourceId: patientId,
      details: { treatmentsCount: treatments.length },
    });

    return treatments;
  }

  // Get patient's medical records
  async getPatientRecords(patientId: string, adminUserId: string) {
    const query = `
      SELECT
        id,
        name,
        category,
        provider,
        recordDate,
        fileUrl,
        fileType,
        verificationStatus,
        createdAt
      FROM medical_records
      WHERE patientId = ?
      ORDER BY recordDate DESC, createdAt DESC
    `;

    const records = await this.patientPortalDb.query(query, [patientId]);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'patient_records',
      resourceId: patientId,
      details: { recordsCount: records.length },
    });

    return records;
  }

  // Update patient status
  async updateStatus(
    patientId: string,
    updateStatusDto: UpdatePatientStatusDto,
    adminUserId: string,
  ) {
    // Get current patient
    const [currentPatient] = await this.patientPortalDb.query(
      'SELECT status FROM users WHERE id = ?',
      [patientId]
    );

    if (!currentPatient) {
      throw new NotFoundException('Patient not found');
    }

    // Update status
    await this.patientPortalDb.query(
      'UPDATE users SET status = ?, updatedAt = NOW() WHERE id = ?',
      [updateStatusDto.status, patientId]
    );

    // Log audit with before/after
    await this.auditService.log({
      adminUserId,
      action: AuditAction.STATUS_CHANGE,
      resource: 'patient',
      resourceId: patientId,
      details: {
        previousStatus: currentPatient.status,
        newStatus: updateStatusDto.status,
        reason: updateStatusDto.reason,
      },
    });

    return {
      message: 'Patient status updated successfully',
      previousStatus: currentPatient.status,
      newStatus: updateStatusDto.status,
    };
  }

  // Reset patient password
  async resetPassword(
    patientId: string,
    resetPasswordDto: ResetPasswordDto,
    adminUserId: string,
  ) {
    // Check if patient exists
    const [patient] = await this.patientPortalDb.query(
      'SELECT id, email, firstName, lastName FROM users WHERE id = ?',
      [patientId]
    );

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    // Hash new password
    const rounds = parseInt(this.configService.get('BCRYPT_ROUNDS') || '12');
    const hashedPassword = await bcrypt.hash(resetPasswordDto.newPassword, rounds);

    // Update password
    await this.patientPortalDb.query(
      'UPDATE users SET password = ?, passwordChangedAt = NOW(), updatedAt = NOW() WHERE id = ?',
      [hashedPassword, patientId]
    );

    // Send email notification
    await this.emailService.sendPasswordResetEmail(
      patient.email,
      resetPasswordDto.newPassword,
      patient.firstName
    );

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.PASSWORD_RESET,
      resource: 'patient',
      resourceId: patientId,
      details: { email: patient.email },
    });

    return {
      message: 'Password reset successfully and email sent to patient',
    };
  }

  // Get patient statistics
  async getStatistics(adminUserId: string) {
    // Total patients
    const [totalResult] = await this.patientPortalDb.query(
      'SELECT COUNT(*) as total FROM users'
    );

    // Active patients
    const [activeResult] = await this.patientPortalDb.query(
      "SELECT COUNT(*) as total FROM users WHERE status = 'active'"
    );

    // New registrations (last 30 days)
    const [newResult] = await this.patientPortalDb.query(
      'SELECT COUNT(*) as total FROM users WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 30 DAY)'
    );

    // Patients by country (top 10)
    const byCountry = await this.patientPortalDb.query(`
      SELECT
        nationality as country,
        COUNT(*) as count
      FROM users
      WHERE nationality IS NOT NULL
      GROUP BY nationality
      ORDER BY count DESC
      LIMIT 10
    `);

    // Patients by status
    const byStatus = await this.patientPortalDb.query(`
      SELECT
        status,
        COUNT(*) as count
      FROM users
      GROUP BY status
    `);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'patient_statistics',
    });

    return {
      total: totalResult.total,
      active: activeResult.total,
      newRegistrations: newResult.total,
      byCountry,
      byStatus,
    };
  }

  // Export patients data
  async export(query: PatientQueryDto, adminUserId: string) {
    // Get all patients matching filters (without pagination)
    const { search, status, country, registrationStartDate, registrationEndDate } = query;

    let whereConditions: string[] = [];
    let params: any[] = [];

    if (search) {
      whereConditions.push(`(firstName LIKE ? OR lastName LIKE ? OR email LIKE ?)`);
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (status) {
      whereConditions.push(`status = ?`);
      params.push(status);
    }

    if (country) {
      whereConditions.push(`nationality = ?`);
      params.push(country);
    }

    if (registrationStartDate) {
      whereConditions.push(`createdAt >= ?`);
      params.push(registrationStartDate);
    }

    if (registrationEndDate) {
      whereConditions.push(`createdAt <= ?`);
      params.push(registrationEndDate);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const query_str = `
      SELECT
        id,
        firstName,
        lastName,
        email,
        phone,
        dateOfBirth,
        gender,
        nationality,
        status,
        emailVerified,
        phoneVerified,
        createdAt,
        lastLoginAt
      FROM users
      ${whereClause}
      ORDER BY createdAt DESC
    `;

    const patients = await this.patientPortalDb.query(query_str, params);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.EXPORT,
      resource: 'patients',
      details: { exportCount: patients.length, filters: query },
    });

    return patients;
  }
}
