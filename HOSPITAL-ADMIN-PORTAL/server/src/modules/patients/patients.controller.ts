import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Put,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { PatientsService } from './patients.service';
import { JourneyService } from './journey.service';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import {
  CreatePatientDto,
  UpdatePatientDto,
  PatientFilterDto,
  UpdateJourneyStageDto,
  AssignDoctorDto,
  AssignNurseDto,
} from './dto';

@ApiTags('Patients')
@ApiBearerAuth()
@Controller('patients')
export class PatientsController {
  constructor(
    private readonly patientsService: PatientsService,
    private readonly journeyService: JourneyService,
  ) {}

  @Post()
  @RequirePermissions('patients.create')
  @ApiOperation({
    summary: 'Create a new patient',
    description:
      'Creates a new patient record with auto-generated patient number (PAT-YYYY-NNNNNN) and initial journey stage',
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Patient created successfully',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Patient with email already exists',
  })
  async create(
    @Body() createPatientDto: CreatePatientDto,
    @Request() req: any,
  ) {
    const userId = req.user?.id;
    return await this.patientsService.create(createPatientDto, userId);
  }

  @Get()
  @RequirePermissions('patients.read')
  @ApiOperation({
    summary: 'List all patients',
    description:
      'Get a paginated list of patients with advanced filtering options including full-text search',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Patients retrieved successfully',
  })
  async findAll(@Query() filterDto: PatientFilterDto) {
    return await this.patientsService.findAll(filterDto);
  }

  @Get('stats')
  @RequirePermissions('patients.read')
  @ApiOperation({
    summary: 'Get patient statistics',
    description:
      'Get comprehensive patient statistics including distribution by stage, status, source, priority, and demographics',
  })
  @ApiQuery({
    name: 'dateFrom',
    required: false,
    description: 'Filter statistics from this date',
  })
  @ApiQuery({
    name: 'dateTo',
    required: false,
    description: 'Filter statistics to this date',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Statistics retrieved successfully',
  })
  async getStatistics(
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    return await this.patientsService.getStatistics({ dateFrom, dateTo });
  }

  @Get('search')
  @RequirePermissions('patients.read')
  @ApiOperation({
    summary: 'Search patients',
    description: 'Quick search for patients by name, email, or patient number',
  })
  @ApiQuery({
    name: 'q',
    required: true,
    description: 'Search query',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Maximum number of results',
    example: 10,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Search results retrieved successfully',
  })
  async search(@Query('q') query: string, @Query('limit') limit?: number) {
    return await this.patientsService.search(query, limit ? +limit : 10);
  }

  @Get(':id')
  @RequirePermissions('patients.read')
  @ApiOperation({
    summary: 'Get patient details',
    description:
      'Get detailed information about a specific patient including assigned doctor and nurse',
  })
  @ApiParam({
    name: 'id',
    description: 'Patient ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Patient retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Patient not found',
  })
  async findOne(@Param('id') id: string) {
    return await this.patientsService.findOne(id);
  }

  @Put(':id')
  @RequirePermissions('patients.update')
  @ApiOperation({
    summary: 'Update patient details',
    description: 'Update patient information and automatically update last contact date',
  })
  @ApiParam({
    name: 'id',
    description: 'Patient ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Patient updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Patient not found',
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: 'Email already exists',
  })
  async update(
    @Param('id') id: string,
    @Body() updatePatientDto: UpdatePatientDto,
  ) {
    return await this.patientsService.update(id, updatePatientDto);
  }

