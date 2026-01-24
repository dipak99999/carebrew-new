import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../../common/types/admin-role.enum';
import { TreatmentQueryDto } from './dto/treatment-query.dto';

@Injectable()
export class TreatmentsService {
  constructor(
    @InjectDataSource('patientPortal')
    private readonly patientPortalDb: DataSource,
    private readonly auditService: AuditService,
  ) {}

  // Get all treatments with filtering and pagination
  async findAll(query: TreatmentQueryDto, adminUserId: string) {
    const {
      page = 1,
      limit = 10,
      specialty,
      status,
      patientId,
      providerId,
      country,
      startDate,
      endDate,
      search,
    } = query;

    const offset = (page - 1) * limit;

    // Build WHERE clause
    let whereConditions = [];
    let params: any[] = [];

    if (specialty) {
      whereConditions.push('t.specialty = ?');
      params.push(specialty);
    }

    if (status) {
      whereConditions.push('t.status = ?');
      params.push(status);
    }

    if (patientId) {
      whereConditions.push('t.patientId = ?');
      params.push(patientId);
    }

    if (providerId) {
      whereConditions.push('t.providerId = ?');
      params.push(providerId);
    }

    if (country) {
      whereConditions.push('t.country = ?');
      params.push(country);
    }

    if (startDate) {
      whereConditions.push('DATE(t.createdAt) >= ?');
      params.push(startDate);
    }

    if (endDate) {
      whereConditions.push('DATE(t.createdAt) <= ?');
      params.push(endDate);
    }

    if (search) {
      whereConditions.push('(t.treatmentName LIKE ? OR t.description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereClause = whereConditions.length > 0
      ? 'WHERE ' + whereConditions.join(' AND ')
      : '';

    // Get treatments
    const treatments = await this.patientPortalDb.query(
      `
      SELECT
        t.id,
        t.treatmentName,
        t.specialty,
        t.country,
        t.city,
        t.status,
        t.estimatedCost,
        t.currency,
        t.createdAt,
        t.updatedAt,
        pat.firstName as patientFirstName,
        pat.lastName as patientLastName,
        pat.email as patientEmail,
        prov.name as providerName,
        prov.type as providerType
      FROM treatment_plans t
      LEFT JOIN patients pat ON t.patientId = pat.id
      LEFT JOIN providers prov ON t.providerId = prov.id
      ${whereClause}
      ORDER BY t.createdAt DESC
      LIMIT ? OFFSET ?
      `,
      [...params, limit, offset],
    );

    // Get total count
    const [{ total }] = await this.patientPortalDb.query(
      `SELECT COUNT(*) as total FROM treatment_plans t ${whereClause}`,
      params,
    );

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'treatments',
      details: { filters: query },
    });

    return {
      data: treatments,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get treatment details by ID
  async findOne(treatmentId: string, adminUserId: string) {
    const [treatment] = await this.patientPortalDb.query(
      `
      SELECT
        t.*,
        pat.firstName as patientFirstName,
        pat.lastName as patientLastName,
        pat.email as patientEmail,
        pat.phone as patientPhone,
        pat.dateOfBirth as patientDateOfBirth,
        prov.name as providerName,
        prov.type as providerType,
        prov.email as providerEmail,
        prov.phone as providerPhone,
        prov.address as providerAddress,
        prov.city as providerCity,
        prov.country as providerCountry
      FROM treatment_plans t
      LEFT JOIN patients pat ON t.patientId = pat.id
      LEFT JOIN providers prov ON t.providerId = prov.id
      WHERE t.id = ?
      `,
      [treatmentId],
    );

    if (!treatment) {
      throw new NotFoundException('Treatment not found');
    }

    // Get medical records for this treatment (if exists)
    const medicalRecords = await this.patientPortalDb.query(
      `
      SELECT
        id,
        recordType,
        fileName,
        fileUrl,
        uploadedAt
      FROM medical_records
      WHERE patientId = ? AND treatmentPlanId = ?
      ORDER BY uploadedAt DESC
      `,
      [treatment.patientId, treatmentId],
    );

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'treatment',
      resourceId: treatmentId,
    });

    return {
      ...treatment,
      medicalRecords,
    };
  }

