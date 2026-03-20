import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Doctor } from '../doctors/entities/doctor-profile.entity';
import { PatientCase } from '../cases/entities/patient-case.entity';
import { Appointment } from '../appointments/entities/appointment.entity';
import { TreatmentPlan } from '../treatment-plans/entities/treatment-plan.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Doctor, PatientCase, Appointment, TreatmentPlan])],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
