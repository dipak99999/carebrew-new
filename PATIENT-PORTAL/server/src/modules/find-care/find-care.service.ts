import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Provider, ProviderStatus } from './entities/provider.entity';

@Injectable()
export class FindCareService {
  constructor(
    @InjectRepository(Provider)
    private readonly providerRepository: Repository<Provider>,
  ) {}

  async searchProviders(query: any): Promise<Provider[]> {
    return this.providerRepository.find({
      where: { verified: true, status: ProviderStatus.ACTIVE },
      take: 20,
    });
  }

  async findOne(id: string): Promise<Provider> {
    return this.providerRepository.findOne({ where: { id } });
  }
}
