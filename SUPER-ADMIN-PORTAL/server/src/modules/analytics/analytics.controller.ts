import {
  Controller,
  Get,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { AdminRole } from '../../common/types/admin-role.enum';

@ApiTags('Analytics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard overview statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard overview' })
  async getDashboardOverview(@CurrentAdmin('id') adminId: string) {
    return this.analyticsService.getDashboardOverview(adminId);
  }

  @Get('users/growth')
  @ApiOperation({ summary: 'Get user growth statistics' })
  @ApiResponse({ status: 200, description: 'User growth data' })
  async getUserGrowthStats(@CurrentAdmin('id') adminId: string) {
    return this.analyticsService.getUserGrowthStats(adminId);
  }

  @Get('treatments')
  @ApiOperation({ summary: 'Get treatment analytics' })
  @ApiResponse({ status: 200, description: 'Treatment analytics data' })
  async getTreatmentAnalytics(@CurrentAdmin('id') adminId: string) {
    return this.analyticsService.getTreatmentAnalytics(adminId);
  }

  @Get('providers/performance')
  @ApiOperation({ summary: 'Get provider performance overview' })
  @ApiResponse({ status: 200, description: 'Provider performance data' })
  async getProviderPerformance(@CurrentAdmin('id') adminId: string) {
    return this.analyticsService.getProviderPerformance(adminId);
  }

  @Get('revenue')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Get revenue analytics (Super Admin/Admin only)' })
  @ApiResponse({ status: 200, description: 'Revenue analytics data' })
  async getRevenueAnalytics(@CurrentAdmin('id') adminId: string) {
    return this.analyticsService.getRevenueAnalytics(adminId);
  }

  @Get('admin-activity')
  @Roles(AdminRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get admin activity statistics (Super Admin only)' })
  @ApiResponse({ status: 200, description: 'Admin activity data' })
  async getAdminActivityStats(@CurrentAdmin('id') adminId: string) {
    return this.analyticsService.getAdminActivityStats(adminId);
  }
}
