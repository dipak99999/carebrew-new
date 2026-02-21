import { Module } from '@nestjs/common';
import { ProvidersController } from './providers.controller';
import { ProvidersService } from './providers.service';
import { AuditModule } from '../audit/audit.module';
import { EmailModule } from '../../common/services/email.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuditModule, EmailModule, AuthModule],
  controllers: [ProvidersController],
  providers: [ProvidersService],
  exports: [ProvidersService],
})
export class ProvidersModule {}
