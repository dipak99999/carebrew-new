import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { DoctorsController } from './doctors.controller';
import { DoctorsService } from './doctors.service';
import { DoctorSyncService } from './doctor-sync.service';
import { Doctor } from './entities/doctor.entity';
import { DoctorInvitation } from './entities/doctor-invitation.entity';
import { User } from '../users/entities/user.entity';
import { Hospital } from '../settings/entities/hospital.entity';
import { Patient } from '../patients/entities/patient.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Doctor, DoctorInvitation, User, Hospital, Patient]),
    ConfigModule,
  ],
  controllers: [DoctorsController],
  providers: [DoctorsService, DoctorSyncService],
  exports: [DoctorsService, DoctorSyncService],
})
export class DoctorsModule {}