  // Get treatment statistics
  async getStatistics(adminUserId: string) {
    // Total treatments
    const [totalResult] = await this.patientPortalDb.query(
      'SELECT COUNT(*) as total FROM treatment_plans',
    );

    // By status
    const statusCounts = await this.patientPortalDb.query(
      `
      SELECT
        status,
        COUNT(*) as count
      FROM treatment_plans
      GROUP BY status
      `,
    );

    // By specialty
    const specialtyCounts = await this.patientPortalDb.query(
      `
      SELECT
        specialty,
        COUNT(*) as count
      FROM treatment_plans
      GROUP BY specialty
      ORDER BY count DESC
      LIMIT 10
      `,
    );

    // By country
    const countryCounts = await this.patientPortalDb.query(
      `
      SELECT
        country,
        COUNT(*) as count
      FROM treatment_plans
      GROUP BY country
      ORDER BY count DESC
      LIMIT 10
      `,
    );

    // Revenue statistics
    const [revenueResult] = await this.patientPortalDb.query(
      `
      SELECT
        SUM(estimatedCost) as totalRevenue,
        AVG(estimatedCost) as averageCost
      FROM treatment_plans
      WHERE status = 'completed'
      `,
    );

    // Monthly trend (last 12 months)
    const monthlyTrend = await this.patientPortalDb.query(
      `
      SELECT
        DATE_FORMAT(createdAt, '%Y-%m') as month,
        COUNT(*) as count,
        SUM(estimatedCost) as revenue
      FROM treatment_plans
      WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(createdAt, '%Y-%m')
      ORDER BY month ASC
      `,
    );

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'treatment_statistics',
    });

    return {
      total: totalResult.total,
      byStatus: statusCounts.reduce((acc, item) => {
        acc[item.status] = item.count;
        return acc;
      }, {}),
      bySpecialty: specialtyCounts,
      byCountry: countryCounts,
      revenue: {
        total: revenueResult.totalRevenue || 0,
        average: revenueResult.averageCost || 0,
      },
      monthlyTrend,
    };
  }

  // Get treatments by patient
  async findByPatient(patientId: string, adminUserId: string) {
    const treatments = await this.patientPortalDb.query(
      `
      SELECT
        t.id,
        t.treatmentName,
        t.specialty,
        t.status,
        t.estimatedCost,
        t.currency,
        t.createdAt,
        prov.name as providerName
      FROM treatment_plans t
      LEFT JOIN providers prov ON t.providerId = prov.id
      WHERE t.patientId = ?
      ORDER BY t.createdAt DESC
      `,
      [patientId],
    );

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'patient_treatments',
      resourceId: patientId,
    });

    return treatments;
  }

  // Get treatments by provider
  async findByProvider(providerId: string, adminUserId: string) {
    const treatments = await this.patientPortalDb.query(
      `
      SELECT
        t.id,
        t.treatmentName,
        t.specialty,
        t.status,
        t.estimatedCost,
        t.currency,
        t.createdAt,
        pat.firstName as patientFirstName,
        pat.lastName as patientLastName
      FROM treatment_plans t
      LEFT JOIN patients pat ON t.patientId = pat.id
      WHERE t.providerId = ?
      ORDER BY t.createdAt DESC
      `,
      [providerId],
    );

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'provider_treatments',
      resourceId: providerId,
    });

    return treatments;
  }

  // Export treatments data
  async export(query: TreatmentQueryDto, adminUserId: string) {
    const {
      specialty,
      status,
      patientId,
      providerId,
      country,
      startDate,
      endDate,
      search,
    } = query;

    // Build WHERE clause
    let whereConditions = [];
    let params: any[] = [];

    if (specialty) {
      whereConditions.push('t.specialty = ?');
      params.push(specialty);
    }

    if (status) {
      whereConditions.push('t.status = ?');
      params.push(status);
    }

    if (patientId) {
      whereConditions.push('t.patientId = ?');
      params.push(patientId);
    }

    if (providerId) {
      whereConditions.push('t.providerId = ?');
      params.push(providerId);
    }

    if (country) {
      whereConditions.push('t.country = ?');
      params.push(country);
    }

    if (startDate) {
      whereConditions.push('DATE(t.createdAt) >= ?');
      params.push(startDate);
    }

    if (endDate) {
      whereConditions.push('DATE(t.createdAt) <= ?');
      params.push(endDate);
    }

    if (search) {
      whereConditions.push('(t.treatmentName LIKE ? OR t.description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    const whereClause = whereConditions.length > 0
      ? 'WHERE ' + whereConditions.join(' AND ')
      : '';

    // Get all matching treatments
    const treatments = await this.patientPortalDb.query(
      `
      SELECT
        t.id,
        t.treatmentName,
        t.specialty,
        t.country,
        t.city,
        t.status,
        t.estimatedCost,
        t.currency,
        t.description,
        t.createdAt,
        t.updatedAt,
        CONCAT(pat.firstName, ' ', pat.lastName) as patientName,
        pat.email as patientEmail,
        prov.name as providerName,
        prov.type as providerType
      FROM treatment_plans t
      LEFT JOIN patients pat ON t.patientId = pat.id
      LEFT JOIN providers prov ON t.providerId = prov.id
      ${whereClause}
      ORDER BY t.createdAt DESC
      `,
      params,
    );

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.EXPORT,
      resource: 'treatments',
      details: { filters: query, count: treatments.length },
    });

    return {
      data: treatments,
      exportedAt: new Date(),
      count: treatments.length,
    };
  }
}
