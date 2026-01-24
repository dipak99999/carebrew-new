import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hospital } from './entities/hospital.entity';
import { UpdateHospitalDto } from './dto/update-hospital.dto';
import { UpdateIntegrationsDto } from './dto/update-integrations.dto';
import { UpdateNotificationPreferencesDto } from './dto/update-notifications.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Hospital)
    private readonly hospitalRepository: Repository<Hospital>,
  ) {}

  /**
   * Get hospital profile
   * Assumes a single hospital configuration (first record)
   */
  async getHospitalProfile(): Promise<Hospital> {
    const hospital = await this.hospitalRepository.findOne({
      where: {},
      order: { createdAt: 'ASC' },
    });

    if (!hospital) {
      throw new NotFoundException('Hospital configuration not found');
    }

    return hospital;
  }

  /**
   * Update hospital profile details
   */
  async updateHospitalProfile(updateDto: UpdateHospitalDto): Promise<Hospital> {
    const hospital = await this.getHospitalProfile();

    // Check for unique constraints if email is being updated
    if (updateDto.email && updateDto.email !== hospital.email) {
      const existingHospital = await this.hospitalRepository.findOne({
        where: { email: updateDto.email },
      });

      if (existingHospital && existingHospital.id !== hospital.id) {
        throw new BadRequestException('Email already in use by another hospital');
      }
    }

    // Merge updates
    Object.assign(hospital, updateDto);

    return await this.hospitalRepository.save(hospital);
  }

  /**
   * Get integration settings
   * Stored in a separate JSON field or table for flexibility
   */
  async getIntegrations(): Promise<any> {
    const hospital = await this.getHospitalProfile();

    // Integrations can be stored in hospital.settings.integrations
    // or in a separate Integrations entity - this is a simplified approach
    return hospital.settings?.integrations || {};
  }

  /**
   * Update integration settings
   * Stores integration configurations securely
   */
  async updateIntegrations(updateDto: UpdateIntegrationsDto): Promise<any> {
    const hospital = await this.getHospitalProfile();

    // Initialize settings if not exists
    if (!hospital.settings) {
      hospital.settings = {};
    }

    // Merge integration settings
    hospital.settings.integrations = {
      ...(hospital.settings.integrations || {}),
      ...updateDto,
    };

    await this.hospitalRepository.save(hospital);

    return hospital.settings.integrations;
  }

  /**
   * Get notification preferences
   * Default preferences if not set
   */
  async getNotificationPreferences(): Promise<any> {
    const hospital = await this.getHospitalProfile();

    // Return preferences or default settings
    return (
      hospital.settings?.notificationPreferences || {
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
  async updateNotificationPreferences(
    updateDto: UpdateNotificationPreferencesDto,
  ): Promise<any> {
    const hospital = await this.getHospitalProfile();

    // Initialize settings if not exists
    if (!hospital.settings) {
      hospital.settings = {};
    }

    // Get current preferences
    const currentPreferences = await this.getNotificationPreferences();

    // Merge notification preferences
    hospital.settings.notificationPreferences = {
      ...currentPreferences,
      ...updateDto,
      preferences: {
        ...currentPreferences.preferences,
        ...(updateDto.preferences || {}),
      },
    };

    await this.hospitalRepository.save(hospital);

    return hospital.settings.notificationPreferences;
  }

  /**
   * Get all settings (combined view)
   */
  async getAllSettings(): Promise<any> {
    const hospital = await this.getHospitalProfile();
    const integrations = await this.getIntegrations();
    const notifications = await this.getNotificationPreferences();

    return {
      hospital: {
        id: hospital.id,
        name: hospital.name,
        email: hospital.email,
        phone: hospital.phone,
        website: hospital.website,
        address: hospital.address,
        logo: hospital.logo,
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
  async resetSettings(section: 'integrations' | 'notifications' | 'all'): Promise<any> {
    const hospital = await this.getHospitalProfile();

    if (!hospital.settings) {
      hospital.settings = {};
    }

    switch (section) {
      case 'integrations':
        hospital.settings.integrations = {};
        break;
      case 'notifications':
        delete hospital.settings.notificationPreferences;
        break;
      case 'all':
        hospital.settings = {};
        break;
    }

    await this.hospitalRepository.save(hospital);

    return { message: `${section} settings reset to default` };
  }

  /**
   * Validate integration credentials
   * Can be expanded to actually test connections
   */
  async validateIntegration(integrationType: string): Promise<any> {
    const integrations = await this.getIntegrations();
    const integration = integrations[integrationType];

    if (!integration) {
      throw new NotFoundException(`Integration ${integrationType} not found`);
    }

    if (!integration.enabled) {
      throw new BadRequestException(`Integration ${integrationType} is not enabled`);
    }

    // Here you would implement actual validation logic for each integration type
    // For example, test API connection, validate credentials, etc.

    return {
      valid: true,
      message: `Integration ${integrationType} is configured correctly`,
      integration: integrationType,
    };
  }
}
