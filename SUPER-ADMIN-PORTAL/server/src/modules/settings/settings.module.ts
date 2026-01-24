import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';
import { SystemSetting } from './entities/system-setting.entity';
import { EmailTemplate } from './entities/email-template.entity';
import { AuditModule } from '../audit/audit.module';
import { EmailModule } from '../../common/services/email.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([SystemSetting, EmailTemplate]),
    AuditModule,
    EmailModule,
  ],
  controllers: [SettingsController],
  providers: [SettingsService],
  exports: [SettingsService],
})
export class SettingsModule {}
