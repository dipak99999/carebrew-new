import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import { Patient } from '../patients/entities/patient.entity';
import { TreatmentRequest } from '../treatment-requests/entities/treatment-request.entity';
import { Proposal } from '../proposals/entities/proposal.entity';
import { ScheduledTreatment } from '../scheduled-treatments/entities/scheduled-treatment.entity';
import { Invoice } from '../invoices/entities/invoice.entity';
import { Payment } from '../payments/entities/payment.entity';
import { CommissionRecord } from '../commissions/entities/commission-record.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Patient,
      TreatmentRequest,
      Proposal,
      ScheduledTreatment,
      Invoice,
      Payment,
      CommissionRecord,
    ]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
