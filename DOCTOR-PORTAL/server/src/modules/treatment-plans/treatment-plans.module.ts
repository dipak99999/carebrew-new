import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TreatmentPlansService } from './treatment-plans.service';
import { TreatmentPlansController } from './treatment-plans.controller';
import { TreatmentPlan } from './entities/treatment-plan.entity';
import { PatientCase } from '../cases/entities/patient-case.entity';
import { TimelineEvent } from '../timeline/entities/timeline-event.entity';
import { EmailModule } from '@/common/services/email.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TreatmentPlan, PatientCase, TimelineEvent]),
    EmailModule,
  ],
  controllers: [TreatmentPlansController],
  providers: [TreatmentPlansService],
  exports: [TreatmentPlansService],
})
export class TreatmentPlansModule {}
