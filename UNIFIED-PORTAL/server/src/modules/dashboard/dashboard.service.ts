import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from '../doctors/entities/doctor-profile.entity';
import { PatientCase } from '../cases/entities/patient-case.entity';
import { Appointment } from '../appointments/entities/appointment.entity';
import { TreatmentPlan } from '../treatment-plans/entities/treatment-plan.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
    @InjectRepository(PatientCase)
    private readonly caseRepository: Repository<PatientCase>,
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
    @InjectRepository(TreatmentPlan)
    private readonly planRepository: Repository<TreatmentPlan>,
  ) {}

  async getStats(doctorId: string): Promise<any> {
    const [totalCases, totalAppointments, totalPlans] = await Promise.all([
      this.caseRepository.count({ where: { doctorId } }),
      this.appointmentRepository.count({ where: { doctorId } }),
      this.planRepository.count({ where: { doctorId } }),
    ]);

    return {
      totalCases,
      totalAppointments,
      totalPlans,
      lastUpdated: new Date(),
    };
  }
}
