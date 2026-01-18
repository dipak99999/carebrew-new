import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from './entities/invoice.entity';
import { InsuranceClaim } from './entities/insurance-claim.entity';

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoiceRepository: Repository<Invoice>,
    @InjectRepository(InsuranceClaim)
    private readonly claimRepository: Repository<InsuranceClaim>,
  ) {}

  async getInvoices(patientId: string): Promise<Invoice[]> {
    return this.invoiceRepository.find({ where: { patientId } });
  }

  async getClaims(patientId: string): Promise<InsuranceClaim[]> {
    return this.claimRepository.find({ where: { patientId } });
  }
}
