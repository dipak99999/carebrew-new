import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HospitalsService } from './hospitals.service';
import { HospitalsController } from './hospitals.controller';
import { PartnershipsService } from './partnerships.service';
import { PartnershipsController } from './partnerships.controller';
import { Hospital } from './entities/hospital.entity';
import { HospitalSpecialty } from './entities/hospital-specialty.entity';
import { AgencyHospitalPartnership } from './entities/agency-hospital-partnership.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Hospital,
      HospitalSpecialty,
      AgencyHospitalPartnership,
    ]),
  ],
  controllers: [HospitalsController, PartnershipsController],
  providers: [HospitalsService, PartnershipsService],
  exports: [HospitalsService, PartnershipsService],
})
export class HospitalsModule {}
