import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { Role } from '../../common/enums/roles.enum';

@ApiTags('Analytics')
@ApiBearerAuth()
@Controller('analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard overview statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard statistics retrieved successfully' })
  async getDashboard(@CurrentAgency() agencyId: string) {
    return this.analyticsService.getDashboard(agencyId);
  }

  @Get('patients/sources')
  @ApiOperation({ summary: 'Get patient count by source' })
  @ApiResponse({ status: 200, description: 'Patient sources retrieved successfully' })
  async getPatientsBySource(@CurrentAgency() agencyId: string) {
    return this.analyticsService.getPatientsBySource(agencyId);
  }

  @Get('patients/demographics')
  @ApiOperation({ summary: 'Get patient demographics breakdown' })
  @ApiResponse({ status: 200, description: 'Patient demographics retrieved successfully' })
  async getPatientsByDemographics(@CurrentAgency() agencyId: string) {
    return this.analyticsService.getPatientsByDemographics(agencyId);
  }

  @Get('patients/journey-funnel')
  @ApiOperation({ summary: 'Get patient journey status funnel' })
  @ApiResponse({ status: 200, description: 'Patient journey funnel retrieved successfully' })
  async getPatientJourneyFunnel(@CurrentAgency() agencyId: string) {
    return this.analyticsService.getPatientJourneyFunnel(agencyId);
  }

  @Get('patients/trends')
  @ApiOperation({ summary: 'Get patient registration trends' })
  @ApiResponse({ status: 200, description: 'Patient trends retrieved successfully' })
  async getPatientTrends(@CurrentAgency() agencyId: string) {
    const { patients } = await this.analyticsService.getMonthlyTrends(agencyId);
    return patients;
  }

  @Get('treatments/trends')
  @ApiOperation({ summary: 'Get treatment trends over time' })
  @ApiResponse({ status: 200, description: 'Treatment trends retrieved successfully' })
  async getTreatmentTrends(@CurrentAgency() agencyId: string) {
    return this.analyticsService.getTreatmentTrends(agencyId);
  }

  @Get('revenue/overview')
  @ApiOperation({ summary: 'Get revenue overview' })
  @ApiResponse({ status: 200, description: 'Revenue overview retrieved successfully' })
  async getRevenueOverview(@CurrentAgency() agencyId: string) {
    return this.analyticsService.getRevenueOverview(agencyId);
  }

  @Get('revenue/by-hospital')
  @ApiOperation({ summary: 'Get revenue breakdown by hospital' })
  @ApiResponse({ status: 200, description: 'Revenue by hospital retrieved successfully' })
  async getRevenueByHospital(@CurrentAgency() agencyId: string) {
    return this.analyticsService.getRevenueByHospital(agencyId);
  }

  @Get('revenue/by-procedure')
  @ApiOperation({ summary: 'Get revenue breakdown by procedure type' })
  @ApiResponse({ status: 200, description: 'Revenue by procedure retrieved successfully' })
  async getRevenueByProcedure(@CurrentAgency() agencyId: string) {
    return this.analyticsService.getRevenueByProcedure(agencyId);
  }

  @Get('commissions/summary')
  @ApiOperation({ summary: 'Get commission summary' })
  @ApiResponse({ status: 200, description: 'Commission summary retrieved successfully' })
  async getCommissionSummary(@CurrentAgency() agencyId: string) {
    return this.analyticsService.getCommissionSummary(agencyId);
  }

  @Get('conversion-funnel')
  @ApiOperation({ summary: 'Get conversion funnel analytics' })
  @ApiResponse({ status: 200, description: 'Conversion funnel retrieved successfully' })
  async getConversionFunnel(@CurrentAgency() agencyId: string) {
    return this.analyticsService.getConversionFunnel(agencyId);
  }

  @Get('monthly-trends')
  @ApiOperation({ summary: 'Get monthly trends for patients, treatments, and revenue' })
  @ApiResponse({ status: 200, description: 'Monthly trends retrieved successfully' })
  async getMonthlyTrends(@CurrentAgency() agencyId: string) {
    return this.analyticsService.getMonthlyTrends(agencyId);
  }

  @Get('performance')
  @ApiOperation({ summary: 'Get performance metrics' })
  @ApiResponse({ status: 200, description: 'Performance metrics retrieved successfully' })
  async getPerformance(@CurrentAgency() agencyId: string) {
    return this.analyticsService.getPerformance(agencyId);
  }
}
