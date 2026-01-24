import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';
import { QueryAuditLogDto } from './dto/query-audit-log.dto';
import * as crypto from 'crypto';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  async createAuditLog(
    entityType: string,
    entityId: string,
    action: any,
    userId: string,
    changes?: any,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuditLog> {
    const auditLog = this.auditLogRepository.create({
      entityType,
      entityId,
      action,
      userId,
      changes,
      ipAddress,
      userAgent,
      timestamp: new Date(),
    });

    // Calculate blockchain hash
    const hashData = JSON.stringify({
      entityType,
      entityId,
      action,
      userId,
      changes,
      timestamp: auditLog.timestamp,
    });
    auditLog.blockchainHash = crypto
      .createHash('sha256')
      .update(hashData)
      .digest('hex');

    return await this.auditLogRepository.save(auditLog);
  }

  async findAll(filters: QueryAuditLogDto): Promise<{
    data: AuditLog[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { page = 1, limit = 20, entityType, entityId, userId, action, startDate, endDate } = filters;

    const queryBuilder = this.auditLogRepository
      .createQueryBuilder('audit')
      .leftJoinAndSelect('audit.user', 'user');

    if (entityType) {
      queryBuilder.andWhere('audit.entityType = :entityType', { entityType });
    }

    if (entityId) {
      queryBuilder.andWhere('audit.entityId = :entityId', { entityId });
    }

    if (userId) {
      queryBuilder.andWhere('audit.userId = :userId', { userId });
    }

    if (action) {
      queryBuilder.andWhere('audit.action = :action', { action });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('audit.timestamp BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    } else if (startDate) {
      queryBuilder.andWhere('audit.timestamp >= :startDate', { startDate });
    } else if (endDate) {
      queryBuilder.andWhere('audit.timestamp <= :endDate', { endDate });
    }

    queryBuilder.orderBy('audit.timestamp', 'DESC');

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<AuditLog> {
    const auditLog = await this.auditLogRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!auditLog) {
      throw new NotFoundException(`Audit log with ID ${id} not found`);
    }

    return auditLog;
  }

  async findByEntity(entityType: string, entityId: string): Promise<AuditLog[]> {
    return await this.auditLogRepository.find({
      where: { entityType, entityId },
      relations: ['user'],
      order: { timestamp: 'DESC' },
    });
  }

  async findByUser(userId: string): Promise<AuditLog[]> {
    return await this.auditLogRepository.find({
      where: { userId },
      relations: ['user'],
      order: { timestamp: 'DESC' },
    });
  }

  async findByBlockchainTx(txHash: string): Promise<AuditLog> {
    const auditLog = await this.auditLogRepository.findOne({
      where: { transactionHash: txHash },
      relations: ['user'],
    });

    if (!auditLog) {
      throw new NotFoundException(`Audit log with transaction hash ${txHash} not found`);
    }

    return auditLog;
  }

  async anchorToBlockchain(auditId: string): Promise<AuditLog> {
    const auditLog = await this.findOne(auditId);

    // Mock blockchain anchoring - in production, this would call the blockchain service
    const mockTxHash = '0x' + crypto.randomBytes(32).toString('hex');

    auditLog.transactionHash = mockTxHash;
    auditLog.blockchainVerified = true;

    return await this.auditLogRepository.save(auditLog);
  }
}
