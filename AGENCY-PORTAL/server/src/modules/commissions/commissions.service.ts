import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CommissionRecord, CommissionStatus, CommissionType } from './entities/commission-record.entity';
import { CalculateCommissionDto } from './dto/calculate-commission.dto';
import { ApproveCommissionDto } from './dto/approve-commission.dto';
import { MarkPaidDto } from './dto/mark-paid.dto';
import { QueryCommissionsDto } from './dto/query-commissions.dto';

@Injectable()
export class CommissionsService {
  constructor(
    @InjectRepository(CommissionRecord)
    private commissionsRepository: Repository<CommissionRecord>,
  ) {}

  calculateCommissionAmount(
    treatmentCost: number,
    commissionRate: number,
    commissionType: CommissionType,
  ): number {
    if (commissionType === CommissionType.PERCENTAGE) {
      return (treatmentCost * commissionRate) / 100;
    } else if (commissionType === CommissionType.FLAT) {
      return commissionRate;
    }
    // For tiered, return the rate as is (would need more complex logic in real implementation)
    return commissionRate;
  }

  async create(
    calculateDto: CalculateCommissionDto,
    agencyId: string,
  ): Promise<CommissionRecord> {
    const commissionType = calculateDto.commissionType || CommissionType.PERCENTAGE;

    const commissionAmount = this.calculateCommissionAmount(
      calculateDto.treatmentCost,
      calculateDto.commissionRate,
      commissionType,
    );

    const commission = this.commissionsRepository.create({
      ...calculateDto,
      agencyId,
      commissionType,
      commissionAmount,
    });

    return await this.commissionsRepository.save(commission);
  }

  async findAll(
    queryDto: QueryCommissionsDto,
    agencyId: string,
  ): Promise<{ data: CommissionRecord[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 20, hospitalId, patientId, status } = queryDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.commissionsRepository
      .createQueryBuilder('commission')
      .leftJoinAndSelect('commission.hospital', 'hospital')
      .leftJoinAndSelect('commission.scheduledTreatment', 'scheduledTreatment')
      .leftJoinAndSelect('commission.patient', 'patient')
      .leftJoinAndSelect('commission.approvedByUser', 'approvedByUser')
      .where('commission.agencyId = :agencyId', { agencyId });

    if (hospitalId) {
      queryBuilder.andWhere('commission.hospitalId = :hospitalId', { hospitalId });
    }

    if (patientId) {
      queryBuilder.andWhere('commission.patientId = :patientId', { patientId });
    }

    if (status) {
      queryBuilder.andWhere('commission.status = :status', { status });
    }

    const [data, total] = await queryBuilder
      .orderBy('commission.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string, agencyId: string): Promise<CommissionRecord> {
    const commission = await this.commissionsRepository.findOne({
      where: { id, agencyId },
      relations: ['hospital', 'scheduledTreatment', 'patient', 'approvedByUser'],
    });

    if (!commission) {
      throw new NotFoundException(`Commission record with ID ${id} not found`);
    }

    return commission;
  }

  async approve(
    id: string,
    approveDto: ApproveCommissionDto,
    agencyId: string,
    approvedBy: string,
  ): Promise<CommissionRecord> {
    const commission = await this.findOne(id, agencyId);

    commission.status = CommissionStatus.APPROVED;
    commission.approvedBy = approvedBy;
    commission.approvedAt = new Date();

    if (approveDto.dueDate) {
      commission.dueDate = approveDto.dueDate;
    }

    if (approveDto.notes) {
      commission.notes = approveDto.notes;
    }

    return await this.commissionsRepository.save(commission);
  }

  async markPaid(
    id: string,
    markPaidDto: MarkPaidDto,
    agencyId: string,
  ): Promise<CommissionRecord> {
    const commission = await this.findOne(id, agencyId);

    commission.status = CommissionStatus.PAID;
    commission.paidAt = new Date();

    if (markPaidDto.paymentReference) {
      commission.paymentReference = markPaidDto.paymentReference;
    }

    if (markPaidDto.notes) {
      commission.notes = markPaidDto.notes;
    }

    return await this.commissionsRepository.save(commission);
  }

  async getPending(agencyId: string): Promise<CommissionRecord[]> {
    return await this.commissionsRepository.find({
      where: { agencyId, status: CommissionStatus.PENDING },
      relations: ['hospital', 'patient'],
      order: { createdAt: 'DESC' },
    });
  }

  async getByHospital(hospitalId: string, agencyId: string): Promise<CommissionRecord[]> {
    return await this.commissionsRepository.find({
      where: { hospitalId, agencyId },
      relations: ['patient', 'scheduledTreatment', 'approvedByUser'],
      order: { createdAt: 'DESC' },
    });
  }

  async getStats(agencyId: string): Promise<any> {
    const [total, pending, due, approved, paid] = await Promise.all([
      this.commissionsRepository.count({ where: { agencyId } }),
      this.commissionsRepository.count({
        where: { agencyId, status: CommissionStatus.PENDING },
      }),
      this.commissionsRepository.count({
        where: { agencyId, status: CommissionStatus.DUE },
      }),
      this.commissionsRepository.count({
        where: { agencyId, status: CommissionStatus.APPROVED },
      }),
      this.commissionsRepository.count({
        where: { agencyId, status: CommissionStatus.PAID },
      }),
    ]);

    // Calculate total amounts
    const result = await this.commissionsRepository
      .createQueryBuilder('commission')
      .select('SUM(commission.commissionAmount)', 'totalCommissions')
      .addSelect(
        'SUM(CASE WHEN commission.status = :paidStatus THEN commission.commissionAmount ELSE 0 END)',
        'totalPaid',
      )
      .addSelect(
        'SUM(CASE WHEN commission.status != :paidStatus THEN commission.commissionAmount ELSE 0 END)',
        'totalOutstanding',
      )
      .where('commission.agencyId = :agencyId', { agencyId })
      .setParameter('paidStatus', CommissionStatus.PAID)
      .getRawOne();

    return {
      total,
      byStatus: {
        pending,
        due,
        approved,
        paid,
      },
      amounts: {
        totalCommissions: parseFloat(result.totalCommissions) || 0,
        totalPaid: parseFloat(result.totalPaid) || 0,
        totalOutstanding: parseFloat(result.totalOutstanding) || 0,
      },
    };
  }

  async getMonthlyTrends(agencyId: string, months: number = 6): Promise<any> {
    const result = await this.commissionsRepository
      .createQueryBuilder('commission')
      .select("DATE_FORMAT(commission.createdAt, '%Y-%m')", 'month')
      .addSelect('COUNT(*)', 'count')
      .addSelect('SUM(commission.commissionAmount)', 'total')
      .where('commission.agencyId = :agencyId', { agencyId })
      .andWhere('commission.createdAt >= DATE_SUB(NOW(), INTERVAL :months MONTH)', { months })
      .groupBy('month')
      .orderBy('month', 'DESC')
      .getRawMany();

    return result.map((row) => ({
      month: row.month,
      count: parseInt(row.count),
      total: parseFloat(row.total) || 0,
    }));
  }
}
