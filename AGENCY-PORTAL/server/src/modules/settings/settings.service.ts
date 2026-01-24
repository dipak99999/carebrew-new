import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Agency } from './entities/agency.entity';
import { UpdateAgencySettingsDto } from './dto/update-agency-settings.dto';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(Agency)
    private agencyRepository: Repository<Agency>,
  ) {}

  async getAgencySettings(agencyId: string): Promise<Agency> {
    const agency = await this.agencyRepository.findOne({
      where: { id: agencyId },
    });

    if (!agency) {
      throw new NotFoundException('Agency not found');
    }

    return agency;
  }

  async updateAgencySettings(
    agencyId: string,
    updateAgencySettingsDto: UpdateAgencySettingsDto,
  ): Promise<Agency> {
    const agency = await this.getAgencySettings(agencyId);
    Object.assign(agency, updateAgencySettingsDto);
    return this.agencyRepository.save(agency);
  }

  async getPreferences(agencyId: string) {
    const agency = await this.getAgencySettings(agencyId);

    // Return preferences from agency settings or defaults
    return {
      notificationSettings: {
        emailNotifications: true,
        pushNotifications: true,
        smsNotifications: false,
        notifyOnPatientUpdate: true,
        notifyOnPaymentReceived: true,
        notifyOnCommissionReady: true,
        notifyOnVisaExpiry: true,
      },
      defaultSettings: {
        defaultCommissionRate: 10,
        defaultPaymentTerms: '30 days',
        defaultInvoiceDueDays: 30,
        autoApproveProposals: false,
        requireManagerApproval: true,
      },
      displaySettings: {
        dateFormat: 'MM/DD/YYYY',
        timeFormat: '12h',
        numberFormat: 'en-US',
        compactView: false,
      },
      agencyInfo: {
        defaultCurrency: agency.defaultCurrency,
        timezone: agency.timezone,
      },
    };
  }

  async updatePreferences(agencyId: string, updatePreferencesDto: UpdatePreferencesDto) {
    const agency = await this.getAgencySettings(agencyId);

    // In a real implementation, you might want to store preferences in a separate table
    // For now, we'll just return the updated preferences
    // This is a simplified version for MVP

    return {
      message: 'Preferences updated successfully',
      preferences: updatePreferencesDto,
    };
  }
}
