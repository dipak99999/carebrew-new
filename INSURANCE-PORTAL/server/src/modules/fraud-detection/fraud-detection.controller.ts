import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { FraudDetectionService } from './fraud-detection.service';
import {
  FilterFraudAlertsDto,
  InvestigateAlertDto,
  ResolveAlertDto,
} from './dto';
import { FraudAlert } from './entities/fraud-alert.entity';

// Note: JwtAuthGuard and RolesGuard should be imported from common/guards
// For now, using placeholder decorators - update imports based on your auth setup
// import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
// import { RolesGuard } from '../../common/guards/roles.guard';
// import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Fraud Detection')
@ApiBearerAuth()
// @UseGuards(JwtAuthGuard, RolesGuard)
@Controller('fraud-detection')
export class FraudDetectionController {
  constructor(private readonly fraudDetectionService: FraudDetectionService) {}

  @Get('alerts')
  @ApiOperation({ summary: 'Get all fraud alerts with filters' })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated list of fraud alerts',
    type: [FraudAlert],
  })
  // @Roles('admin', 'claims_reviewer', 'analyst')
  async getAllAlerts(@Query() filters: FilterFraudAlertsDto) {
    return this.fraudDetectionService.getAllAlerts(filters);
  }

  @Get('alerts/:id')
  @ApiOperation({ summary: 'Get fraud alert details by ID' })
  @ApiParam({
    name: 'id',
    description: 'Fraud alert UUID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns fraud alert details',
    type: FraudAlert,
  })
  @ApiResponse({
    status: 404,
    description: 'Fraud alert not found',
  })
  // @Roles('admin', 'claims_reviewer', 'analyst')
  async getAlert(@Param('id') id: string) {
    return this.fraudDetectionService.getAlert(id);
  }

  @Get('risk-score/:claimId')
  @ApiOperation({ summary: 'Get risk score for a claim' })
  @ApiParam({
    name: 'claimId',
    description: 'Claim UUID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns risk score and level',
    schema: {
      example: {
        claimId: '123e4567-e89b-12d3-a456-426614174000',
        riskScore: 75.5,
        riskLevel: 'high',
        hasAlert: true,
      },
    },
  })
  // @Roles('admin', 'claims_reviewer', 'analyst')
  async getRiskScore(@Param('claimId') claimId: string) {
    return this.fraudDetectionService.getRiskScore(claimId);
  }

  @Post('scan/:claimId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Manually trigger fraud scan for a claim' })
  @ApiParam({
    name: 'claimId',
    description: 'Claim UUID to scan',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: 'Fraud scan completed successfully',
    type: FraudAlert,
  })
  @ApiResponse({
    status: 404,
    description: 'Claim not found',
  })
  // @Roles('admin', 'claims_reviewer', 'analyst')
  async scanClaim(@Param('claimId') claimId: string) {
    return this.fraudDetectionService.scanClaim(claimId);
  }

  @Post('alerts/:id/investigate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start investigation on a fraud alert' })
  @ApiParam({
    name: 'id',
    description: 'Fraud alert UUID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: 'Investigation started successfully',
    type: FraudAlert,
  })
  @ApiResponse({
    status: 404,
    description: 'Fraud alert not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Alert is not in pending status',
  })
  // @Roles('admin', 'claims_reviewer', 'analyst')
  async investigateAlert(
    @Param('id') id: string,
    @Body() dto: InvestigateAlertDto,
    @Request() req: any,
  ) {
    // Extract user ID from request (assumes JWT auth sets req.user)
    const userId = req.user?.id || req.user?.userId;
    return this.fraudDetectionService.investigateAlert(id, userId, dto.notes);
  }

  @Post('alerts/:id/resolve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resolve a fraud alert investigation' })
  @ApiParam({
    name: 'id',
    description: 'Fraud alert UUID',
    type: 'string',
  })
  @ApiResponse({
    status: 200,
    description: 'Alert resolved successfully',
    type: FraudAlert,
  })
  @ApiResponse({
    status: 404,
    description: 'Fraud alert not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Alert cannot be resolved',
  })
  // @Roles('admin', 'claims_reviewer', 'analyst')
  async resolveAlert(
    @Param('id') id: string,
    @Body() dto: ResolveAlertDto,
    @Request() req: any,
  ) {
    // Extract user ID from request (assumes JWT auth sets req.user)
    const userId = req.user?.id || req.user?.userId;
    return this.fraudDetectionService.resolveAlert(
      id,
      userId,
      dto.resolution,
      dto.isFraudulent,
    );
  }

  @Get('patterns')
  @ApiOperation({ summary: 'Get fraud patterns analysis' })
  @ApiResponse({
    status: 200,
    description: 'Returns aggregated fraud patterns',
    schema: {
      example: {
        byProvider: [
          {
            providerName: 'City Hospital',
            providerId: '123',
            alertCount: 15,
            avgRiskScore: 68.5,
          },
        ],
        byProcedure: [
          {
            procedure: 'MRI Scan',
            alertCount: 10,
            avgRiskScore: 72.3,
          },
        ],
        byDetectionType: [
          {
            detectionType: 'billing_anomaly',
            count: 25,
          },
        ],
        recentTrends: [
          {
            date: '2024-01-15',
            count: 5,
            avgScore: 65.2,
          },
        ],
        summary: {
          totalAlerts: 100,
          pendingAlerts: 25,
          resolvedAlerts: 50,
          confirmedFraud: 20,
          falsePositives: 30,
          averageRiskScore: 55.7,
          highRiskAlerts: 15,
        },
      },
    },
  })
  // @Roles('admin', 'analyst')
  async getPatterns() {
    return this.fraudDetectionService.getPatterns();
  }
}
