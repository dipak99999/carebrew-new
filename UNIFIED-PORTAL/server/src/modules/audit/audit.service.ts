import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { AuditLog, AuditAction, AuditStatus, EntityType } from './entities/audit-log.entity';
import { Parser } from 'json2csv';

export interface AuditLogFilters {
  userId?: string;
  entityType?: EntityType;
  action?: AuditAction;
  status?: AuditStatus;
  isHipaaRelevant?: boolean;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}

export interface CreateAuditLogDto {
  userId?: string;
  userEmail?: string;
  userRole?: string;
  action: AuditAction;
  entityType: EntityType;
  entityId?: string;
  httpMethod?: string;
  endpoint?: string;
  ipAddress?: string;
  userAgent?: string;
  oldValues?: any;
  newValues?: any;
  changes?: Array<{
    field: string;
    oldValue: any;
    newValue: any;
  }>;
  description?: string;
  metadata?: any;
  status?: AuditStatus;
  errorMessage?: string;
  isHipaaRelevant?: boolean;
  dataAccessReason?: string;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  /**
   * Create an audit log entry
   * Called by the audit log interceptor or manually for specific events
   */
  async log(data: CreateAuditLogDto): Promise<AuditLog> {
    const auditLog = this.auditLogRepository.create(data as any);
    return await this.auditLogRepository.save(auditLog) as any;
  }

  /**
   * Find audit logs with filters
   * Supports pagination and filtering by userId, entityType, action, and date range
   */
  async findAll(filters: AuditLogFilters = {}) {
    const {
      userId,
      entityType,
      action,
      status,
      isHipaaRelevant,
      startDate,
      endDate,
      page = 1,
      limit = 50,
    } = filters;

    const query = this.auditLogRepository.createQueryBuilder('audit');

    // Apply filters
    if (userId) {
      query.andWhere('audit.userId = :userId', { userId });
    }

    if (entityType) {
      query.andWhere('audit.entityType = :entityType', { entityType });
    }

    if (action) {
      query.andWhere('audit.action = :action', { action });
    }

    if (status) {
      query.andWhere('audit.status = :status', { status });
    }

    if (isHipaaRelevant !== undefined) {
      query.andWhere('audit.isHipaaRelevant = :isHipaaRelevant', { isHipaaRelevant });
    }

    if (startDate && endDate) {
      query.andWhere('audit.createdAt BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    } else if (startDate) {
      query.andWhere('audit.createdAt >= :startDate', { startDate });
    } else if (endDate) {
      query.andWhere('audit.createdAt <= :endDate', { endDate });
    }

    // Pagination
    query
      .orderBy('audit.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await query.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Export audit trail to CSV
   * Used for compliance reporting and audits
   */
  async exportAuditTrail(filters: AuditLogFilters = {}): Promise<string> {
    // Fetch all matching logs (without pagination for export)
    const { userId, entityType, action, status, isHipaaRelevant, startDate, endDate } = filters;

    const query = this.auditLogRepository.createQueryBuilder('audit');

    if (userId) {
      query.andWhere('audit.userId = :userId', { userId });
    }

    if (entityType) {
      query.andWhere('audit.entityType = :entityType', { entityType });
    }

    if (action) {
      query.andWhere('audit.action = :action', { action });
    }

    if (status) {
      query.andWhere('audit.status = :status', { status });
    }

    if (isHipaaRelevant !== undefined) {
      query.andWhere('audit.isHipaaRelevant = :isHipaaRelevant', { isHipaaRelevant });
    }

    if (startDate && endDate) {
      query.andWhere('audit.createdAt BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    } else if (startDate) {
      query.andWhere('audit.createdAt >= :startDate', { startDate });
    } else if (endDate) {
      query.andWhere('audit.createdAt <= :endDate', { endDate });
    }

    query.orderBy('audit.createdAt', 'DESC');

    const logs = await query.getMany();

    // Transform data for CSV
    const csvData = logs.map((log) => ({
      id: log.id,
      timestamp: log.createdAt,
      userId: log.userId,
      userEmail: log.userEmail,
      userRole: log.userRole,
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      httpMethod: log.httpMethod,
      endpoint: log.endpoint,
      ipAddress: log.ipAddress,
      status: log.status,
      isHipaaRelevant: log.isHipaaRelevant,
      dataAccessReason: log.dataAccessReason,
      description: log.description,
      errorMessage: log.errorMessage,
    }));

    // Convert to CSV
    const parser = new Parser({
      fields: [
        'id',
        'timestamp',
        'userId',
        'userEmail',
        'userRole',
        'action',
        'entityType',
        'entityId',
        'httpMethod',
        'endpoint',
        'ipAddress',
        'status',
        'isHipaaRelevant',
        'dataAccessReason',
        'description',
        'errorMessage',
      ],
    });

    return parser.parse(csvData);
  }

  /**
   * Get PHI access logs for HIPAA compliance
   * Returns all audit logs marked as HIPAA relevant
   */
  async getAccessLog(filters: AuditLogFilters = {}) {
    return this.findAll({
      ...filters,
      isHipaaRelevant: true,
    });
  }

  /**
   * Get audit log by ID
   */
  async findOne(id: string): Promise<AuditLog | null> {
    return await this.auditLogRepository.findOne({ where: { id } });
  }

  /**
   * Get audit logs for a specific entity
   */
  async findByEntity(entityType: EntityType, entityId: string): Promise<AuditLog[]> {
    return await this.auditLogRepository.find({
      where: { entityType, entityId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get recent activity for a user
   */
  async getUserActivity(userId: string, limit: number = 20): Promise<AuditLog[]> {
    return await this.auditLogRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  /**
   * Get statistics for dashboard
   */
  async getStatistics(startDate?: Date, endDate?: Date) {
    const query = this.auditLogRepository.createQueryBuilder('audit');

    if (startDate && endDate) {
      query.where('audit.createdAt BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    } else if (startDate) {
      query.where('audit.createdAt >= :startDate', { startDate });
    }

    const [totalLogs, hipaaLogs, failedActions] = await Promise.all([
      query.getCount(),
      query.clone().andWhere('audit.isHipaaRelevant = :hipaa', { hipaa: true }).getCount(),
      query
        .clone()
        .andWhere('audit.status IN (:...statuses)', {
          statuses: [AuditStatus.FAILURE, AuditStatus.ERROR],
        })
        .getCount(),
    ]);

    // Get action breakdown
    const actionStats = await this.auditLogRepository
      .createQueryBuilder('audit')
      .select('audit.action', 'action')
      .addSelect('COUNT(*)', 'count')
      .groupBy('audit.action')
      .getRawMany();

    return {
      totalLogs,
      hipaaLogs,
      failedActions,
      successRate: totalLogs > 0 ? ((totalLogs - failedActions) / totalLogs) * 100 : 100,
      actionBreakdown: actionStats.map((stat) => ({
        action: stat.action,
        count: parseInt(stat.count),
      })),
    };
  }
}
