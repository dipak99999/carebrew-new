import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';
import { AuditAction } from '../../common/types/admin-role.enum';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  // Create audit log entry
  async log(data: {
    adminUserId: string;
    action: AuditAction;
    resource: string;
    resourceId?: string;
    details?: any;
    ipAddress?: string;
    userAgent?: string;
    status?: string;
    errorMessage?: string;
  }): Promise<AuditLog> {
    const auditLog = this.auditLogRepository.create({
      ...data,
      status: data.status || 'success',
      timestamp: new Date(),
    });

    return this.auditLogRepository.save(auditLog);
  }

  // Get all audit logs with filtering and pagination
  async findAll(query: {
    page?: number;
    limit?: number;
    adminUserId?: string;
    action?: AuditAction;
    resource?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<{ data: AuditLog[]; total: number; page: number; limit: number }> {
    const page = query.page || 1;
    const limit = query.limit || 50;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query.adminUserId) {
      where.adminUserId = query.adminUserId;
    }

    if (query.action) {
      where.action = query.action;
    }

    if (query.resource) {
      where.resource = query.resource;
    }

    if (query.startDate && query.endDate) {
      where.timestamp = Between(new Date(query.startDate), new Date(query.endDate));
    } else if (query.startDate) {
      where.timestamp = MoreThanOrEqual(new Date(query.startDate));
    } else if (query.endDate) {
      where.timestamp = LessThanOrEqual(new Date(query.endDate));
    }

    const [data, total] = await this.auditLogRepository.findAndCount({
      where,
      relations: ['admin'],
      order: { timestamp: 'DESC' },
      skip,
      take: limit,
    });

    return {
      data,
      total,
      page,
      limit,
    };
  }

  // Get logs for a specific resource
  async findByResource(resource: string, resourceId: string): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: { resource, resourceId },
      relations: ['admin'],
      order: { timestamp: 'DESC' },
    });
  }

  // Get logs for a specific admin
  async findByAdmin(adminUserId: string, limit: number = 100): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: { adminUserId },
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  // Get recent activity (last 24 hours)
  async getRecentActivity(limit: number = 50): Promise<AuditLog[]> {
    const twentyFourHoursAgo = new Date();
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    return this.auditLogRepository.find({
      where: {
        timestamp: MoreThanOrEqual(twentyFourHoursAgo),
      },
      relations: ['admin'],
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  // Export audit logs as JSON
  async exportLogs(query: {
    startDate?: string;
    endDate?: string;
    adminUserId?: string;
    resource?: string;
  }): Promise<AuditLog[]> {
    const where: any = {};

    if (query.adminUserId) {
      where.adminUserId = query.adminUserId;
    }

    if (query.resource) {
      where.resource = query.resource;
    }

    if (query.startDate && query.endDate) {
      where.timestamp = Between(new Date(query.startDate), new Date(query.endDate));
    } else if (query.startDate) {
      where.timestamp = MoreThanOrEqual(new Date(query.startDate));
    } else if (query.endDate) {
      where.timestamp = LessThanOrEqual(new Date(query.endDate));
    }

    return this.auditLogRepository.find({
      where,
      relations: ['admin'],
      order: { timestamp: 'DESC' },
    });
  }
}
