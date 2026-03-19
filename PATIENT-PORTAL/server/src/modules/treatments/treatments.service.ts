import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import * as mysql from 'mysql2/promise';
import { randomUUID } from 'crypto';
import { TreatmentPlan, TreatmentStatus } from './entities/treatment-plan.entity';
import { CreateTreatmentRequestDto } from './dto/create-treatment-request.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class TreatmentsService {
  private readonly logger = new Logger(TreatmentsService.name);

  constructor(
    @InjectRepository(TreatmentPlan)
    private readonly treatmentRepository: Repository<TreatmentPlan>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly configService: ConfigService,
  ) {}

  async findAll(patientId: string): Promise<TreatmentPlan[]> {
    return this.treatmentRepository.find({
      where: { patientId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<TreatmentPlan> {
    return this.treatmentRepository.findOne({
      where: { id },
    });
  }

  async createTreatmentRequest(
    userId: string,
    dto: CreateTreatmentRequestDto,
  ): Promise<TreatmentPlan> {
    this.logger.log(`Creating treatment request for user ${userId} to provider ${dto.providerId}`);

    // Get patient details
    const patient = await this.userRepository.findOne({ where: { id: userId } });
    if (!patient) {
      this.logger.error(`Patient not found: ${userId}`);
      throw new NotFoundException('Patient not found');
    }

    // Try to get provider details from master_user, but don't fail if unavailable
    let providerDetails: any = null;
    try {
      providerDetails = await this.getProviderFromMasterUser(dto.providerId);
    } catch (error) {
      this.logger.warn(`Could not fetch provider from master_user: ${error.message}`);
    }

    // Use default provider info if not found
    if (!providerDetails) {
      this.logger.warn(`Provider ${dto.providerId} not found in master_user, using defaults`);
      providerDetails = {
        id: dto.providerId,
        type: 'hospital',
        name: 'Healthcare Provider',
        email: '',
        phone: '',
        hospitalDetails: {},
      };
    }

    // Create treatment plan in Patient Portal
    const treatmentPlan = this.treatmentRepository.create({
      patientId: userId,
      providerId: dto.providerId,
      procedure: dto.procedure || 'General Consultation',
      description: dto.medicalSummary,
      patientNotes: dto.medicalSummary,
      hospitalName: providerDetails.type === 'hospital' ? providerDetails.name : '',
      doctorName: providerDetails.type === 'doctor' ? providerDetails.name : '',
      proposedDate: dto.preferredDate ? new Date(dto.preferredDate) : null,
      attachedRecordIds: dto.attachedRecordIds || [],
      status: TreatmentStatus.PENDING,
      totalCost: 0,
      currency: 'USD',
    });

    const savedTreatment = await this.treatmentRepository.save(treatmentPlan);
    this.logger.log(`Treatment plan saved: ${savedTreatment.id}`);

    // Sync patient inquiry to Hospital Admin Portal (don't fail if sync fails)
    try {
      await this.syncPatientInquiryToHospital(
        patient,
        providerDetails,
        dto,
        savedTreatment.id,
      );
    } catch (error) {
      this.logger.error(`Failed to sync to hospital admin: ${error.message}`);
    }

    this.logger.log(`Treatment request created: ${savedTreatment.id} for provider ${dto.providerId}`);

    return savedTreatment;
  }

  /**
   * Get provider details from master_user table
   */
  private async getProviderFromMasterUser(providerId: string): Promise<any> {
    let connection: mysql.Connection | null = null;

    try {
      connection = await this.getSuperAdminConnection();

      const [rows] = await connection.execute(
        `SELECT * FROM master_user WHERE id = ? AND status = 'active'`,
        [providerId],
      ) as any[];

      if (!rows || rows.length === 0) {
        this.logger.warn(`Provider ${providerId} not found in master_user table`);
        return null;
      }

      const user = rows[0];
      const types = typeof user.types === 'string' ? JSON.parse(user.types) : user.types || [];
      const hospitalDetails = user.hospitalDetails
        ? (typeof user.hospitalDetails === 'string' ? JSON.parse(user.hospitalDetails) : user.hospitalDetails)
        : {};

      const isHospital = types.includes('hospital');
      const isDoctor = types.includes('doctor');

      let name = `${user.firstName || ''} ${user.lastName || ''}`.trim();
      if (isHospital && hospitalDetails.hospital?.name) {
        name = hospitalDetails.hospital.name;
      }

      return {
        id: user.id,
        type: isHospital ? 'hospital' : isDoctor ? 'doctor' : 'other',
        name,
        email: user.email,
        phone: user.phone,
        hospitalDetails,
      };
    } catch (error) {
      this.logger.error(`Error fetching provider from master_user: ${error.message}`);
      throw error;
    } finally {
      if (connection) {
        await connection.end();
      }
    }
  }

  /**
   * Sync patient inquiry to Hospital Admin Portal database
   */
  private async syncPatientInquiryToHospital(
    patient: User,
    provider: any,
    dto: CreateTreatmentRequestDto,
    treatmentPlanId: string,
  ): Promise<void> {
    // Get the hospital's database name based on provider
    // For now, we'll sync to carebrew_hospital_admin database
    const connection = await this.getHospitalAdminConnection();

    try {
      // Generate patient number
      const patientNumber = `PAT-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

      // Check if patient already exists by email
      const [existingPatients] = await connection.execute(
        `SELECT id FROM patients WHERE email = ?`,
        [patient.email],
      ) as any[];

      let patientId: string;

      if (existingPatients && existingPatients.length > 0) {
        // Patient exists, update their inquiry
        patientId = existingPatients[0].id;

        // Update patient to inquiry stage and add notes
        await connection.execute(
          `UPDATE patients SET
            current_stage = 'inquiry',
            patient_notes = CONCAT(IFNULL(patient_notes, ''), '\n\n--- New Inquiry (${new Date().toISOString()}) ---\n', ?),
            last_contact_date = NOW(),
            source = 'online',
            channel = 'website'
          WHERE id = ?`,
          [dto.medicalSummary, patientId],
        );

        this.logger.log(`Updated existing patient inquiry: ${patientId}`);
      } else {
        // Create new patient record
        patientId = randomUUID();

        // Get patient's address
        const defaultAddress = patient.addresses?.find(a => a.isDefault) || patient.addresses?.[0];

        await connection.execute(
          `INSERT INTO patients (
            id, patient_number, first_name, last_name, email, phone,
            date_of_birth, gender, nationality,
            address, current_stage, status, priority,
            source, channel, patient_notes,
            first_contact_date, last_contact_date,
            preferred_language, email_notifications, sms_notifications,
            created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'inquiry', 'active', 'medium', 'online', 'website', ?, NOW(), NOW(), 'en', true, true, NOW(), NOW())`,
          [
            patientId,
            patientNumber,
            patient.firstName,
            patient.lastName,
            patient.email,
            patient.phone || '',
            patient.dateOfBirth || null,
            patient.gender || 'prefer_not_to_say',
            patient.nationality || '',
            defaultAddress ? JSON.stringify({
              street: defaultAddress.street || '',
              city: defaultAddress.city || '',
              state: defaultAddress.state || '',
              country: defaultAddress.country || '',
              postalCode: defaultAddress.zipCode || '',
            }) : null,
            `Inquiry from Patient Portal:\n\nMedical Summary: ${dto.medicalSummary}\n\nPreferred Date: ${dto.preferredDate || 'Earliest Available'}\nPayment Method: ${dto.paymentMethod || 'Not specified'}\nTreatment Plan ID: ${treatmentPlanId}`,
          ],
        );

        this.logger.log(`Created new patient inquiry: ${patientId} with number ${patientNumber}`);
      }

      // Also create an inquiry record in a separate inquiries table if it exists
      // For now, the patient record with currentStage='inquiry' serves as the inquiry

    } catch (error) {
      this.logger.error('Error syncing patient inquiry to hospital:', error);
      this.logger.error('Error details:', JSON.stringify(error, null, 2));
      // Log but don't throw - we still want the treatment request to be created even if sync fails
      // The patient can still be manually added to hospital admin
    } finally {
      await connection.end();
    }
  }

  /**
   * Get Super Admin database connection
   */
  private async getSuperAdminConnection(): Promise<mysql.Connection> {
    return mysql.createConnection({
      host: this.configService.get('DB_HOST') || 'localhost',
      port: parseInt(this.configService.get('DB_PORT') || '3306'),
      user: this.configService.get('DB_USERNAME') || 'root',
      password: this.configService.get('DB_PASSWORD'),
      database: 'carebrew_super_admin',
    });
  }

  /**
   * Get Hospital Admin database connection
   */
  private async getHospitalAdminConnection(): Promise<mysql.Connection> {
    return mysql.createConnection({
      host: this.configService.get('DB_HOST') || 'localhost',
      port: parseInt(this.configService.get('DB_PORT') || '3306'),
      user: this.configService.get('DB_USERNAME') || 'root',
      password: this.configService.get('DB_PASSWORD'),
      database: 'carebrew_hospital_admin',
    });
  }
}
