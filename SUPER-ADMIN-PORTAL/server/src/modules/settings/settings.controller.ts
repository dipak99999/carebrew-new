import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { AdminRole } from '../../common/types/admin-role.enum';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { CreateEmailTemplateDto } from './dto/create-email-template.dto';
import { UpdateEmailTemplateDto } from './dto/update-email-template.dto';
import { SendTestEmailDto } from './dto/send-test-email.dto';

@ApiTags('Settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  // ============ SYSTEM SETTINGS ============

  @Get('system')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Get all system settings' })
  @ApiResponse({ status: 200, description: 'List of system settings' })
  async findAllSettings(@CurrentAdmin('id') adminId: string) {
    return this.settingsService.findAllSettings(adminId);
  }

  @Get('system/:key')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Get system setting by key' })
  @ApiResponse({ status: 200, description: 'System setting' })
  @ApiResponse({ status: 404, description: 'Setting not found' })
  async findOneSetting(
    @Param('key') key: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.settingsService.findOneSetting(key, adminId);
  }

  @Put('system/:key')
  @Roles(AdminRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update or create system setting (Super Admin only)' })
  @ApiResponse({ status: 200, description: 'Setting updated successfully' })
  async updateSetting(
    @Param('key') key: string,
    @Body() updateDto: UpdateSettingDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.settingsService.updateSetting(key, updateDto, adminId);
  }

  @Delete('system/:key')
  @Roles(AdminRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Delete system setting (Super Admin only)' })
  @ApiResponse({ status: 200, description: 'Setting deleted successfully' })
  async deleteSetting(
    @Param('key') key: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.settingsService.deleteSetting(key, adminId);
  }

  // ============ EMAIL TEMPLATES ============

  @Get('email-templates')
  @ApiOperation({ summary: 'Get all email templates' })
  @ApiResponse({ status: 200, description: 'List of email templates' })
  async findAllTemplates(@CurrentAdmin('id') adminId: string) {
    return this.settingsService.findAllTemplates(adminId);
  }

  @Get('email-templates/category/:category')
  @ApiOperation({ summary: 'Get email templates by category' })
  @ApiResponse({ status: 200, description: 'Email templates by category' })
  async findTemplatesByCategory(
    @Param('category') category: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.settingsService.findTemplatesByCategory(category, adminId);
  }

  @Get('email-templates/code/:code')
  @ApiOperation({ summary: 'Get email template by code' })
  @ApiResponse({ status: 200, description: 'Email template' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async findTemplateByCode(
    @Param('code') code: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.settingsService.findTemplateByCode(code, adminId);
  }

  @Get('email-templates/:id')
  @ApiOperation({ summary: 'Get email template by ID' })
  @ApiResponse({ status: 200, description: 'Email template' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async findOneTemplate(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.settingsService.findOneTemplate(id, adminId);
  }

  @Post('email-templates')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Create email template (Super Admin/Admin only)' })
  @ApiResponse({ status: 201, description: 'Template created successfully' })
  @ApiResponse({ status: 409, description: 'Template already exists' })
  async createTemplate(
    @Body() createDto: CreateEmailTemplateDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.settingsService.createTemplate(createDto, adminId);
  }

  @Put('email-templates/:id')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Update email template (Super Admin/Admin only)' })
  @ApiResponse({ status: 200, description: 'Template updated successfully' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async updateTemplate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateEmailTemplateDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.settingsService.updateTemplate(id, updateDto, adminId);
  }

  @Delete('email-templates/:id')
  @Roles(AdminRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Delete email template (Super Admin only)' })
  @ApiResponse({ status: 200, description: 'Template deleted successfully' })
  async deleteTemplate(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.settingsService.deleteTemplate(id, adminId);
  }

  @Post('email-templates/:id/send-test')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Send test email (Super Admin/Admin only)' })
  @ApiResponse({ status: 200, description: 'Test email sent successfully' })
  async sendTestEmail(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() sendTestDto: SendTestEmailDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.settingsService.sendTestEmail(id, sendTestDto, adminId);
  }

  @Post('email-templates/:id/preview')
  @ApiOperation({ summary: 'Preview email template with variables' })
  @ApiResponse({ status: 200, description: 'Template preview' })
  async previewTemplate(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() variables: Record<string, any>,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.settingsService.previewTemplate(id, variables, adminId);
  }
}
