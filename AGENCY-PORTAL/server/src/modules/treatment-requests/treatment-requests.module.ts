import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TreatmentRequestsService } from './treatment-requests.service';
import { TreatmentRequestsController } from './treatment-requests.controller';
import { TreatmentRequest } from './entities/treatment-request.entity';
import { Patient } from '../patients/entities/patient.entity';
import { Hospital } from '../hospitals/entities/hospital.entity';
import { TeamMember } from '../team-members/entities/team-member.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TreatmentRequest,
      Patient,
      Hospital,
      TeamMember,
    ]),
  ],
  controllers: [TreatmentRequestsController],
  providers: [TreatmentRequestsService],
  exports: [TreatmentRequestsService],
})
export class TreatmentRequestsModule {}
