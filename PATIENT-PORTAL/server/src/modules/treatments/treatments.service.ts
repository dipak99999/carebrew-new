import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TreatmentPlan } from './entities/treatment-plan.entity';

@Injectable()
export class TreatmentsService {
  constructor(
    @InjectRepository(TreatmentPlan)
    private readonly treatmentRepository: Repository<TreatmentPlan>,
  ) {}

  async findAll(patientId: string): Promise<TreatmentPlan[]> {
    return this.treatmentRepository.find({ where: { patientId } });
  }

  async findOne(id: string): Promise<TreatmentPlan> {
    return this.treatmentRepository.findOne({ where: { id } });
  }
}
