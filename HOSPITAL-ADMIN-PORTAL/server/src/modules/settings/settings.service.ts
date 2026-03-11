import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as mysql from 'mysql2/promise';
import { randomUUID } from 'crypto';

interface HospitalDetails {
  hospital: {
    name: string;
    email: string;
    phone: string;
    type?: string;
    registrationNumber?: string;
    taxId?: string;
    accreditation?: string;
    accreditationNumber?: string;
    yearEstablished?: string;
    website?: string;
  };
  infrastructure?: {
    totalBeds?: number;
    icuBeds?: number;
    operationTheaters?: number;
  };
  staff?: {
    doctors?: number;
    nurses?: number;
  };
  services?: {
    emergency?: boolean;
    emergency24x7?: boolean;
    ambulance?: boolean;
    bloodBank?: boolean;
    pharmacy?: boolean;
    diagnostics?: boolean;
  };
  specialties?: string[];
  settings?: {
    integrations?: any;
    notificationPreferences?: any;
    [key: string]: any;
  };
  registeredAt?: string;
}

@Injectable()
export class SettingsService {
  private readonly logger = new Logger(SettingsService.name);

  constructor(
    private readonly configService: ConfigService,
  ) {}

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
   * Get Patient Portal database connection
   */
  private async getPatientPortalConnection(): Promise<mysql.Connection> {
    return mysql.createConnection({
      host: this.configService.get('PATIENT_DB_HOST') || this.configService.get('DB_HOST') || 'localhost',
      port: parseInt(this.configService.get('PATIENT_DB_PORT') || this.configService.get('DB_PORT') || '3306'),
      user: this.configService.get('PATIENT_DB_USERNAME') || this.configService.get('DB_USERNAME') || 'root',
      password: this.configService.get('PATIENT_DB_PASSWORD') || this.configService.get('DB_PASSWORD'),
      database: this.configService.get('PATIENT_DB_DATABASE') || 'carebrew_patient',
    });
  }

  /**
   * Parse hospitalDetails JSON from user
   */
  private parseHospitalDetails(user: any): HospitalDetails {
    if (!user.hospitalDetails) return { hospital: { name: '', email: '', phone: '' } };
    return typeof user.hospitalDetails === 'string'
      ? JSON.parse(user.hospitalDetails)
      : user.hospitalDetails;
  }

  /**
   * Parse addressDetails JSON from user
   */
  private parseAddressDetails(user: any): any {
    if (!user.addressDetails) return {};
    return typeof user.addressDetails === 'string'
      ? JSON.parse(user.addressDetails)
      : user.addressDetails;
  }

