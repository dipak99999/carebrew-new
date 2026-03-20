import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TreatmentProposal } from './entities/treatment-proposal.entity';
import { Treatment } from './entities/treatment.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import { Hospital } from '../settings/entities/hospital.entity';
import { TreatmentsController } from './treatments.controller';
import { ProposalsService } from './proposals.service';
import { TreatmentsService } from './treatments.service';
import { WorkflowService } from './workflow.service';

/**
 * Treatments Module
 * Manages treatment proposals and active treatments
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      TreatmentProposal,
      Treatment,
      Patient,
      Doctor,
      Hospital,
    ]),
  ],
  controllers: [TreatmentsController],
  providers: [ProposalsService, TreatmentsService, WorkflowService],
  exports: [ProposalsService, TreatmentsService, WorkflowService],
})
export class TreatmentsModule {}
