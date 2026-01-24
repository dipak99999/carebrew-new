import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';
import { QueryAuditLogsDto } from './dto/query-audit-logs.dto';

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async create(agencyId: string, createAuditLogDto: CreateAuditLogDto): Promise<AuditLog> {
    const auditLog = this.auditLogRepository.create({
      ...createAuditLogDto,
      agencyId,
    });
    return this.auditLogRepository.save(auditLog);
  }

  async findAll(agencyId: string, query: QueryAuditLogsDto) {
    const { page = 1, limit = 50, userId, entityType, entityId, action, startDate, endDate } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.auditLogRepository
      .createQueryBuilder('auditLog')
      .leftJoinAndSelect('auditLog.user', 'user')
      .where('auditLog.agencyId = :agencyId', { agencyId })
      .orderBy('auditLog.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (userId) {
      queryBuilder.andWhere('auditLog.userId = :userId', { userId });
    }

    if (entityType) {
      queryBuilder.andWhere('auditLog.entityType = :entityType', { entityType });
    }

    if (entityId) {
      queryBuilder.andWhere('auditLog.entityId = :entityId', { entityId });
    }

    if (action) {
      queryBuilder.andWhere('auditLog.action = :action', { action });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('auditLog.createdAt BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    } else if (startDate) {
      queryBuilder.andWhere('auditLog.createdAt >= :startDate', { startDate });
    } else if (endDate) {
      queryBuilder.andWhere('auditLog.createdAt <= :endDate', { endDate });
    }

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(agencyId: string, id: string): Promise<AuditLog> {
    const auditLog = await this.auditLogRepository.findOne({
      where: { id, agencyId },
      relations: ['user'],
    });

    if (!auditLog) {
      throw new NotFoundException('Audit log not found');
    }

    return auditLog;
  }

  async findByEntity(agencyId: string, entityType: string, entityId: string) {
    const logs = await this.auditLogRepository.find({
      where: { agencyId, entityType: entityType as any, entityId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });

    return { data: logs, total: logs.length };
  }

  async export(agencyId: string, query: QueryAuditLogsDto, format: 'csv' | 'json' = 'csv') {
    const { data } = await this.findAll(agencyId, { ...query, limit: 10000 });

    if (format === 'json') {
      return data;
    }

    // CSV format
    const headers = [
      'ID',
      'User',
      'Action',
      'Entity Type',
      'Entity ID',
      'IP Address',
      'Created At',
    ];

    const rows = data.map((log) => [
      log.id,
      log.user ? `${log.user.firstName} ${log.user.lastName}` : 'Unknown',
      log.action,
      log.entityType,
      log.entityId,
      log.ipAddress || '',
      log.createdAt.toISOString(),
    ]);

    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');

    return csv;
  }
}
