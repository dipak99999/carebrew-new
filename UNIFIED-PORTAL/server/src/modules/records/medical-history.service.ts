import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { MedicalHistory, RecordType } from './entities/medical-history.entity';
import { Patient } from '../patients/entities/patient.entity';
import { CreateMedicalHistoryDto } from './dto/create-medical-history.dto';
import { UpdateMedicalHistoryDto } from './dto/update-medical-history.dto';

@Injectable()
export class MedicalHistoryService {
  constructor(
    @InjectRepository(MedicalHistory)
    private readonly medicalHistoryRepository: Repository<MedicalHistory>,
    @InjectRepository(Patient)
    private readonly patientRepository: Repository<Patient>,
  ) {}

  /**
   * Create a new medical history record
   */
  async create(
    createDto: CreateMedicalHistoryDto,
    recordedById: string,
  ): Promise<MedicalHistory> {
    // Verify patient exists
    const patient = await this.patientRepository.findOne({
      where: { id: createDto.patientId },
    });

    if (!patient) {
      throw new NotFoundException(
        `Patient with ID '${createDto.patientId}' not found`,
      );
    }

    const medicalHistory = this.medicalHistoryRepository.create({
      ...createDto,
      recordedDate: new Date(createDto.recordedDate),
      onsetDate: createDto.onsetDate ? new Date(createDto.onsetDate) : null,
      recordedById,
    } as any);

    return await this.medicalHistoryRepository.save(medicalHistory) as any;
  }

  /**
   * Get all medical history records with pagination
   */
  async findAll(page: number = 1, limit: number = 10): Promise<{
    data: MedicalHistory[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const [data, total] = await this.medicalHistoryRepository.findAndCount({
      skip,
      take: limit,
      order: { recordedDate: 'DESC', createdAt: 'DESC' },
      relations: ['patient', 'doctor', 'treatment', 'recordedBy'],
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get a medical history record by ID
   */
  async findOne(id: string): Promise<MedicalHistory> {
    const medicalHistory = await this.medicalHistoryRepository.findOne({
      where: { id },
      relations: ['patient', 'doctor', 'treatment', 'recordedBy'],
    });

    if (!medicalHistory) {
      throw new NotFoundException(
        `Medical history record with ID '${id}' not found`,
      );
    }

    return medicalHistory;
  }

  /**
   * Get patient's medical history
   */
  async getPatientHistory(
    patientId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{
    data: MedicalHistory[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    // Verify patient exists
    const patient = await this.patientRepository.findOne({
      where: { id: patientId },
    });

    if (!patient) {
      throw new NotFoundException(`Patient with ID '${patientId}' not found`);
    }

    const skip = (page - 1) * limit;

    const [data, total] = await this.medicalHistoryRepository.findAndCount({
      where: { patientId },
      skip,
      take: limit,
      order: { recordedDate: 'DESC', createdAt: 'DESC' },
      relations: ['doctor', 'treatment', 'recordedBy'],
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Filter medical history by type
   */
  async filterByType(
    patientId: string,
    recordType: RecordType,
    page: number = 1,
    limit: number = 20,
  ): Promise<{
    data: MedicalHistory[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const whereCondition: FindOptionsWhere<MedicalHistory> = { patientId, recordType };

    const [data, total] = await this.medicalHistoryRepository.findAndCount({
      where: whereCondition,
      skip,
      take: limit,
      order: { recordedDate: 'DESC', createdAt: 'DESC' },
      relations: ['doctor', 'treatment', 'recordedBy'],
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Update a medical history record
   */
  async update(
    id: string,
    updateDto: UpdateMedicalHistoryDto,
  ): Promise<MedicalHistory> {
    const medicalHistory = await this.findOne(id);

    // If patientId is being updated, verify new patient exists
    if (updateDto.patientId && updateDto.patientId !== medicalHistory.patientId) {
      const patient = await this.patientRepository.findOne({
        where: { id: updateDto.patientId },
      });

      if (!patient) {
        throw new NotFoundException(
          `Patient with ID '${updateDto.patientId}' not found`,
        );
      }
    }

    Object.assign(medicalHistory, {
      ...updateDto,
      recordedDate: updateDto.recordedDate
        ? new Date(updateDto.recordedDate)
        : medicalHistory.recordedDate,
      onsetDate: updateDto.onsetDate
        ? new Date(updateDto.onsetDate)
        : medicalHistory.onsetDate,
    });

    return await this.medicalHistoryRepository.save(medicalHistory);
  }

  /**
   * Delete a medical history record (soft delete)
   */
  async remove(id: string): Promise<void> {
    const medicalHistory = await this.findOne(id);
    await this.medicalHistoryRepository.softRemove(medicalHistory);
  }

  /**
   * Get statistics for a patient's medical history
   */
  async getPatientStatistics(patientId: string): Promise<{
    totalRecords: number;
    recordsByType: Record<RecordType, number>;
    activeChronic: number;
    recentRecords: number;
  }> {
    const records = await this.medicalHistoryRepository.find({
      where: { patientId },
    });

    const recordsByType = {} as Record<RecordType, number>;
    Object.values(RecordType).forEach((type) => {
      recordsByType[type] = records.filter((r) => r.recordType === type).length;
    });

    const activeChronic = records.filter((r) => r.isChronic).length;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentRecords = records.filter(
      (r) => new Date(r.recordedDate) >= thirtyDaysAgo,
    ).length;

    return {
      totalRecords: records.length,
      recordsByType,
      activeChronic,
      recentRecords,
    };
  }
}
