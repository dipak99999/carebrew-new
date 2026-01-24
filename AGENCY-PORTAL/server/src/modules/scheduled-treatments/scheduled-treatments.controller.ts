import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ScheduledTreatmentsService } from './scheduled-treatments.service';
import { CreateScheduledTreatmentDto } from './dto/create-scheduled-treatment.dto';
import { UpdateScheduledTreatmentDto } from './dto/update-scheduled-treatment.dto';
import { UpdateChecklistDto } from './dto/update-checklist.dto';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/roles.enum';
import { ScheduledTreatmentStatus } from './entities/scheduled-treatment.entity';

@ApiTags('Scheduled Treatments')
@ApiBearerAuth()
@Controller('scheduled-treatments')
export class ScheduledTreatmentsController {
  constructor(
    private readonly scheduledTreatmentsService: ScheduledTreatmentsService,
  ) {}

  @Post()
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.PATIENT_COORDINATOR)
  @ApiOperation({ summary: 'Create new scheduled treatment' })
  @ApiResponse({
    status: 201,
    description: 'Scheduled treatment created successfully',
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async create(
    @CurrentAgency() agencyId: string,
    @Body() createDto: CreateScheduledTreatmentDto,
  ) {
    return this.scheduledTreatmentsService.create(agencyId, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all scheduled treatments' })
  @ApiResponse({
    status: 200,
    description: 'Scheduled treatments retrieved successfully',
  })
  async findAll(
    @CurrentAgency() agencyId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('status') status?: ScheduledTreatmentStatus,
    @Query('patientId') patientId?: string,
    @Query('hospitalId') hospitalId?: string,
    @Query('coordinatorId') coordinatorId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.scheduledTreatmentsService.findAll(agencyId, {
      page,
      limit,
      search,
      status,
      patientId,
      hospitalId,
      coordinatorId,
      startDate,
      endDate,
    });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get scheduled treatment statistics' })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
  })
  async getStats(@CurrentAgency() agencyId: string) {
    return this.scheduledTreatmentsService.getStats(agencyId);
  }

  @Get('upcoming')
  @ApiOperation({ summary: 'Get upcoming treatments' })
  @ApiResponse({
    status: 200,
    description: 'Upcoming treatments retrieved successfully',
  })
  async getUpcoming(
    @CurrentAgency() agencyId: string,
    @Query('days') days?: number,
  ) {
    return this.scheduledTreatmentsService.getUpcoming(
      agencyId,
      days ? parseInt(days.toString()) : 30,
    );
  }

  @Get('calendar')
  @ApiOperation({ summary: 'Get calendar view of treatments' })
  @ApiResponse({
    status: 200,
    description: 'Calendar data retrieved successfully',
  })
  async getCalendar(
    @CurrentAgency() agencyId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.scheduledTreatmentsService.getCalendar(
      agencyId,
      startDate,
      endDate,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get scheduled treatment details' })
  @ApiResponse({
    status: 200,
    description: 'Scheduled treatment retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Scheduled treatment not found' })
  async findOne(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.scheduledTreatmentsService.findOne(agencyId, id);
  }

  @Patch(':id')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.PATIENT_COORDINATOR)
  @ApiOperation({ summary: 'Update scheduled treatment' })
  @ApiResponse({
    status: 200,
    description: 'Scheduled treatment updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Scheduled treatment not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async update(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @Body() updateDto: UpdateScheduledTreatmentDto,
  ) {
    return this.scheduledTreatmentsService.update(agencyId, id, updateDto);
  }

  @Patch(':id/status')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.PATIENT_COORDINATOR)
  @ApiOperation({ summary: 'Update scheduled treatment status' })
  @ApiResponse({
    status: 200,
    description: 'Status updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Scheduled treatment not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async updateStatus(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @Body('status') status: ScheduledTreatmentStatus,
  ) {
    return this.scheduledTreatmentsService.updateStatus(agencyId, id, status);
  }

  @Patch(':id/checklist')
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
    Role.TRAVEL_COORDINATOR,
  )
  @ApiOperation({ summary: 'Update treatment checklist' })
  @ApiResponse({
    status: 200,
    description: 'Checklist updated successfully',
  })
  @ApiResponse({ status: 404, description: 'Scheduled treatment not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async updateChecklist(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @Body() updateChecklistDto: UpdateChecklistDto,
  ) {
    return this.scheduledTreatmentsService.updateChecklist(
      agencyId,
      id,
      updateChecklistDto,
    );
  }
}
