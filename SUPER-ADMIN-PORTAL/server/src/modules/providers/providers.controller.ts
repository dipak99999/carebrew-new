import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { ProvidersService } from './providers.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { AdminRole } from '../../common/types/admin-role.enum';
import { ProviderQueryDto } from './dto/provider-query.dto';
import { VerifyProviderDto } from './dto/verify-provider.dto';
import { ApproveProviderDto } from './dto/approve-provider.dto';
import { RejectProviderDto } from './dto/reject-provider.dto';
import { UpdateProviderStatusDto } from './dto/update-provider-status.dto';

@ApiTags('Providers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('providers')
export class ProvidersController {
  constructor(private readonly providersService: ProvidersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all providers with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'List of providers' })
  async findAll(
    @Query() query: ProviderQueryDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.providersService.findAll(query, adminId);
  }

  @Get('pending')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Get pending provider approvals' })
  @ApiResponse({ status: 200, description: 'Pending providers' })
  async findPending(@CurrentAdmin('id') adminId: string) {
    return this.providersService.findPending(adminId);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get provider statistics' })
  @ApiResponse({ status: 200, description: 'Provider statistics' })
  async getStatistics(@CurrentAdmin('id') adminId: string) {
    return this.providersService.getStatistics(adminId);
  }

  @Post('export')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Export providers data' })
  @ApiResponse({ status: 200, description: 'Exported providers data' })
  async export(
    @Body() query: ProviderQueryDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.providersService.export(query, adminId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get provider details by ID' })
  @ApiResponse({ status: 200, description: 'Provider details' })
  @ApiResponse({ status: 404, description: 'Provider not found' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.providersService.findOne(id, adminId);
  }

  @Get(':id/treatments')
  @ApiOperation({ summary: "Get provider's treatments" })
  @ApiResponse({ status: 200, description: 'Provider treatments' })
  async getProviderTreatments(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.providersService.getProviderTreatments(id, adminId);
  }

  @Get(':id/performance')
  @ApiOperation({ summary: 'Get provider performance metrics' })
  @ApiResponse({ status: 200, description: 'Performance metrics' })
  async getPerformanceMetrics(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.providersService.getPerformanceMetrics(id, adminId);
  }

  @Post(':id/approve')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Approve provider registration (Super Admin/Admin only)' })
  @ApiResponse({ status: 200, description: 'Provider approved' })
  @ApiResponse({ status: 404, description: 'Provider not found' })
  async approveProvider(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() approveDto: ApproveProviderDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.providersService.approveProvider(id, approveDto, adminId);
  }

  @Post(':id/reject')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Reject provider registration (Super Admin/Admin only)' })
  @ApiResponse({ status: 200, description: 'Provider rejected' })
  @ApiResponse({ status: 404, description: 'Provider not found' })
  async rejectProvider(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() rejectDto: RejectProviderDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.providersService.rejectProvider(id, rejectDto, adminId);
  }

  @Patch(':id/verify')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Verify provider credentials (Super Admin/Admin only)' })
  @ApiResponse({ status: 200, description: 'Provider verification updated' })
  @ApiResponse({ status: 404, description: 'Provider not found' })
  async verifyProvider(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() verifyDto: VerifyProviderDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.providersService.verifyProvider(id, verifyDto, adminId);
  }

  @Patch(':id/status')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Update provider status (Super Admin/Admin only)' })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  @ApiResponse({ status: 404, description: 'Provider not found' })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStatusDto: UpdateProviderStatusDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.providersService.updateStatus(id, updateStatusDto, adminId);
  }
}
