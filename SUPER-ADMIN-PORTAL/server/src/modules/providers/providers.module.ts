import { Module } from '@nestjs/common';
import { ProvidersController } from './providers.controller';
import { ProvidersService } from './providers.service';
import { AuditModule } from '../audit/audit.module';
import { EmailModule } from '../../common/services/email.module';

@Module({
  imports: [AuditModule, EmailModule],
  controllers: [ProvidersController],
  providers: [ProvidersService],
  exports: [ProvidersService],
})
export class ProvidersModule {}
