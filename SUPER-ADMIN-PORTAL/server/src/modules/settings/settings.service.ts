import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemSetting } from './entities/system-setting.entity';
import { EmailTemplate } from './entities/email-template.entity';
import { UpdateSettingDto } from './dto/update-setting.dto';
import { CreateEmailTemplateDto } from './dto/create-email-template.dto';
import { UpdateEmailTemplateDto } from './dto/update-email-template.dto';
import { SendTestEmailDto } from './dto/send-test-email.dto';
import { AuditService } from '../audit/audit.service';
import { EmailService } from '../../common/services/email.service';
import { AuditAction } from '../../common/types/admin-role.enum';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(SystemSetting)
    private readonly systemSettingRepository: Repository<SystemSetting>,
    @InjectRepository(EmailTemplate)
    private readonly emailTemplateRepository: Repository<EmailTemplate>,
    private readonly auditService: AuditService,
    private readonly emailService: EmailService,
  ) {}

  // ============ SYSTEM SETTINGS ============

  // Get all system settings
  async findAllSettings(adminUserId: string) {
    const settings = await this.systemSettingRepository.find({
      order: { key: 'ASC' },
    });

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'system_settings',
    });

    return settings;
  }

  // Get setting by key
  async findOneSetting(key: string, adminUserId: string) {
    const setting = await this.systemSettingRepository.findOne({ where: { key } });

    if (!setting) {
      throw new NotFoundException(`Setting with key '${key}' not found`);
    }

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'system_setting',
      resourceId: setting.id,
      details: { key },
    });

    return setting;
  }

  // Update or create setting
  async updateSetting(key: string, updateDto: UpdateSettingDto, adminUserId: string) {
    let setting = await this.systemSettingRepository.findOne({ where: { key } });

    if (setting) {
      // Update existing
      Object.assign(setting, updateDto);
    } else {
      // Create new
      setting = this.systemSettingRepository.create({
        key,
        ...updateDto,
      });
    }

    const saved = await this.systemSettingRepository.save(setting);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: setting.id === saved.id ? AuditAction.UPDATE : AuditAction.CREATE,
      resource: 'system_setting',
      resourceId: saved.id,
      details: { key, value: updateDto.value },
    });

    return saved;
  }

  // Delete setting
  async deleteSetting(key: string, adminUserId: string) {
    const setting = await this.findOneSetting(key, adminUserId);

    await this.systemSettingRepository.softRemove(setting);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.DELETE,
      resource: 'system_setting',
      resourceId: setting.id,
      details: { key },
    });

    return { message: 'Setting deleted successfully' };
  }

  // ============ EMAIL TEMPLATES ============

  // Get all email templates
  async findAllTemplates(adminUserId: string) {
    const templates = await this.emailTemplateRepository.find({
      order: { category: 'ASC', name: 'ASC' },
    });

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'email_templates',
    });

    return templates;
  }

  // Get templates by category
  async findTemplatesByCategory(category: string, adminUserId: string) {
    const templates = await this.emailTemplateRepository.find({
      where: { category },
      order: { name: 'ASC' },
    });

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'email_templates_by_category',
      details: { category },
    });

    return templates;
  }

  // Get template by ID
  async findOneTemplate(id: string, adminUserId: string) {
    const template = await this.emailTemplateRepository.findOne({ where: { id } });

    if (!template) {
      throw new NotFoundException('Email template not found');
    }

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'email_template',
      resourceId: id,
    });

    return template;
  }

  // Get template by code
  async findTemplateByCode(code: string, adminUserId: string) {
    const template = await this.emailTemplateRepository.findOne({ where: { code } });

    if (!template) {
      throw new NotFoundException(`Email template with code '${code}' not found`);
    }

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'email_template',
      resourceId: template.id,
      details: { code },
    });

    return template;
  }

  // Create email template
  async createTemplate(createDto: CreateEmailTemplateDto, adminUserId: string) {
    // Check if template with same code exists
    const existing = await this.emailTemplateRepository.findOne({
      where: { code: createDto.code },
    });

    if (existing) {
      throw new ConflictException('Email template with this code already exists');
    }

    const template = this.emailTemplateRepository.create(createDto);
    const saved = await this.emailTemplateRepository.save(template);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.CREATE,
      resource: 'email_template',
      resourceId: saved.id,
      details: { code: saved.code, name: saved.name },
    });

    return saved;
  }

  // Update email template
  async updateTemplate(
    id: string,
    updateDto: UpdateEmailTemplateDto,
    adminUserId: string,
  ) {
    const template = await this.findOneTemplate(id, adminUserId);

    // If code is being updated, check for duplicates
    if (updateDto.code && updateDto.code !== template.code) {
      const existing = await this.emailTemplateRepository.findOne({
        where: { code: updateDto.code },
      });

      if (existing && existing.id !== id) {
        throw new ConflictException('Email template with this code already exists');
      }
    }

    Object.assign(template, updateDto);
    const updated = await this.emailTemplateRepository.save(template);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.UPDATE,
      resource: 'email_template',
      resourceId: id,
      details: { updated: updateDto },
    });

    return updated;
  }

  // Delete email template
  async deleteTemplate(id: string, adminUserId: string) {
    const template = await this.findOneTemplate(id, adminUserId);

    await this.emailTemplateRepository.softRemove(template);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.DELETE,
      resource: 'email_template',
      resourceId: id,
      details: { code: template.code, name: template.name },
    });

    return { message: 'Email template deleted successfully' };
  }

  // Send test email
  async sendTestEmail(
    templateId: string,
    sendTestDto: SendTestEmailDto,
    adminUserId: string,
  ) {
    const template = await this.findOneTemplate(templateId, adminUserId);

    if (!template.isActive) {
      throw new ConflictException('Cannot send test email for inactive template');
    }

    // Replace variables in subject and body
    let subject = template.subject;
    let body = template.body;

    if (sendTestDto.variables) {
      Object.keys(sendTestDto.variables).forEach((key) => {
        const value = sendTestDto.variables[key];
        const regex = new RegExp(`{{${key}}}`, 'g');
        subject = subject.replace(regex, value);
        body = body.replace(regex, value);
      });
    }

    // Send email
    await this.emailService.sendEmail({
      to: sendTestDto.toEmail,
      subject: `[TEST] ${subject}`,
      html: body,
    });

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.CREATE,
      resource: 'test_email',
      details: {
        templateId,
        templateCode: template.code,
        to: sendTestDto.toEmail,
      },
    });

    return { message: 'Test email sent successfully' };
  }

  // Preview template (replace variables with sample data)
  async previewTemplate(
    templateId: string,
    variables: Record<string, any>,
    adminUserId: string,
  ) {
    const template = await this.findOneTemplate(templateId, adminUserId);

    let subject = template.subject;
    let body = template.body;

    if (variables) {
      Object.keys(variables).forEach((key) => {
        const value = variables[key];
        const regex = new RegExp(`{{${key}}}`, 'g');
        subject = subject.replace(regex, value);
        body = body.replace(regex, value);
      });
    }

    return {
      subject,
      body,
      originalSubject: template.subject,
      originalBody: template.body,
    };
  }
}
