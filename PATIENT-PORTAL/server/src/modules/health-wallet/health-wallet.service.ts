import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MedicalRecord } from './entities/medical-record.entity';
import { RecordShare } from './entities/record-share.entity';
import { ConsentLog } from './entities/consent-log.entity';

@Injectable()
export class HealthWalletService {
  constructor(
    @InjectRepository(MedicalRecord)
    private readonly recordRepository: Repository<MedicalRecord>,
    @InjectRepository(RecordShare)
    private readonly shareRepository: Repository<RecordShare>,
    @InjectRepository(ConsentLog)
    private readonly consentLogRepository: Repository<ConsentLog>,
  ) {}

  async findAllRecords(patientId: string): Promise<MedicalRecord[]> {
    return this.recordRepository.find({
      where: { patientId },
      order: { recordDate: 'DESC' },
    });
  }

  async findOneRecord(id: string, patientId: string): Promise<MedicalRecord> {
    const record = await this.recordRepository.findOne({
      where: { id, patientId },
    });
    if (!record) {
      throw new NotFoundException('Record not found');
    }
    return record;
  }

  async uploadRecord(patientId: string, data: any): Promise<MedicalRecord> {
    const record = this.recordRepository.create({
      ...data,
      patientId,
    });
    return await this.recordRepository.save(record) as unknown as MedicalRecord;
  }

  async deleteRecord(id: string, patientId: string): Promise<void> {
    const result = await this.recordRepository.delete({ id, patientId });
    if (result.affected === 0) {
      throw new NotFoundException('Record not found');
    }
  }

  async shareRecord(data: any): Promise<RecordShare> {
    const share = this.shareRepository.create(data);
    return await this.shareRepository.save(share) as unknown as RecordShare;
  }

  async getConsentLogs(userId: string): Promise<ConsentLog[]> {
    return this.consentLogRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }
}
