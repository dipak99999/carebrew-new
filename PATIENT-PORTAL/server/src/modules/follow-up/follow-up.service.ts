import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from './entities/appointment.entity';
import { Medication } from './entities/medication.entity';

@Injectable()
export class FollowUpService {
  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
    @InjectRepository(Medication)
    private readonly medicationRepository: Repository<Medication>,
  ) {}

  async getAppointments(patientId: string): Promise<Appointment[]> {
    return this.appointmentRepository.find({ where: { patientId } });
  }

  async getMedications(patientId: string): Promise<Medication[]> {
    return this.medicationRepository.find({ where: { patientId } });
  }
}
