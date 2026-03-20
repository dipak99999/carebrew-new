import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClinicalNotesService } from './clinical-notes.service';
import { ClinicalNotesController } from './clinical-notes.controller';
import { ClinicalNote } from './entities/clinical-note.entity';
import { PatientCase } from '../cases/entities/patient-case.entity';
import { TimelineEvent } from '../timeline/entities/timeline-event.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ClinicalNote, PatientCase, TimelineEvent]),
  ],
  controllers: [ClinicalNotesController],
  providers: [ClinicalNotesService],
  exports: [ClinicalNotesService],
})
export class ClinicalNotesModule {}
