import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DoctorsController } from './doctors.controller';
import { DoctorsService } from './doctors.service';
import { Doctor } from './entities/doctor.entity';
import { StorageModule } from '../storage/storage.module';
import { PatientCase } from '../cases/entities/patient-case.entity';
import { TreatmentPlan } from '../treatment-plans/entities/treatment-plan.entity';
import { Appointment } from '../appointments/entities/appointment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Doctor, PatientCase, TreatmentPlan, Appointment]),
    StorageModule,
  ],
  controllers: [DoctorsController],
  providers: [DoctorsService],
  exports: [DoctorsService],
})
export class DoctorsModule {}
