import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CasesService } from './cases.service';
import { CasesController } from './cases.controller';
import { PatientCase } from './entities/patient-case.entity';
import { Doctor } from '../doctors/entities/doctor-profile.entity';
import { TimelineEvent } from '../timeline/entities/timeline-event.entity';
import { PatientRecord } from '../records/entities/patient-record.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([PatientCase, Doctor, TimelineEvent, PatientRecord]),
  ],
  controllers: [CasesController],
  providers: [CasesService],
  exports: [CasesService],
})
export class CasesModule {}
