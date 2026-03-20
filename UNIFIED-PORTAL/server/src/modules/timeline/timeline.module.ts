import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TimelineService } from './timeline.service';
import { TimelineController } from './timeline.controller';
import { TimelineEvent } from './entities/timeline-event.entity';
import { PatientCase } from '../cases/entities/patient-case.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([TimelineEvent, PatientCase]),
  ],
  controllers: [TimelineController],
  providers: [TimelineService],
  exports: [TimelineService],
})
export class TimelineModule {}
