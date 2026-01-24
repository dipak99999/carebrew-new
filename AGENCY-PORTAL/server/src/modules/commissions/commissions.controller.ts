import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CommissionsService } from './commissions.service';
import { CalculateCommissionDto } from './dto/calculate-commission.dto';
import { ApproveCommissionDto } from './dto/approve-commission.dto';
import { MarkPaidDto } from './dto/mark-paid.dto';
import { QueryCommissionsDto } from './dto/query-commissions.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/roles.enum';

@ApiTags('Commissions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('commissions')
export class CommissionsController {
  constructor(private readonly commissionsService: CommissionsService) {}

  @Post('calculate')
  @ApiOperation({ summary: 'Calculate and create a commission record' })
  @ApiResponse({ status: 201, description: 'Commission calculated and created successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  create(
    @Body() calculateDto: CalculateCommissionDto,
    @CurrentAgency() agencyId: string,
  ) {
    return this.commissionsService.create(calculateDto, agencyId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all commission records with filters' })
  @ApiResponse({ status: 200, description: 'Commission records retrieved successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  findAll(@Query() queryDto: QueryCommissionsDto, @CurrentAgency() agencyId: string) {
    return this.commissionsService.findAll(queryDto, agencyId);
  }

  @Get('pending')
  @ApiOperation({ summary: 'Get all pending commission records' })
  @ApiResponse({ status: 200, description: 'Pending commissions retrieved successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  getPending(@CurrentAgency() agencyId: string) {
    return this.commissionsService.getPending(agencyId);
  }

  @Get('hospital/:hospitalId')
  @ApiOperation({ summary: 'Get all commission records for a hospital' })
  @ApiResponse({ status: 200, description: 'Hospital commissions retrieved successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  getByHospital(
    @Param('hospitalId') hospitalId: string,
    @CurrentAgency() agencyId: string,
  ) {
    return this.commissionsService.getByHospital(hospitalId, agencyId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get commission statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  getStats(@CurrentAgency() agencyId: string) {
    return this.commissionsService.getStats(agencyId);
  }

  @Get('trends')
  @ApiOperation({ summary: 'Get monthly commission trends' })
  @ApiResponse({ status: 200, description: 'Trends retrieved successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  getMonthlyTrends(@CurrentAgency() agencyId: string) {
    return this.commissionsService.getMonthlyTrends(agencyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get commission record by ID' })
  @ApiResponse({ status: 200, description: 'Commission record retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Commission record not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  findOne(@Param('id') id: string, @CurrentAgency() agencyId: string) {
    return this.commissionsService.findOne(id, agencyId);
  }

  @Post(':id/approve')
  @ApiOperation({ summary: 'Approve a commission record' })
  @ApiResponse({ status: 200, description: 'Commission approved successfully' })
  @ApiResponse({ status: 404, description: 'Commission record not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  approve(
    @Param('id') id: string,
    @Body() approveDto: ApproveCommissionDto,
    @CurrentAgency() agencyId: string,
    @CurrentUser() user: any,
  ) {
    return this.commissionsService.approve(id, approveDto, agencyId, user.id);
  }

  @Post(':id/mark-paid')
  @ApiOperation({ summary: 'Mark commission as paid' })
  @ApiResponse({ status: 200, description: 'Commission marked as paid successfully' })
  @ApiResponse({ status: 404, description: 'Commission record not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  markPaid(
    @Param('id') id: string,
    @Body() markPaidDto: MarkPaidDto,
    @CurrentAgency() agencyId: string,
  ) {
    return this.commissionsService.markPaid(id, markPaidDto, agencyId);
  }
}
