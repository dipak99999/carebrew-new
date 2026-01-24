import {
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { DateRangeDto } from './dto/date-range.dto';
import { AnalyticsFilterDto } from './dto/analytics-filter.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@Controller('analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiTags('Analytics')
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @Roles('admin', 'analyst', 'claims_reviewer')
  @ApiOperation({
    summary: 'Get dashboard overview',
    description:
      'Retrieve real-time analytics dashboard with current metrics for claims, fraud, payments, and providers',
  })
  @ApiResponse({
    status: 200,
    description: 'Dashboard metrics retrieved successfully',
  })
  async getDashboard() {
    return await this.analyticsService.getDashboard();
  }

  @Get('claims-by-type')
  @Roles('admin', 'analyst', 'claims_reviewer')
  @ApiOperation({
    summary: 'Get claims grouped by type',
    description:
      'Retrieve claims statistics grouped by claim type (medical, surgical, pharmacy, etc.)',
  })
  @ApiResponse({
    status: 200,
    description: 'Claims by type retrieved successfully',
  })
  async getClaimsByType(@Query() dateRange: DateRangeDto) {
    return await this.analyticsService.getClaimsByType(dateRange);
  }

  @Get('claims-by-provider')
  @Roles('admin', 'analyst', 'claims_reviewer')
  @ApiOperation({
    summary: 'Get claims grouped by provider',
    description:
      'Retrieve claims statistics grouped by provider with approval rates and totals',
  })
  @ApiResponse({
    status: 200,
    description: 'Claims by provider retrieved successfully',
  })
  async getClaimsByProvider(@Query() dateRange: DateRangeDto) {
    return await this.analyticsService.getClaimsByProvider(dateRange);
  }

  @Get('processing-times')
  @Roles('admin', 'analyst', 'claims_reviewer')
  @ApiOperation({
    summary: 'Get average processing times',
    description:
      'Retrieve average processing times grouped by claim status (approved, rejected)',
  })
  @ApiResponse({
    status: 200,
    description: 'Processing times retrieved successfully',
  })
  async getProcessingTimes(@Query() dateRange: DateRangeDto) {
    return await this.analyticsService.getProcessingTimes(dateRange);
  }

  @Get('fraud-rates')
  @Roles('admin', 'analyst', 'claims_reviewer')
  @ApiOperation({
    summary: 'Get fraud detection rates',
    description:
      'Retrieve fraud detection rates over time grouped by risk level',
  })
  @ApiResponse({
    status: 200,
    description: 'Fraud rates retrieved successfully',
  })
  async getFraudRates(@Query() dateRange: DateRangeDto) {
    return await this.analyticsService.getFraudRates(dateRange);
  }

  @Get('approval-rates')
  @Roles('admin', 'analyst', 'claims_reviewer')
  @ApiOperation({
    summary: 'Get approval rates over time',
    description:
      'Retrieve daily approval and rejection rates for claims over a specified period',
  })
  @ApiResponse({
    status: 200,
    description: 'Approval rates retrieved successfully',
  })
  async getApprovalRates(@Query() dateRange: DateRangeDto) {
    return await this.analyticsService.getApprovalRates(dateRange);
  }

  @Get('financial-summary')
  @Roles('admin', 'analyst', 'claims_reviewer')
  @ApiOperation({
    summary: 'Get financial overview',
    description:
      'Retrieve financial summary including total claimed, approved, paid amounts and outstanding payments',
  })
  @ApiResponse({
    status: 200,
    description: 'Financial summary retrieved successfully',
  })
  async getFinancialSummary(@Query() dateRange: DateRangeDto) {
    return await this.analyticsService.getFinancialSummary(dateRange);
  }

  @Get('trends')
  @Roles('admin', 'analyst', 'claims_reviewer')
  @ApiOperation({
    summary: 'Get claims trends analysis',
    description:
      'Retrieve claims trends including daily submissions, week-over-week and month-over-month comparisons',
  })
  @ApiResponse({
    status: 200,
    description: 'Trends analysis retrieved successfully',
  })
  async getTrends() {
    return await this.analyticsService.getTrends();
  }

  @Post('generate-snapshot')
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Manually trigger snapshot generation',
    description:
      'Generate and save a daily analytics snapshot. Admin only. Typically runs automatically via cron.',
  })
  @ApiResponse({
    status: 200,
    description: 'Snapshot generated successfully',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Admin role required',
  })
  async generateSnapshot() {
    return await this.analyticsService.generateSnapshot();
  }
}
