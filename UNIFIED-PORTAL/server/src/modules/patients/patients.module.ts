import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PatientsController } from './patients.controller';
import { PatientsService } from './patients.service';
import { JourneyService } from './journey.service';
import { Patient } from './entities/patient.entity';
import { PatientJourneyStage } from './entities/patient-journey-stage.entity';
import { User } from '../users/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Patient, PatientJourneyStage, User]),
  ],
  controllers: [PatientsController],
  providers: [PatientsService, JourneyService],
  exports: [PatientsService, JourneyService],
})
export class PatientsModule {}