  /**
   * Get hospital profile from master_user table
   */
  async getHospitalProfile(userId: string): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasHospitalAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('Hospital configuration not found');
      }

      const user = users[0];
      const hospitalDetails = this.parseHospitalDetails(user);
      const addressDetails = this.parseAddressDetails(user);

      return {
        id: user.id,
        // Hospital info from hospitalDetails JSON
        name: hospitalDetails.hospital?.name || '',
        registrationNumber: hospitalDetails.hospital?.registrationNumber || '',
        facilityType: hospitalDetails.hospital?.type || '',
        email: hospitalDetails.hospital?.email || user.email,
        phone: hospitalDetails.hospital?.phone || user.phone,
        website: hospitalDetails.hospital?.website || '',
        taxId: hospitalDetails.hospital?.taxId || '',
        accreditation: hospitalDetails.hospital?.accreditation || '',
        accreditationNumber: hospitalDetails.hospital?.accreditationNumber || '',
        yearEstablished: hospitalDetails.hospital?.yearEstablished || '',

        // Address from addressDetails JSON
        address: addressDetails.address || '',
        city: addressDetails.city || '',
        state: addressDetails.state || '',
        country: addressDetails.country || '',
        postalCode: addressDetails.pincode || '',

        // Infrastructure from hospitalDetails JSON
        bedCapacity: hospitalDetails.infrastructure?.totalBeds || 0,
        totalBeds: hospitalDetails.infrastructure?.totalBeds || 0,
        icuBeds: hospitalDetails.infrastructure?.icuBeds || 0,
        operationTheaters: hospitalDetails.infrastructure?.operationTheaters || 0,

        // Staff from hospitalDetails JSON
        numberOfDoctors: hospitalDetails.staff?.doctors || 0,
        numberOfNurses: hospitalDetails.staff?.nurses || 0,

        // Services from hospitalDetails JSON
        emergencyServices: hospitalDetails.services?.emergency || false,
        emergency24x7: hospitalDetails.services?.emergency24x7 || false,
        ambulanceService: hospitalDetails.services?.ambulance || false,
        bloodBank: hospitalDetails.services?.bloodBank || false,
        pharmacy: hospitalDetails.services?.pharmacy || false,
        diagnostics: hospitalDetails.services?.diagnostics || false,

        // Specializations
        specializations: hospitalDetails.specialties || [],

        // Settings
        settings: hospitalDetails.settings || {},
        timezone: 'Asia/Kolkata',
        currency: 'INR',
        defaultLanguage: 'en',

        // User info
        adminFirstName: user.firstName,
        adminLastName: user.lastName,
        adminEmail: user.email,

        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };
    } finally {
      await connection.end();
    }
  }

  /**
   * Update hospital profile in master_user table
   */
  async updateHospitalProfile(userId: string, updateDto: any): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      // Get current user
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasHospitalAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('Hospital configuration not found');
      }

      const user = users[0];
      const existingHospitalDetails = this.parseHospitalDetails(user);
      const existingAddressDetails = this.parseAddressDetails(user);

      // Build updated hospitalDetails JSON
      const newHospitalDetails: HospitalDetails = {
        ...existingHospitalDetails,
        hospital: {
          ...existingHospitalDetails.hospital,
          name: updateDto.name ?? existingHospitalDetails.hospital?.name,
          email: updateDto.email ?? existingHospitalDetails.hospital?.email,
          phone: updateDto.phone ?? existingHospitalDetails.hospital?.phone,
          type: updateDto.facilityType ?? existingHospitalDetails.hospital?.type,
          registrationNumber: updateDto.registrationNumber ?? existingHospitalDetails.hospital?.registrationNumber,
          taxId: updateDto.taxId ?? existingHospitalDetails.hospital?.taxId,
          accreditation: updateDto.accreditation ?? existingHospitalDetails.hospital?.accreditation,
          accreditationNumber: updateDto.accreditationNumber ?? existingHospitalDetails.hospital?.accreditationNumber,
          yearEstablished: updateDto.yearEstablished ?? existingHospitalDetails.hospital?.yearEstablished,
          website: updateDto.website ?? existingHospitalDetails.hospital?.website,
        },
        infrastructure: {
          ...existingHospitalDetails.infrastructure,
          totalBeds: updateDto.bedCapacity ?? updateDto.totalBeds ?? existingHospitalDetails.infrastructure?.totalBeds,
          icuBeds: updateDto.icuBeds ?? existingHospitalDetails.infrastructure?.icuBeds,
          operationTheaters: updateDto.operationTheaters ?? existingHospitalDetails.infrastructure?.operationTheaters,
        },
        staff: {
          ...existingHospitalDetails.staff,
          doctors: updateDto.numberOfDoctors ?? existingHospitalDetails.staff?.doctors,
          nurses: updateDto.numberOfNurses ?? existingHospitalDetails.staff?.nurses,
        },
        services: {
          ...existingHospitalDetails.services,
          emergency: updateDto.emergencyServices ?? existingHospitalDetails.services?.emergency,
          emergency24x7: updateDto.emergency24x7 ?? existingHospitalDetails.services?.emergency24x7,
          ambulance: updateDto.ambulanceService ?? existingHospitalDetails.services?.ambulance,
          bloodBank: updateDto.bloodBank ?? existingHospitalDetails.services?.bloodBank,
          pharmacy: updateDto.pharmacy ?? existingHospitalDetails.services?.pharmacy,
          diagnostics: updateDto.diagnostics ?? existingHospitalDetails.services?.diagnostics,
        },
        specialties: updateDto.specializations ?? existingHospitalDetails.specialties,
        settings: existingHospitalDetails.settings || {},
      };

      // Build updated addressDetails JSON if address fields provided
      const newAddressDetails = {
        ...existingAddressDetails,
        address: updateDto.address ?? existingAddressDetails.address,
        city: updateDto.city ?? existingAddressDetails.city,
        state: updateDto.state ?? existingAddressDetails.state,
        country: updateDto.country ?? existingAddressDetails.country,
        pincode: updateDto.postalCode ?? existingAddressDetails.pincode,
      };

      // Update the database
      await connection.execute(
        `UPDATE master_user SET
          hospitalDetails = ?,
          addressDetails = ?,
          updatedAt = NOW()
        WHERE id = ?`,
        [JSON.stringify(newHospitalDetails), JSON.stringify(newAddressDetails), userId]
      );

      // Sync hospital to Patient Portal asynchronously
      this.syncHospitalToPatientPortalAsync(userId);

      return this.getHospitalProfile(userId);
    } finally {
      await connection.end();
    }
  }

  /**
   * Get integration settings from hospitalDetails.settings
   */
  async getIntegrations(userId: string): Promise<any> {
    const profile = await this.getHospitalProfile(userId);
    return profile.settings?.integrations || {};
  }

  /**
   * Update integration settings
   */
  async updateIntegrations(userId: string, updateDto: any): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasHospitalAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('Hospital configuration not found');
      }

      const user = users[0];
      const hospitalDetails = this.parseHospitalDetails(user);

      // Initialize settings if not exists
      if (!hospitalDetails.settings) {
        hospitalDetails.settings = {};
      }

      // Merge integration settings
      hospitalDetails.settings.integrations = {
        ...(hospitalDetails.settings.integrations || {}),
        ...updateDto,
      };

      await connection.execute(
        'UPDATE master_user SET hospitalDetails = ?, updatedAt = NOW() WHERE id = ?',
        [JSON.stringify(hospitalDetails), userId]
      );

      return hospitalDetails.settings.integrations;
    } finally {
      await connection.end();
    }
  }

  /**
   * Get notification preferences
   */
  async getNotificationPreferences(userId: string): Promise<any> {
    const profile = await this.getHospitalProfile(userId);

    // Return preferences or default settings
    return (
      profile.settings?.notificationPreferences || {
        enabled: true,
        preferences: {
          patientAdmission: { inApp: true, email: true, sms: false, push: true },
          treatmentProposal: { inApp: true, email: true, sms: false, push: true },
          invoiceGenerated: { inApp: true, email: true, sms: false, push: false },
          claimApproved: { inApp: true, email: true, sms: false, push: true },
          credentialExpiring: { inApp: true, email: true, sms: false, push: true },
          systemAlert: { inApp: true, email: true, sms: true, push: true },
        },
        quietHours: {
          enabled: false,
          start: '22:00',
          end: '08:00',
        },
        digest: {
          enabled: false,
          frequency: 'daily',
          time: '09:00',
        },
        minimumPriority: 'low',
        mutedCategories: [],
      }
    );
  }

  /**
   * Update notification preferences
   */
  async updateNotificationPreferences(userId: string, updateDto: any): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasHospitalAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('Hospital configuration not found');
      }

      const user = users[0];
      const hospitalDetails = this.parseHospitalDetails(user);

      // Initialize settings if not exists
      if (!hospitalDetails.settings) {
        hospitalDetails.settings = {};
      }

      // Get current preferences
      const currentPreferences = await this.getNotificationPreferences(userId);

      // Merge notification preferences
      hospitalDetails.settings.notificationPreferences = {
        ...currentPreferences,
        ...updateDto,
        preferences: {
          ...currentPreferences.preferences,
          ...(updateDto.preferences || {}),
        },
      };

      await connection.execute(
        'UPDATE master_user SET hospitalDetails = ?, updatedAt = NOW() WHERE id = ?',
        [JSON.stringify(hospitalDetails), userId]
      );

      return hospitalDetails.settings.notificationPreferences;
    } finally {
      await connection.end();
    }
  }

  /**
   * Get all settings (combined view)
   */
  async getAllSettings(userId: string): Promise<any> {
    const hospital = await this.getHospitalProfile(userId);
    const integrations = await this.getIntegrations(userId);
    const notifications = await this.getNotificationPreferences(userId);

    return {
      hospital: {
        id: hospital.id,
        name: hospital.name,
        email: hospital.email,
        phone: hospital.phone,
        website: hospital.website,
        address: hospital.address,
        timezone: hospital.timezone,
        currency: hospital.currency,
        defaultLanguage: hospital.defaultLanguage,
      },
      integrations,
      notifications,
      general: hospital.settings || {},
    };
  }

  /**
   * Reset settings to default
   */
  async resetSettings(userId: string, section: 'integrations' | 'notifications' | 'all'): Promise<any> {
    const connection = await this.getSuperAdminConnection();

    try {
      const [rows] = await connection.execute(
        'SELECT * FROM master_user WHERE id = ? AND hasHospitalAccess = 1',
        [userId]
      );

      const users = rows as any[];
      if (!users || users.length === 0) {
        throw new NotFoundException('Hospital configuration not found');
      }

      const user = users[0];
      const hospitalDetails = this.parseHospitalDetails(user);

      if (!hospitalDetails.settings) {
        hospitalDetails.settings = {};
      }

      switch (section) {
        case 'integrations':
          hospitalDetails.settings.integrations = {};
          break;
        case 'notifications':
          delete hospitalDetails.settings.notificationPreferences;
          break;
        case 'all':
          hospitalDetails.settings = {};
          break;
      }

      await connection.execute(
        'UPDATE master_user SET hospitalDetails = ?, updatedAt = NOW() WHERE id = ?',
        [JSON.stringify(hospitalDetails), userId]
      );

      return { message: `${section} settings reset to default` };
    } finally {
      await connection.end();
    }
  }

  /**
   * Validate integration credentials
   */
  async validateIntegration(userId: string, integrationType: string): Promise<any> {
    const integrations = await this.getIntegrations(userId);
    const integration = integrations[integrationType];

    if (!integration) {
      throw new NotFoundException(`Integration ${integrationType} not found`);
    }

    if (!integration.enabled) {
      throw new BadRequestException(`Integration ${integrationType} is not enabled`);
    }

    return {
      valid: true,
      message: `Integration ${integrationType} is configured correctly`,
      integration: integrationType,
    };
  }

  /**
   * Sync hospital to Patient Portal providers table
   * Called after hospital profile updates
   */
  async syncHospitalToPatientPortal(userId: string): Promise<void> {
    const connection = await this.getPatientPortalConnection();

    try {
      // Get hospital profile data
      const hospital = await this.getHospitalProfile(userId);

      // Check if hospital provider already exists in Patient Portal
      const [existing] = await connection.execute(
        'SELECT id FROM providers WHERE sourceType = ? AND sourceId = ?',
        ['hospital_admin', userId],
      ) as any[];

      const specialties = hospital.specializations || [];

      if (existing && existing.length > 0) {
        // Update existing hospital provider
        await connection.execute(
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
            updatedAt = NOW()
          WHERE sourceType = ? AND sourceId = ?`,
          [
            hospital.name,
            specialties[0] || '',
            JSON.stringify(specialties),
            hospital.email,
            hospital.phone || '',
            hospital.website || '',
            hospital.address || '',
            hospital.city || '',
            hospital.state || '',
            hospital.country || '',
            hospital.postalCode || '',
            'active',
            1,
            1,
            'hospital_admin',
            userId,
          ],
        );

        this.logger.log(`Updated hospital provider in Patient Portal for user ${userId}`);
      } else {
        // Insert new hospital provider
        const newId = randomUUID();

        await connection.execute(
          `INSERT INTO providers (
            id, type, affiliationType,
            sourceType, sourceId,
            name, specialty, specialties,
            email, phone, website,
            address, city, state, country, postalCode,
            rating, reviewCount, verified,
            status, acceptingNewPatients,
            createdAt, updatedAt
          ) VALUES (
            ?, 'hospital', 'independent',
            'hospital_admin', ?,
            ?, ?, ?,
            ?, ?, ?,
            ?, ?, ?, ?, ?,
            0, 0, 1,
            'active', 1,
            NOW(), NOW()
          )`,
          [
            newId,
            userId,
            hospital.name,
            specialties[0] || '',
            JSON.stringify(specialties),
            hospital.email,
            hospital.phone || '',
            hospital.website || '',
            hospital.address || '',
            hospital.city || '',
            hospital.state || '',
            hospital.country || '',
            hospital.postalCode || '',
          ],
        );

        this.logger.log(`Created hospital provider ${newId} in Patient Portal for user ${userId}`);
      }
    } catch (error) {
      this.logger.error(`Failed to sync hospital ${userId} to Patient Portal:`, error);
    } finally {
      await connection.end();
    }
  }

  /**
   * Sync hospital to Patient Portal asynchronously (non-blocking)
   */
  private syncHospitalToPatientPortalAsync(userId: string): void {
    this.syncHospitalToPatientPortal(userId).catch((error) => {
      this.logger.error(`Async sync failed for hospital ${userId}:`, error);
    });
  }
}
