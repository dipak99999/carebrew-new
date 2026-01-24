import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TreatmentRequestsService } from './treatment-requests.service';
import { CreateTreatmentRequestDto } from './dto/create-treatment-request.dto';
import { UpdateTreatmentRequestDto } from './dto/update-treatment-request.dto';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/roles.enum';
import { TreatmentRequestStatus } from './entities/treatment-request.entity';

@ApiTags('Treatment Requests')
@ApiBearerAuth()
@Controller('treatment-requests')
export class TreatmentRequestsController {
  constructor(
    private readonly treatmentRequestsService: TreatmentRequestsService,
  ) {}

  @Post()
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.PATIENT_COORDINATOR)
  @ApiOperation({ summary: 'Create new treatment request' })
  @ApiResponse({
    status: 201,
    description: 'Treatment request created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async create(
    @CurrentAgency() agencyId: string,
    @Body() createDto: CreateTreatmentRequestDto,
  ) {
    return this.treatmentRequestsService.create(agencyId, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all treatment requests' })
  @ApiResponse({
    status: 200,
    description: 'Treatment requests retrieved successfully',
  })
  async findAll(
    @CurrentAgency() agencyId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('status') status?: TreatmentRequestStatus,
    @Query('patientId') patientId?: string,
    @Query('hospitalId') hospitalId?: string,
    @Query('coordinatorId') coordinatorId?: string,
  ) {
    return this.treatmentRequestsService.findAll(agencyId, {
      page,
      limit,
      search,
      status,
      patientId,
      hospitalId,
      coordinatorId,
    });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get treatment request statistics' })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
  })
  async getStats(@CurrentAgency() agencyId: string) {
    return this.treatmentRequestsService.getStats(agencyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get treatment request details' })
  @ApiResponse({
    status: 200,
    description: 'Treatment request retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Treatment request not found' })
  async findOne(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.treatmentRequestsService.findOne(agencyId, id);
  }

  @Patch(':id')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.PATIENT_COORDINATOR)
  @ApiOperation({ summary: 'Update treatment request' })
  @ApiResponse({
    status: 200,
    description: 'Treatment request updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Treatment request not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async update(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @Body() updateDto: UpdateTreatmentRequestDto,
  ) {
    return this.treatmentRequestsService.update(agencyId, id, updateDto);
  }

  @Delete(':id')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  @ApiOperation({
    summary: 'Delete treatment request (Owner/Operations Manager only)',
  })
  @ApiResponse({
    status: 200,
    description: 'Treatment request deleted successfully',
  })
  @ApiResponse({ status: 404, description: 'Treatment request not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async remove(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    await this.treatmentRequestsService.remove(agencyId, id);
    return { message: 'Treatment request deleted successfully' };
  }

  @Post(':id/send')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.PATIENT_COORDINATOR)
  @ApiOperation({ summary: 'Send treatment request to hospital' })
  @ApiResponse({
    status: 200,
    description: 'Treatment request sent successfully',
  })
  @ApiResponse({ status: 404, description: 'Treatment request not found' })
  @ApiResponse({ status: 400, description: 'Invalid status for sending' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async send(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.treatmentRequestsService.send(agencyId, id);
  }

  @Post(':id/cancel')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.PATIENT_COORDINATOR)
  @ApiOperation({ summary: 'Cancel treatment request' })
  @ApiResponse({
    status: 200,
    description: 'Treatment request cancelled successfully',
  })
  @ApiResponse({ status: 404, description: 'Treatment request not found' })
  @ApiResponse({ status: 400, description: 'Cannot cancel this request' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async cancel(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.treatmentRequestsService.cancel(agencyId, id);
  }

  @Post(':id/mark-viewed')
  @ApiOperation({ summary: 'Mark treatment request as viewed' })
  @ApiResponse({
    status: 200,
    description: 'Treatment request marked as viewed',
  })
  @ApiResponse({ status: 404, description: 'Treatment request not found' })
  async markAsViewed(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
  ) {
    return this.treatmentRequestsService.markAsViewed(agencyId, id);
  }
}
