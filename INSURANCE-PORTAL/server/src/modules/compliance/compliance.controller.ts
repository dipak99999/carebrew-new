import { Controller, Get, Post, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { ComplianceService } from './compliance.service';
import { ComplianceCheck, ComplianceType } from './entities/compliance-check.entity';
import { QueryComplianceCheckDto } from './dto/query-compliance-check.dto';
import { RunCheckDto } from './dto/run-check.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Compliance')
@ApiBearerAuth()
@Controller('compliance')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
export class ComplianceController {
  constructor(private readonly complianceService: ComplianceService) {}

  @Get('checks')
  @ApiOperation({ summary: 'List all compliance checks' })
  @ApiResponse({ status: 200, description: 'Returns paginated compliance checks' })
  async findAll(@Query() query: QueryComplianceCheckDto) {
    return await this.complianceService.findAll(query);
  }

  @Post('run/:entityType/:entityId')
  @ApiOperation({ summary: 'Run compliance check on entity' })
  @ApiParam({ name: 'entityType', example: 'claim' })
  @ApiParam({ name: 'entityId', example: 'uuid' })
  @ApiResponse({ status: 201, description: 'Compliance check completed', type: ComplianceCheck })
  async runCheck(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @Body() body: RunCheckDto,
    @CurrentUser() user: any,
  ) {
    return await this.complianceService.runCheck(
      entityType,
      entityId,
      body.checkType,
      user.id,
    );
  }

  @Get('reports/:type')
  @ApiOperation({ summary: 'Get compliance report by type' })
  @ApiParam({ name: 'type', enum: ComplianceType })
  @ApiResponse({ status: 200, description: 'Returns compliance report' })
  async getReport(@Param('type') type: ComplianceType) {
    return await this.complianceService.generateReport(type);
  }

  @Post('verify-hipaa/:claimId')
  @ApiOperation({ summary: 'Run HIPAA compliance check on claim' })
  @ApiParam({ name: 'claimId', example: 'uuid' })
  @ApiResponse({ status: 201, description: 'HIPAA check completed', type: ComplianceCheck })
  async verifyHIPAA(@Param('claimId') claimId: string, @CurrentUser() user: any) {
    return await this.complianceService.runCheck(
      'claim',
      claimId,
      ComplianceType.HIPAA,
      user.id,
    );
  }

  @Post('verify-soc2')
  @ApiOperation({ summary: 'Run SOC2 compliance check' })
  @ApiResponse({ status: 201, description: 'SOC2 check completed', type: ComplianceCheck })
  async verifySOC2(@CurrentUser() user: any) {
    // For SOC2, we check the system as a whole, so use a placeholder entity
    return await this.complianceService.runCheck(
      'system',
      'global',
      ComplianceType.SOC2,
      user.id,
    );
  }

  @Get('violations')
  @ApiOperation({ summary: 'Get all non-compliant checks' })
  @ApiResponse({ status: 200, description: 'Returns all violations', type: [ComplianceCheck] })
  async getViolations() {
    return await this.complianceService.getViolations();
  }
}
