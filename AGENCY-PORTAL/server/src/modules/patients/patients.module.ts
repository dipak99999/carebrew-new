import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PatientsService } from './patients.service';
import { PatientsController } from './patients.controller';
import { Patient } from './entities/patient.entity';
import { PatientJourneyHistory } from './entities/patient-journey-history.entity';
import { TeamMember } from '../team-members/entities/team-member.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Patient, PatientJourneyHistory, TeamMember]),
  ],
  controllers: [PatientsController],
  providers: [PatientsService],
  exports: [PatientsService],
})
export class PatientsModule {}
