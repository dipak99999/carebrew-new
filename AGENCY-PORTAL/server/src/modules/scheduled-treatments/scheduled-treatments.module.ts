import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduledTreatmentsService } from './scheduled-treatments.service';
import { ScheduledTreatmentsController } from './scheduled-treatments.controller';
import { ScheduledTreatment } from './entities/scheduled-treatment.entity';
import { Proposal } from '../proposals/entities/proposal.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Hospital } from '../hospitals/entities/hospital.entity';
import { TeamMember } from '../team-members/entities/team-member.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ScheduledTreatment,
      Proposal,
      Patient,
      Hospital,
      TeamMember,
    ]),
  ],
  controllers: [ScheduledTreatmentsController],
  providers: [ScheduledTreatmentsService],
  exports: [ScheduledTreatmentsService],
})
export class ScheduledTreatmentsModule {}
