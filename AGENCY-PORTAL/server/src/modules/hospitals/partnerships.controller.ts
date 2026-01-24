import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PartnershipsService } from './partnerships.service';
import { CreatePartnershipDto } from './dto/create-partnership.dto';
import { UpdatePartnershipDto } from './dto/update-partnership.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/roles.enum';

@ApiTags('Partnerships')
@ApiBearerAuth()
@Controller('partnerships')
export class PartnershipsController {
  constructor(private readonly partnershipsService: PartnershipsService) {}

  @Post()
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  @ApiOperation({ summary: 'Create new partnership (Owner/Operations Manager only)' })
  @ApiResponse({ status: 201, description: 'Partnership created successfully' })
  @ApiResponse({ status: 404, description: 'Hospital not found' })
  @ApiResponse({ status: 409, description: 'Partnership already exists' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async create(
    @CurrentAgency() agencyId: string,
    @CurrentUser() user: any,
    @Body() createDto: CreatePartnershipDto,
  ) {
    return this.partnershipsService.create(agencyId, user.id, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all partnerships' })
  @ApiResponse({ status: 200, description: 'Partnerships retrieved successfully' })
  async findAll(@CurrentAgency() agencyId: string) {
    return this.partnershipsService.findAll(agencyId);
  }

  @Get('active')
  @ApiOperation({ summary: 'Get active partnerships' })
  @ApiResponse({ status: 200, description: 'Active partnerships retrieved successfully' })
  async getActive(@CurrentAgency() agencyId: string) {
    return this.partnershipsService.getActivePartnerships(agencyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get partnership details' })
  @ApiResponse({ status: 200, description: 'Partnership retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Partnership not found' })
  async findOne(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
  ) {
    return this.partnershipsService.findOne(agencyId, id);
  }

  @Patch(':id')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  @ApiOperation({ summary: 'Update partnership terms (Owner/Operations Manager only)' })
  @ApiResponse({ status: 200, description: 'Partnership updated successfully' })
  @ApiResponse({ status: 404, description: 'Partnership not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async update(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @Body() updateDto: UpdatePartnershipDto,
  ) {
    return this.partnershipsService.update(agencyId, id, updateDto);
  }

  @Get(':id/performance')
  @ApiOperation({ summary: 'Get partnership performance metrics' })
  @ApiResponse({ status: 200, description: 'Performance metrics retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Partnership not found' })
  async getPerformance(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
  ) {
    return this.partnershipsService.getPerformance(agencyId, id);
  }

  @Patch(':id/approve')
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Approve partnership (Owner only)' })
  @ApiResponse({ status: 200, description: 'Partnership approved successfully' })
  @ApiResponse({ status: 404, description: 'Partnership not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async approve(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.partnershipsService.approve(agencyId, id, user.id);
  }

  @Patch(':id/suspend')
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Suspend partnership (Owner only)' })
  @ApiResponse({ status: 200, description: 'Partnership suspended successfully' })
  @ApiResponse({ status: 404, description: 'Partnership not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async suspend(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.partnershipsService.suspend(agencyId, id);
  }

  @Patch(':id/terminate')
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Terminate partnership (Owner only)' })
  @ApiResponse({ status: 200, description: 'Partnership terminated successfully' })
  @ApiResponse({ status: 404, description: 'Partnership not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async terminate(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.partnershipsService.terminate(agencyId, id);
  }

  @Get('hospital/:hospitalId')
  @ApiOperation({ summary: 'Get partnership by hospital ID' })
  @ApiResponse({ status: 200, description: 'Partnership retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Partnership not found' })
  async findByHospital(
    @CurrentAgency() agencyId: string,
    @Param('hospitalId') hospitalId: string,
  ) {
    return this.partnershipsService.findByHospital(agencyId, hospitalId);
  }
}
