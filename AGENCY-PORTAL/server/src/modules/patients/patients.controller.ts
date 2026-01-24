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
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { UpdateJourneyStatusDto } from './dto/update-journey-status.dto';
import { AssignCoordinatorDto } from './dto/assign-coordinator.dto';
import { QueryPatientsDto } from './dto/query-patients.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/roles.enum';

@ApiTags('Patients')
@ApiBearerAuth()
@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
  )
  @ApiOperation({ summary: 'Create new patient' })
  @ApiResponse({ status: 201, description: 'Patient created successfully' })
  @ApiResponse({ status: 400, description: 'Email already registered' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async create(
    @CurrentAgency() agencyId: string,
    @Body() createPatientDto: CreatePatientDto,
  ) {
    return this.patientsService.create(agencyId, createPatientDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all patients' })
  @ApiResponse({ status: 200, description: 'Patients retrieved successfully' })
  async findAll(
    @CurrentAgency() agencyId: string,
    @Query() queryDto: QueryPatientsDto,
  ) {
    return this.patientsService.findAll(agencyId, queryDto);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get patient statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  async getStats(@CurrentAgency() agencyId: string) {
    return this.patientsService.getStats(agencyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get patient details' })
  @ApiResponse({ status: 200, description: 'Patient retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  async findOne(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.patientsService.findOne(agencyId, id);
  }

  @Patch(':id')
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
  )
  @ApiOperation({ summary: 'Update patient' })
  @ApiResponse({ status: 200, description: 'Patient updated successfully' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async update(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @Body() updatePatientDto: UpdatePatientDto,
  ) {
    return this.patientsService.update(agencyId, id, updatePatientDto);
  }

  @Delete(':id')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  @ApiOperation({ summary: 'Delete patient (Owner/Operations Manager only)' })
  @ApiResponse({ status: 200, description: 'Patient deleted successfully' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async remove(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    await this.patientsService.remove(agencyId, id);
    return { message: 'Patient deleted successfully' };
  }

  @Patch(':id/journey-status')
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
  )
  @ApiOperation({ summary: 'Update patient journey status' })
  @ApiResponse({ status: 200, description: 'Journey status updated successfully' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async updateJourneyStatus(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateDto: UpdateJourneyStatusDto,
  ) {
    return this.patientsService.updateJourneyStatus(
      agencyId,
      id,
      user.id,
      updateDto,
    );
  }

  @Get(':id/journey-history')
  @ApiOperation({ summary: 'Get patient journey history' })
  @ApiResponse({ status: 200, description: 'Journey history retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  async getJourneyHistory(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
  ) {
    return this.patientsService.getJourneyHistory(agencyId, id);
  }

  @Patch(':id/assign-coordinator')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  @ApiOperation({ summary: 'Assign coordinator to patient (Owner/Operations Manager only)' })
  @ApiResponse({ status: 200, description: 'Coordinator assigned successfully' })
  @ApiResponse({ status: 404, description: 'Patient or coordinator not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async assignCoordinator(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @Body() assignDto: AssignCoordinatorDto,
  ) {
    return this.patientsService.assignCoordinator(agencyId, id, assignDto);
  }

  @Get(':id/timeline')
  @ApiOperation({ summary: 'Get patient activity timeline' })
  @ApiResponse({ status: 200, description: 'Timeline retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  async getTimeline(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
  ) {
    return this.patientsService.getPatientTimeline(agencyId, id);
  }
}
