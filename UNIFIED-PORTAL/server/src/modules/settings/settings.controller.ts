import { Controller, Get, Put, Post, Body, UseGuards, Query, Req } from '@nestjs/common';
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
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Hospital configuration not found' })
  async getHospitalProfile(@Req() req: any) {
    // Use hospitalId from JWT if available, otherwise use user id
    const userId = req.user.hospitalId || req.user.id;
    return await this.settingsService.getHospitalProfile(userId);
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
  async updateHospitalProfile(@Body() updateDto: UpdateHospitalDto, @Req() req: any) {
    const userId = req.user.hospitalId || req.user.id;
    return await this.settingsService.updateHospitalProfile(userId, updateDto);
  }

  @Get('integrations')
  @RequirePermissions('settings.read')
  @ApiOperation({ summary: 'Get integration settings' })
  @ApiResponse({
    status: 200,
    description: 'Integration settings retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getIntegrations(@Req() req: any) {
    const userId = req.user.hospitalId || req.user.id;
    return await this.settingsService.getIntegrations(userId);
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
  async updateIntegrations(@Body() updateDto: UpdateIntegrationsDto, @Req() req: any) {
    const userId = req.user.hospitalId || req.user.id;
    return await this.settingsService.updateIntegrations(userId, updateDto);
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
  })
  @ApiResponse({ status: 400, description: 'Integration not enabled or invalid' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Integration not found' })
  async validateIntegration(@Query('type') integrationType: string, @Req() req: any) {
    const userId = req.user.hospitalId || req.user.id;
    return await this.settingsService.validateIntegration(userId, integrationType);
  }

  @Get('notifications')
  @RequirePermissions('settings.read')
  @ApiOperation({ summary: 'Get notification preferences' })
  @ApiResponse({
    status: 200,
    description: 'Notification preferences retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getNotificationPreferences(@Req() req: any) {
    const userId = req.user.hospitalId || req.user.id;
    return await this.settingsService.getNotificationPreferences(userId);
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
  async updateNotificationPreferences(@Body() updateDto: UpdateNotificationPreferencesDto, @Req() req: any) {
    const userId = req.user.hospitalId || req.user.id;
    return await this.settingsService.updateNotificationPreferences(userId, updateDto);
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
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAllSettings(@Req() req: any) {
    const userId = req.user.hospitalId || req.user.id;
    return await this.settingsService.getAllSettings(userId);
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
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  async resetSettings(
    @Query('section') section: 'integrations' | 'notifications' | 'all' = 'all',
    @Req() req: any,
  ) {
    const userId = req.user.hospitalId || req.user.id;
    return await this.settingsService.resetSettings(userId, section);
  }

  @Post('sync-to-patient-portal')
  @RequirePermissions('settings.manage')
  @ApiOperation({
    summary: 'Sync hospital to Patient Portal',
    description: 'Manually sync hospital data to Patient Portal providers table',
  })
  @ApiResponse({
    status: 200,
    description: 'Hospital synced successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  async syncToPatientPortal(@Req() req: any) {
    const userId = req.user.hospitalId || req.user.id;
    await this.settingsService.syncHospitalToPatientPortal(userId);
    return { message: 'Hospital synced to Patient Portal successfully' };
  }
}
