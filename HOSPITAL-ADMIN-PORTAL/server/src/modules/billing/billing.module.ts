import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BillingController } from './billing.controller';
import { InvoicesService } from './invoices.service';
import { ClaimsService } from './claims.service';
import { PaymentsService } from './payments.service';
import { Invoice } from './entities/invoice.entity';
import { InsuranceClaim } from './entities/insurance-claim.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Treatment } from '../treatments/entities/treatment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Invoice, InsuranceClaim, Patient, Treatment]),
  ],
  controllers: [BillingController],
  providers: [InvoicesService, ClaimsService, PaymentsService],
  exports: [InvoicesService, ClaimsService, PaymentsService],
})
export class BillingModule {}
