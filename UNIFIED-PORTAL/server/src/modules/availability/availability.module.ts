import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AvailabilityController } from './availability.controller';
import { AvailabilityService } from './availability.service';
import { DoctorAvailability } from './entities/doctor-availability.entity';
import { Doctor } from '../doctors/entities/doctor-profile.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DoctorAvailability, Doctor])],
  controllers: [AvailabilityController],
  providers: [AvailabilityService],
  exports: [AvailabilityService],
})
export class AvailabilityModule {}
