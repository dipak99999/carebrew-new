import { Module } from '@nestjs/common';
import { PatientsController } from './patients.controller';
import { PatientsService } from './patients.service';
import { AuditModule } from '../audit/audit.module';
import { EmailModule } from '../../common/services/email.module';

@Module({
  imports: [AuditModule, EmailModule],
  controllers: [PatientsController],
  providers: [PatientsService],
  exports: [PatientsService],
})
export class PatientsModule {}
