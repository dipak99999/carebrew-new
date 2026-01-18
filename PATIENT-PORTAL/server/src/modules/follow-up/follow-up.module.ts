import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FollowUpController } from './follow-up.controller';
import { FollowUpService } from './follow-up.service';
import { Appointment } from './entities/appointment.entity';
import { Medication } from './entities/medication.entity';
import { MedicationLog } from './entities/medication-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Appointment, Medication, MedicationLog])],
  controllers: [FollowUpController],
  providers: [FollowUpService],
})
export class FollowUpModule {}
