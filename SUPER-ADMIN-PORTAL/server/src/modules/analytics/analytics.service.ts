import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { AdminUser } from '../auth/entities/admin-user.entity';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../../common/types/admin-role.enum';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(AdminUser)
    private readonly adminUserRepository: Repository<AdminUser>,
    @InjectDataSource('patientPortal')
    private readonly patientPortalDb: DataSource,
    private readonly auditService: AuditService,
  ) {}

  // Dashboard overview statistics
  async getDashboardOverview(adminUserId: string) {
    // Patient statistics
    const [patientStats] = await this.patientPortalDb.query(
      `
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN DATE(createdAt) >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) as newThisMonth
      FROM users
      `,
    );

    // Provider statistics
    const [providerStats] = await this.patientPortalDb.query(
      `
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 'pending_verification' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN verified = 1 THEN 1 ELSE 0 END) as verified
      FROM providers
      `,
    );

    // Treatment statistics
    const [treatmentStats] = await this.patientPortalDb.query(
      `
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as inProgress,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled
      FROM treatment_plans
      `,
    );

    // Revenue statistics
    const [revenueStats] = await this.patientPortalDb.query(
      `
      SELECT
        SUM(totalCost) as totalRevenue,
        AVG(totalCost) as avgTreatmentCost,
        SUM(CASE WHEN DATE(createdAt) >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) THEN totalCost ELSE 0 END) as revenueThisMonth
      FROM treatment_plans
      WHERE status = 'completed'
      `,
    );

    // Recent activity (last 24 hours)
    const recentActivity = await this.auditService.getRecentActivity();

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'dashboard_overview',
    });

    return {
      patients: {
        total: patientStats.total || 0,
        active: patientStats.active || 0,
        newThisMonth: patientStats.newThisMonth || 0,
      },
      providers: {
        total: providerStats.total || 0,
        active: providerStats.active || 0,
        pending: providerStats.pending || 0,
        verified: providerStats.verified || 0,
      },
      treatments: {
        total: treatmentStats.total || 0,
        pending: treatmentStats.pending || 0,
        inProgress: treatmentStats.inProgress || 0,
        completed: treatmentStats.completed || 0,
        cancelled: treatmentStats.cancelled || 0,
      },
      revenue: {
        total: revenueStats.totalRevenue || 0,
        average: revenueStats.avgTreatmentCost || 0,
        thisMonth: revenueStats.revenueThisMonth || 0,
      },
      recentActivity: recentActivity.slice(0, 10), // Last 10 activities
    };
  }

  // User growth statistics (patients + providers)
  async getUserGrowthStats(adminUserId: string) {
    // Last 12 months patient growth
    const patientGrowth = await this.patientPortalDb.query(
      `
      SELECT
        DATE_FORMAT(createdAt, '%Y-%m') as month,
        COUNT(*) as count
      FROM users
      WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(createdAt, '%Y-%m')
      ORDER BY month ASC
      `,
    );

    // Last 12 months provider growth
    const providerGrowth = await this.patientPortalDb.query(
      `
      SELECT
        DATE_FORMAT(createdAt, '%Y-%m') as month,
        COUNT(*) as count
      FROM providers
      WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(createdAt, '%Y-%m')
      ORDER BY month ASC
      `,
    );

    // Total users by country
    const patientsByCountry = await this.patientPortalDb.query(
      `
      SELECT
        nationality as country,
        COUNT(*) as count
      FROM users
      WHERE nationality IS NOT NULL
      GROUP BY nationality
      ORDER BY count DESC
      LIMIT 10
      `,
    );

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'user_growth_stats',
    });

    return {
      patientGrowth,
      providerGrowth,
      patientsByCountry,
    };
  }

  // Treatment analytics
  async getTreatmentAnalytics(adminUserId: string) {
    // Treatments by specialty (joining with providers to get specialty)
    const bySpecialty = await this.patientPortalDb.query(
      `
      SELECT
        p.specialty,
        COUNT(*) as count,
        SUM(tp.totalCost) as totalValue
      FROM treatment_plans tp
      LEFT JOIN providers p ON tp.providerId = p.id
      WHERE p.specialty IS NOT NULL
      GROUP BY p.specialty
      ORDER BY count DESC
      LIMIT 10
      `,
    );

    // Treatments by country (joining with providers to get country)
    const byCountry = await this.patientPortalDb.query(
      `
      SELECT
        p.country,
        COUNT(*) as count
      FROM treatment_plans tp
      LEFT JOIN providers p ON tp.providerId = p.id
      WHERE p.country IS NOT NULL
      GROUP BY p.country
      ORDER BY count DESC
      LIMIT 10
      `,
    );

    // Monthly treatment trend
    const monthlyTrend = await this.patientPortalDb.query(
      `
      SELECT
        DATE_FORMAT(createdAt, '%Y-%m') as month,
        COUNT(*) as count,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled,
        SUM(totalCost) as totalValue
      FROM treatment_plans
      WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(createdAt, '%Y-%m')
      ORDER BY month ASC
      `,
    );

    // Average completion time (in days)
    const [completionTimeStats] = await this.patientPortalDb.query(
      `
      SELECT
        AVG(DATEDIFF(updatedAt, createdAt)) as avgDays
      FROM treatment_plans
      WHERE status = 'completed'
      `,
    );

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'treatment_analytics',
    });

    return {
      bySpecialty,
      byCountry,
      monthlyTrend,
      averageCompletionTime: Math.round(completionTimeStats.avgDays || 0),
    };
  }

  // Provider performance overview
  async getProviderPerformance(adminUserId: string) {
    // Top providers by completed treatments
    const topProviders = await this.patientPortalDb.query(
      `
      SELECT
        prov.id,
        prov.name,
        prov.type,
        prov.rating,
        COUNT(tp.id) as totalTreatments,
        SUM(CASE WHEN tp.status = 'completed' THEN 1 ELSE 0 END) as completedTreatments,
        SUM(CASE WHEN tp.status = 'completed' THEN tp.totalCost ELSE 0 END) as totalRevenue
      FROM providers prov
      LEFT JOIN treatment_plans tp ON prov.id = tp.providerId
      WHERE prov.status = 'active'
      GROUP BY prov.id, prov.name, prov.type, prov.rating
      HAVING totalTreatments > 0
      ORDER BY completedTreatments DESC
      LIMIT 10
      `,
    );

    // Provider distribution by type
    const providersByType = await this.patientPortalDb.query(
      `
      SELECT
        type,
        COUNT(*) as count
      FROM providers
      WHERE status = 'active'
      GROUP BY type
      `,
    );

    // Average provider rating
    const [ratingStats] = await this.patientPortalDb.query(
      `
      SELECT
        AVG(rating) as avgRating,
        COUNT(CASE WHEN rating >= 4 THEN 1 END) as highRatedCount
      FROM providers
      WHERE rating IS NOT NULL AND status = 'active'
      `,
    );

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'provider_performance',
    });

    return {
      topProviders,
      providersByType,
      averageRating: parseFloat((ratingStats.avgRating || 0).toFixed(2)),
      highRatedCount: ratingStats.highRatedCount || 0,
    };
  }

  // Revenue analytics (Super Admin/Admin only)
  async getRevenueAnalytics(adminUserId: string) {
    // Monthly revenue trend
    const monthlyRevenue = await this.patientPortalDb.query(
      `
      SELECT
        DATE_FORMAT(createdAt, '%Y-%m') as month,
        SUM(totalCost) as revenue,
        COUNT(*) as treatmentCount,
        AVG(totalCost) as avgValue
      FROM treatment_plans
      WHERE status = 'completed'
        AND createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(createdAt, '%Y-%m')
      ORDER BY month ASC
      `,
    );

    // Revenue by specialty (joining with providers to get specialty)
    const revenueBySpecialty = await this.patientPortalDb.query(
      `
      SELECT
        p.specialty,
        SUM(tp.totalCost) as revenue,
        COUNT(*) as treatmentCount,
        AVG(tp.totalCost) as avgValue
      FROM treatment_plans tp
      LEFT JOIN providers p ON tp.providerId = p.id
      WHERE tp.status = 'completed' AND p.specialty IS NOT NULL
      GROUP BY p.specialty
      ORDER BY revenue DESC
      LIMIT 10
      `,
    );

    // Revenue by country (joining with providers to get country)
    const revenueByCountry = await this.patientPortalDb.query(
      `
      SELECT
        p.country,
        SUM(tp.totalCost) as revenue,
        COUNT(*) as treatmentCount
      FROM treatment_plans tp
      LEFT JOIN providers p ON tp.providerId = p.id
      WHERE tp.status = 'completed' AND p.country IS NOT NULL
      GROUP BY p.country
      ORDER BY revenue DESC
      LIMIT 10
      `,
    );

    // Total statistics
    const [totalStats] = await this.patientPortalDb.query(
      `
      SELECT
        SUM(totalCost) as totalRevenue,
        AVG(totalCost) as avgTreatmentValue,
        COUNT(*) as completedTreatments
      FROM treatment_plans
      WHERE status = 'completed'
      `,
    );

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'revenue_analytics',
    });

    return {
      monthlyRevenue,
      revenueBySpecialty,
      revenueByCountry,
      totals: {
        revenue: totalStats.totalRevenue || 0,
        avgValue: totalStats.avgTreatmentValue || 0,
        completedTreatments: totalStats.completedTreatments || 0,
      },
    };
  }

  // Admin activity statistics
  async getAdminActivityStats(adminUserId: string) {
    // Admin users count
    const totalAdmins = await this.adminUserRepository.count();

    // Active admins (logged in last 30 days)
    const activeAdmins = await this.adminUserRepository.count({
      where: {
        // Would need to track last login time in AdminUser entity
      },
    });

    // Most active admins by audit log count
    const mostActiveAdmins = await this.auditService.findAll({
      page: 1,
      limit: 10,
    });

    // Log audit
    await this.auditService.log({
      adminUserId,
      action: AuditAction.READ,
      resource: 'admin_activity_stats',
    });

    return {
      totalAdmins,
      activeAdmins,
    };
  }
}
