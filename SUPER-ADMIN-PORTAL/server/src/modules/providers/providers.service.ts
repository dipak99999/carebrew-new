import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { ProviderQueryDto } from './dto/provider-query.dto';
import { VerifyProviderDto } from './dto/verify-provider.dto';
import { ApproveProviderDto } from './dto/approve-provider.dto';
import { RejectProviderDto } from './dto/reject-provider.dto';
import { UpdateProviderStatusDto } from './dto/update-provider-status.dto';
import { AuditService } from '../audit/audit.service';
import { AuditAction, AdminStatus } from '../../common/types/admin-role.enum';
import { EmailService } from '../../common/services/email.service';
import { AuthService } from '../auth/auth.service';

@Injectable()
export class ProvidersService {
  constructor(
    @InjectDataSource('patientPortal')
    private readonly patientPortalDb: DataSource,
    private readonly configService: ConfigService,
    private readonly auditService: AuditService,
    private readonly emailService: EmailService,
    private readonly authService: AuthService,
  ) {}

  // Get all providers with filtering and pagination
  async findAll(query: ProviderQueryDto, adminUserId: string) {
    const { page = 1, limit = 25, search, status, type, country, specialty, verified } = query;
    const skip = (page - 1) * limit;

    let whereConditions: string[] = [];
    let params: any[] = [];

    if (search) {
      whereConditions.push(`(name LIKE ? OR email LIKE ? OR specialty LIKE ?)`);
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (status) {
      whereConditions.push(`status = ?`);
      params.push(status);
    }

    if (type) {
      whereConditions.push(`type = ?`);
      params.push(type);
    }

    if (country) {
      whereConditions.push(`country = ?`);
      params.push(country);
    }

    if (specialty) {
      whereConditions.push(`specialty = ?`);
      params.push(specialty);
    }

    if (verified !== undefined) {
      whereConditions.push(`verified = ?`);
      params.push(verified ? 1 : 0);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM providers ${whereClause}`;
    const [countResult] = await this.patientPortalDb.query(countQuery, params);
    const total = countResult.total;

    // Get providers
    const query_str = `
      SELECT
        id,
        type,
        name,
        specialty,
        email,
        phone,
        country,
        city,
        state,
        rating,
        reviewCount,
        verified,
        verifiedAt,
        status,
        successRate,
        procedureCount,
        patientCount,
        priceRangeMin,
        priceRangeMax,
        currency,
        acceptingNewPatients,
        createdAt,
        updatedAt
      FROM providers
      ${whereClause}
      ORDER BY createdAt DESC
      LIMIT ? OFFSET ?
    `;

    const providers = await this.patientPortalDb.query(query_str, [...params, limit, skip]);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'providers',
      details: { filters: query, resultsCount: providers.length },
    });

    return {
      data: providers,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Get pending providers (awaiting verification/approval) — returns ALL 30+ fields
  async findPending(adminUserId: string) {
    const query = `
      SELECT
        id,
        type,
        name,
        description,
        specialty,
        specialties,
        email,
        phone,
        website,
        address,
        city,
        state,
        country,
        postalCode,
        accreditations,
        facilities,
        services,
        yearsOfExperience,
        education,
        languagesSpoken,
        facilities,
        insuranceAccepted,
        verified,
        verifiedAt,
        status,
        acceptingNewPatients,
        rating,
        reviewCount,
        procedureCount,
        patientCount,
        createdAt,
        updatedAt
      FROM providers
      WHERE status = 'pending_verification'
      ORDER BY createdAt ASC
    `;

    const providers = await this.patientPortalDb.query(query);

    // Parse JSON columns for each provider
    const parsed = providers.map((p: any) => ({
      ...p,
      specialties: this.parseJson(p.specialties, []),
      accreditations: this.parseJson(p.accreditations, []),
      facilities: this.parseJson(p.facilities, {}),
      services: this.parseJson(p.services, {}),
      languagesSpoken: this.parseJson(p.languagesSpoken, []),
      insuranceAccepted: this.parseJson(p.insuranceAccepted, []),
    }));

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'providers_pending',
      details: { pendingCount: parsed.length },
    });

    return parsed;
  }

  private parseJson(value: any, fallback: any): any {
    if (!value) return fallback;
    if (typeof value === 'object') return value;
    try { return JSON.parse(value); } catch { return fallback; }
  }

  // Get provider by ID with full details
  async findOne(providerId: string, adminUserId: string) {
    const query = `
      SELECT
        id,
        type,
        name,
        description,
        specialty,
        specialties,
        email,
        phone,
        website,
        address,
        city,
        state,
        country,
        postalCode,
        latitude,
        longitude,
        rating,
        reviewCount,
        verified,
        verifiedAt,
        blockchainCredentialHash,
        accreditations,
        certifications,
        successRate,
        procedureCount,
        patientCount,
        priceRangeMin,
        priceRangeMax,
        currency,
        languagesSpoken,
        avatar,
        photos,
        videos,
        workingHours,
        acceptingNewPatients,
        insuranceAccepted,
        facilities,
        services,
        yearsOfExperience,
        education,
        status,
        createdAt,
        updatedAt
      FROM providers
      WHERE id = ?
    `;

    const [provider] = await this.patientPortalDb.query(query, [providerId]);

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    // Get provider's treatment count
    const [treatmentCount] = await this.patientPortalDb.query(
      'SELECT COUNT(*) as count FROM treatment_plans WHERE providerId = ?',
      [providerId]
    );
    provider.treatmentsCount = treatmentCount.count;

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'provider',
      resourceId: providerId,
    });

    return provider;
  }

  // Get provider's treatments
  async getProviderTreatments(providerId: string, adminUserId: string) {
    const query = `
      SELECT
        id,
        patientId,
        procedure,
        diagnosis,
        status,
        totalCost,
        currency,
        proposedDate,
        confirmedDate,
        completedDate,
        createdAt
      FROM treatment_plans
      WHERE providerId = ?
      ORDER BY createdAt DESC
    `;

    const treatments = await this.patientPortalDb.query(query, [providerId]);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'provider_treatments',
      resourceId: providerId,
      details: { treatmentsCount: treatments.length },
    });

    return treatments;
  }

  // Get provider performance metrics
  async getPerformanceMetrics(providerId: string, adminUserId: string) {
    // Total treatments
    const [totalResult] = await this.patientPortalDb.query(
      'SELECT COUNT(*) as total FROM treatment_plans WHERE providerId = ?',
      [providerId]
    );

    // Completed treatments
    const [completedResult] = await this.patientPortalDb.query(
      "SELECT COUNT(*) as total FROM treatment_plans WHERE providerId = ? AND status = 'completed'",
      [providerId]
    );

    // Cancelled treatments
    const [cancelledResult] = await this.patientPortalDb.query(
      "SELECT COUNT(*) as total FROM treatment_plans WHERE providerId = ? AND status = 'cancelled'",
      [providerId]
    );

    // Average rating (if reviews exist)
    const [ratingResult] = await this.patientPortalDb.query(
      'SELECT rating FROM providers WHERE id = ?',
      [providerId]
    );

    // Revenue calculation
    const [revenueResult] = await this.patientPortalDb.query(
      "SELECT SUM(totalCost) as total FROM treatment_plans WHERE providerId = ? AND status = 'completed'",
      [providerId]
    );

    // Success rate
    const successRate = totalResult.total > 0
      ? parseFloat(((completedResult.total / totalResult.total) * 100).toFixed(2))
      : 0;

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'provider_performance',
      resourceId: providerId,
    });

    return {
      totalTreatments: totalResult.total,
      completedTreatments: completedResult.total,
      cancelledTreatments: cancelledResult.total,
      successRate: successRate,
      averageRating: ratingResult.rating || 0,
      totalRevenue: revenueResult.total || 0,
    };
  }

  // Approve provider registration
  async approveProvider(
    providerId: string,
    approveDto: ApproveProviderDto,
    adminUserId: string,
  ) {
    const [provider] = await this.patientPortalDb.query(
      'SELECT id, name, email, type, status FROM providers WHERE id = ?',
      [providerId],
    );

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    // 1. Activate in Patient Portal providers table
    await this.patientPortalDb.query(
      "UPDATE providers SET status = 'active', verified = 1, verifiedAt = NOW(), updatedAt = NOW() WHERE id = ?",
      [providerId],
    );

    // 2. Activate hospital admin login in Super Admin master_user table
    //    (so the hospital admin can now log into Hospital Admin Portal)
    if (provider.type === 'hospital') {
      await this.authService.updateHospitalStatusByEmail(
        provider.email,
        AdminStatus.ACTIVE,
      );
    }

    // 3. Send approval email to hospital admin
    try {
      await this.emailService.sendWelcomeEmail(
        provider.email,
        provider.name,
        'Hospital Admin Portal',
      );
    } catch {
      // Non-blocking
    }

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.APPROVE,
      resource: 'provider',
      resourceId: providerId,
      details: {
        providerName: provider.name,
        providerEmail: provider.email,
        previousStatus: provider.status,
        newStatus: 'active',
        notes: approveDto.notes,
      },
    });

    return {
      message: 'Provider approved successfully. Hospital admin login has been activated.',
      providerId,
      providerName: provider.name,
    };
  }

  // Reject provider registration
  async rejectProvider(
    providerId: string,
    rejectDto: RejectProviderDto,
    adminUserId: string,
  ) {
    const [provider] = await this.patientPortalDb.query(
      'SELECT id, name, email, type, status FROM providers WHERE id = ?',
      [providerId],
    );

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    // 1. Mark as inactive in Patient Portal providers table
    await this.patientPortalDb.query(
      "UPDATE providers SET status = 'inactive', updatedAt = NOW() WHERE id = ?",
      [providerId],
    );

    // 2. Suspend hospital admin login in Super Admin master_user table
    if (provider.type === 'hospital') {
      await this.authService.updateHospitalStatusByEmail(
        provider.email,
        AdminStatus.SUSPENDED,
      );
    }

    // 3. Send rejection email to hospital admin
    try {
      await this.emailService.sendOtpEmail(
        provider.email,
        '',
        `Dear ${provider.name}, your registration has been rejected. Reason: ${rejectDto.reason}`,
      );
    } catch {
      // Non-blocking
    }

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.REJECT,
      resource: 'provider',
      resourceId: providerId,
      details: {
        providerName: provider.name,
        providerEmail: provider.email,
        previousStatus: provider.status,
        newStatus: 'inactive',
        reason: rejectDto.reason,
        notes: rejectDto.notes,
      },
    });

    return {
      message: 'Provider rejected. Hospital admin login has been suspended.',
      providerId,
      providerName: provider.name,
      reason: rejectDto.reason,
    };
  }

  // Verify provider credentials
  async verifyProvider(
    providerId: string,
    verifyDto: VerifyProviderDto,
    adminUserId: string,
  ) {
    const [provider] = await this.patientPortalDb.query(
      'SELECT id, name, verified FROM providers WHERE id = ?',
      [providerId]
    );

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    const verifiedAt = verifyDto.verified ? new Date() : null;

    await this.patientPortalDb.query(
      'UPDATE providers SET verified = ?, verifiedAt = ?, updatedAt = NOW() WHERE id = ?',
      [verifyDto.verified ? 1 : 0, verifiedAt, providerId]
    );

    // Update accreditations if provided
    if (verifyDto.accreditations && verifyDto.accreditations.length > 0) {
      const accreditationsJson = JSON.stringify(verifyDto.accreditations);
      await this.patientPortalDb.query(
        'UPDATE providers SET accreditations = ? WHERE id = ?',
        [accreditationsJson, providerId]
      );
    }

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.VERIFY,
      resource: 'provider',
      resourceId: providerId,
      details: {
        providerName: provider.name,
        previousVerified: provider.verified,
        newVerified: verifyDto.verified,
        accreditations: verifyDto.accreditations,
        notes: verifyDto.notes,
      },
    });

    return {
      message: verifyDto.verified ? 'Provider verified successfully' : 'Provider verification removed',
      providerId,
      verified: verifyDto.verified,
    };
  }

  // Update provider status
  async updateStatus(
    providerId: string,
    updateStatusDto: UpdateProviderStatusDto,
    adminUserId: string,
  ) {
    const [provider] = await this.patientPortalDb.query(
      'SELECT status FROM providers WHERE id = ?',
      [providerId]
    );

    if (!provider) {
      throw new NotFoundException('Provider not found');
    }

    await this.patientPortalDb.query(
      'UPDATE providers SET status = ?, updatedAt = NOW() WHERE id = ?',
      [updateStatusDto.status, providerId]
    );

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.STATUS_CHANGE,
      resource: 'provider',
      resourceId: providerId,
      details: {
        previousStatus: provider.status,
        newStatus: updateStatusDto.status,
        reason: updateStatusDto.reason,
      },
    });

    return {
      message: 'Provider status updated successfully',
      previousStatus: provider.status,
      newStatus: updateStatusDto.status,
    };
  }

  // Get provider statistics
  async getStatistics(adminUserId: string) {
    const [totalResult] = await this.patientPortalDb.query(
      'SELECT COUNT(*) as total FROM providers'
    );

    const [activeResult] = await this.patientPortalDb.query(
      "SELECT COUNT(*) as total FROM providers WHERE status = 'active'"
    );

    const [pendingResult] = await this.patientPortalDb.query(
      "SELECT COUNT(*) as total FROM providers WHERE status = 'pending_verification'"
    );

    const [verifiedResult] = await this.patientPortalDb.query(
      'SELECT COUNT(*) as total FROM providers WHERE verified = 1'
    );

    const byType = await this.patientPortalDb.query(`
      SELECT type, COUNT(*) as count
      FROM providers
      GROUP BY type
    `);

    const byCountry = await this.patientPortalDb.query(`
      SELECT country, COUNT(*) as count
      FROM providers
      WHERE country IS NOT NULL
      GROUP BY country
      ORDER BY count DESC
      LIMIT 10
    `);

    const byStatus = await this.patientPortalDb.query(`
      SELECT status, COUNT(*) as count
      FROM providers
      GROUP BY status
    `);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'provider_statistics',
    });

    return {
      total: totalResult.total,
      active: activeResult.total,
      pending: pendingResult.total,
      verified: verifiedResult.total,
      byType,
      byCountry,
      byStatus,
    };
  }

  // Export providers data
  async export(query: ProviderQueryDto, adminUserId: string) {
    const { search, status, type, country, specialty, verified } = query;

    let whereConditions: string[] = [];
    let params: any[] = [];

    if (search) {
      whereConditions.push(`(name LIKE ? OR email LIKE ? OR specialty LIKE ?)`);
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (status) {
      whereConditions.push(`status = ?`);
      params.push(status);
    }

    if (type) {
      whereConditions.push(`type = ?`);
      params.push(type);
    }

    if (country) {
      whereConditions.push(`country = ?`);
      params.push(country);
    }

    if (specialty) {
      whereConditions.push(`specialty = ?`);
      params.push(specialty);
    }

    if (verified !== undefined) {
      whereConditions.push(`verified = ?`);
      params.push(verified ? 1 : 0);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const query_str = `
      SELECT
        id,
        type,
        name,
        specialty,
        email,
        phone,
        country,
        city,
        rating,
        verified,
        status,
        successRate,
        procedureCount,
        createdAt
      FROM providers
      ${whereClause}
      ORDER BY createdAt DESC
    `;

    const providers = await this.patientPortalDb.query(query_str, params);

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.EXPORT,
      resource: 'providers',
      details: { exportCount: providers.length, filters: query },
    });

    return providers;
  }
}
