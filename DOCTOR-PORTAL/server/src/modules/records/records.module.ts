import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RecordsService } from './records.service';
import { RecordsController } from './records.controller';
import { PatientRecord } from './entities/patient-record.entity';
import { PatientCase } from '../cases/entities/patient-case.entity';
import { TimelineEvent } from '../timeline/entities/timeline-event.entity';
import { EmailModule } from '@/common/services/email.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([PatientRecord, PatientCase, TimelineEvent]),
    EmailModule,
  ],
  controllers: [RecordsController],
  providers: [RecordsService],
  exports: [RecordsService],
})
export class RecordsModule {}
