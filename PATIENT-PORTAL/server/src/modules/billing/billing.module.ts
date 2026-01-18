import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { Invoice } from './entities/invoice.entity';
import { InsuranceClaim } from './entities/insurance-claim.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Invoice, InsuranceClaim])],
  controllers: [BillingController],
  providers: [BillingService],
})
export class BillingModule {}