  @Delete(':id')
  @RequirePermissions('patients.delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete patient',
    description: 'Soft delete a patient record',
  })
  @ApiParam({
    name: 'id',
    description: 'Patient ID',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Patient deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Patient not found',
  })
  async remove(@Param('id') id: string) {
    await this.patientsService.remove(id);
  }

  @Patch(':id/assign-doctor')
  @RequirePermissions('patients.update')
  @ApiOperation({
    summary: 'Assign doctor to patient',
    description:
      'Assign a doctor to a patient and create a journey record for the assignment',
  })
  @ApiParam({
    name: 'id',
    description: 'Patient ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Doctor assigned successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Patient or doctor not found',
  })
  async assignDoctor(
    @Param('id') id: string,
    @Body() assignDoctorDto: AssignDoctorDto,
    @Request() req: any,
  ) {
    const userId = req.user?.id;
    return await this.patientsService.assignDoctor(id, assignDoctorDto, userId);
  }

  @Patch(':id/assign-nurse')
  @RequirePermissions('patients.update')
  @ApiOperation({
    summary: 'Assign nurse to patient',
    description:
      'Assign a nurse to a patient and create a journey record for the assignment',
  })
  @ApiParam({
    name: 'id',
    description: 'Patient ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Nurse assigned successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Patient or nurse not found',
  })
  async assignNurse(
    @Param('id') id: string,
    @Body() assignNurseDto: AssignNurseDto,
    @Request() req: any,
  ) {
    const userId = req.user?.id;
    return await this.patientsService.assignNurse(
      id,
      assignNurseDto.nurseId,
      assignNurseDto.notes,
      userId,
    );
  }

  @Patch(':id/stage')
  @RequirePermissions('patients.update')
  @ApiOperation({
    summary: 'Update patient journey stage',
    description:
      'Update the patient journey stage and create a new journey record with automatic timestamping',
  })
  @ApiParam({
    name: 'id',
    description: 'Patient ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Journey stage updated successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Patient not found',
  })
  async updateStage(
    @Param('id') id: string,
    @Body() updateJourneyStageDto: UpdateJourneyStageDto,
    @Request() req: any,
  ) {
    const userId = req.user?.id;
    return await this.patientsService.updateStage(
      id,
      updateJourneyStageDto,
      userId,
    );
  }

  @Get(':id/journey')
  @RequirePermissions('patients.read')
  @ApiOperation({
    summary: 'Get patient journey timeline',
    description:
      'Get complete patient journey timeline with all stage transitions and statistics',
  })
  @ApiParam({
    name: 'id',
    description: 'Patient ID',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Number of journey records to return',
    example: 20,
  })
  @ApiQuery({
    name: 'offset',
    required: false,
    description: 'Number of records to skip',
    example: 0,
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Journey timeline retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Patient not found',
  })
  async getJourney(
    @Param('id') id: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    return await this.patientsService.getTimeline(id, {
      limit: limit ? +limit : undefined,
      offset: offset ? +offset : undefined,
    });
  }

  @Get(':id/treatments')
  @RequirePermissions('patients.read', 'treatments.read')
  @ApiOperation({
    summary: 'Get patient treatments',
    description: 'Get all treatments associated with this patient',
  })
  @ApiParam({
    name: 'id',
    description: 'Patient ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Treatments retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Patient not found',
  })
  async getTreatments(@Param('id') id: string) {
    // This would be implemented when the treatments module is created
    // For now, return a placeholder
    return {
      message: 'Treatments endpoint will be implemented with Treatments module',
      patientId: id,
      treatments: [],
    };
  }

  @Get(':id/invoices')
  @RequirePermissions('patients.read', 'billing.read')
  @ApiOperation({
    summary: 'Get patient invoices',
    description: 'Get all invoices associated with this patient',
  })
  @ApiParam({
    name: 'id',
    description: 'Patient ID',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Invoices retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Patient not found',
  })
  async getInvoices(@Param('id') id: string) {
    // This would be implemented when the billing module is created
    // For now, return a placeholder
    return {
      message: 'Invoices endpoint will be implemented with Billing module',
      patientId: id,
      invoices: [],
    };
  }

  @Patch(':id/contact')
  @RequirePermissions('patients.update')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Update last contact date',
    description: 'Update the last contact date for a patient',
  })
  @ApiParam({
    name: 'id',
    description: 'Patient ID',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Contact date updated successfully',
  })
  async updateContactDate(@Param('id') id: string) {
    await this.patientsService.updateContactDate(id);
  }
}
