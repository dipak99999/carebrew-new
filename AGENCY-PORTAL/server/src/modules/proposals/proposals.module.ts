import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProposalsService } from './proposals.service';
import { ProposalsController } from './proposals.controller';
import { Proposal } from './entities/proposal.entity';
import { TreatmentRequest } from '../treatment-requests/entities/treatment-request.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Hospital } from '../hospitals/entities/hospital.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Proposal,
      TreatmentRequest,
      Patient,
      Hospital,
    ]),
  ],
  controllers: [ProposalsController],
  providers: [ProposalsService],
  exports: [ProposalsService],
})
export class ProposalsModule {}
