import { Controller, Get, Put, Body, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { UpdateHospitalDto } from './dto/update-hospital.dto';
import { UpdateIntegrationsDto } from './dto/update-integrations.dto';
import { UpdateNotificationPreferencesDto } from './dto/update-notifications.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';

@ApiTags('Settings')
@ApiBearerAuth()
@Controller('settings')
@UseGuards(JwtAuthGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get('hospital')
  @RequirePermissions('settings.read')
  @ApiOperation({ summary: 'Get hospital profile' })
  @ApiResponse({
    status: 200,
    description: 'Hospital profile retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', format: 'uuid' },
        name: { type: 'string' },
        registrationNumber: { type: 'string' },
        type: { type: 'string' },
        email: { type: 'string' },
        phone: { type: 'string' },
        website: { type: 'string' },
        address: { type: 'object' },
        totalBeds: { type: 'number' },
        icuBeds: { type: 'number' },
        operationTheaters: { type: 'number' },
        departments: { type: 'array', items: { type: 'string' } },
        specializations: { type: 'array', items: { type: 'string' } },
        facilities: { type: 'array', items: { type: 'string' } },
        accreditations: { type: 'array' },
        certifications: { type: 'array' },
        workingHours: { type: 'object' },
        emergencyServices: { type: 'boolean' },
        ambulanceService: { type: 'boolean' },
        logo: { type: 'string' },
        timezone: { type: 'string' },
        currency: { type: 'string' },
        defaultLanguage: { type: 'string' },
        settings: { type: 'object' },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Hospital configuration not found' })
  async getHospitalProfile() {
    return await this.settingsService.getHospitalProfile();
  }

  @Put('hospital')
  @RequirePermissions('settings.manage')
  @ApiOperation({ summary: 'Update hospital profile (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Hospital profile updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Validation failed' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  async updateHospitalProfile(@Body() updateDto: UpdateHospitalDto) {
    return await this.settingsService.updateHospitalProfile(updateDto);
  }

  @Get('integrations')
  @RequirePermissions('settings.read')
  @ApiOperation({ summary: 'Get integration settings' })
  @ApiResponse({
    status: 200,
    description: 'Integration settings retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        email: { type: 'object' },
        sms: { type: 'object' },
        paymentGateway: { type: 'object' },
        ehr: { type: 'object' },
        lab: { type: 'object' },
        insurance: { type: 'object' },
        custom: { type: 'object' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getIntegrations() {
    return await this.settingsService.getIntegrations();
  }

  @Put('integrations')
  @RequirePermissions('settings.manage')
  @ApiOperation({
    summary: 'Update integration settings',
    description: 'Update third-party integration configurations (Admin only)',
  })
  @ApiResponse({
    status: 200,
    description: 'Integration settings updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Validation failed' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  async updateIntegrations(@Body() updateDto: UpdateIntegrationsDto) {
    return await this.settingsService.updateIntegrations(updateDto);
  }

  @Get('integrations/validate')
  @RequirePermissions('settings.manage')
  @ApiOperation({
    summary: 'Validate integration credentials',
    description: 'Test connection and validate credentials for a specific integration',
  })
  @ApiResponse({
    status: 200,
    description: 'Integration validated successfully',
    schema: {
      type: 'object',
      properties: {
        valid: { type: 'boolean' },
        message: { type: 'string' },
        integration: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Integration not enabled or invalid' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Integration not found' })
  async validateIntegration(@Query('type') integrationType: string) {
    return await this.settingsService.validateIntegration(integrationType);
  }

  @Get('notifications')
  @RequirePermissions('settings.read')
  @ApiOperation({ summary: 'Get notification preferences' })
  @ApiResponse({
    status: 200,
    description: 'Notification preferences retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        enabled: { type: 'boolean' },
        preferences: { type: 'object' },
        quietHours: { type: 'object' },
        digest: { type: 'object' },
        minimumPriority: { type: 'string' },
        mutedCategories: { type: 'array', items: { type: 'string' } },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getNotificationPreferences() {
    return await this.settingsService.getNotificationPreferences();
  }

  @Put('notifications')
  @RequirePermissions('settings.manage')
  @ApiOperation({
    summary: 'Update notification preferences',
    description: 'Configure notification channels and preferences',
  })
  @ApiResponse({
    status: 200,
    description: 'Notification preferences updated successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request - Validation failed' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  async updateNotificationPreferences(@Body() updateDto: UpdateNotificationPreferencesDto) {
    return await this.settingsService.updateNotificationPreferences(updateDto);
  }

  @Get('all')
  @RequirePermissions('settings.read')
  @ApiOperation({
    summary: 'Get all settings',
    description: 'Get combined view of all system settings',
  })
  @ApiResponse({
    status: 200,
    description: 'All settings retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        hospital: { type: 'object' },
        integrations: { type: 'object' },
        notifications: { type: 'object' },
        general: { type: 'object' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAllSettings() {
    return await this.settingsService.getAllSettings();
  }

  @Put('reset')
  @RequirePermissions('settings.manage')
  @ApiOperation({
    summary: 'Reset settings to default',
    description: 'Reset specific section or all settings to default values',
  })
  @ApiResponse({
    status: 200,
    description: 'Settings reset successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  async resetSettings(
    @Query('section') section: 'integrations' | 'notifications' | 'all' = 'all',
  ) {
    return await this.settingsService.resetSettings(section);
  }
}
