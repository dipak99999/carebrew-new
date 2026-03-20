import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { DoctorsService } from './doctors.service';
import { CreateDoctorDto } from './dto/create-doctor.dto';
import { UpdateDoctorDto } from './dto/update-doctor.dto';
import { VerifyDoctorDto } from './dto/verify-doctor.dto';
import { DoctorFilterDto } from './dto/doctor-filter.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';
import { InviteDoctorDto } from './dto/invite-doctor.dto';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

@ApiTags('Doctors')
@Controller('doctors')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Post()
  @RequirePermissions('doctors.create')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create new doctor',
    description: 'Create a new doctor profile linked to a user account. Requires doctors.create permission.',
  })
  @ApiResponse({
    status: 201,
    description: 'Doctor created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation failed or invalid data',
  })
  @ApiResponse({
    status: 404,
    description: 'User or Hospital not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict - doctor profile or license number already exists',
  })
  async create(@Body() createDoctorDto: CreateDoctorDto) {
    return await this.doctorsService.create(createDoctorDto);
  }

  @Post('invite')
  @RequirePermissions('doctors.create')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Invite a doctor',
    description: 'Send an invitation email to a doctor with a registration link. Requires doctors.create permission.',
  })
  @ApiResponse({
    status: 200,
    description: 'Invitation sent successfully',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Doctor invitation sent successfully' },
        invitationId: { type: 'string', format: 'uuid' },
        email: { type: 'string', format: 'email' },
        expiresAt: { type: 'string', format: 'date-time' },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation failed',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict - doctor with this email already exists or has pending invitation',
  })
  async inviteDoctor(
    @Body() inviteDoctorDto: InviteDoctorDto,
    @Request() req: any,
  ) {
    const invitedById = req.user.id;
    const hospitalId = req.user.hospitalId;
    const hospitalName = req.user.hospitalName;
    return await this.doctorsService.inviteDoctor(inviteDoctorDto, invitedById, hospitalId, hospitalName);
  }

  @Get()
  @RequirePermissions('doctors.read')
  @ApiOperation({
    summary: 'Get all doctors',
    description: 'Retrieve a paginated list of all doctors with optional filters. Requires doctors.read permission.',
  })
  @ApiResponse({
    status: 200,
    description: 'List of doctors retrieved successfully',
  })
  async findAll(@Query() filterDto: DoctorFilterDto) {
    return await this.doctorsService.findAll(filterDto);
  }

  @Get('specializations')
  @RequirePermissions('doctors.read')
  @ApiOperation({
    summary: 'Get unique specializations',
    description: 'Retrieve a list of all unique specializations from doctors. Requires doctors.read permission.',
  })
  @ApiResponse({
    status: 200,
    description: 'List of specializations retrieved successfully',
    schema: {
      type: 'array',
      items: { type: 'string' },
      example: ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics'],
    },
  })
  async getSpecializations() {
    return await this.doctorsService.getSpecializations();
  }

  @Get(':id')
  @RequirePermissions('doctors.read')
  @ApiOperation({
    summary: 'Get doctor by ID',
    description: 'Retrieve detailed information about a specific doctor including user and hospital relations. Requires doctors.read permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor details retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return await this.doctorsService.findOne(id);
  }

  @Put(':id')
  @RequirePermissions('doctors.update')
  @ApiOperation({
    summary: 'Update doctor',
    description: 'Update doctor profile information. Requires doctors.update permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation failed or invalid data',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict - license number already exists',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDoctorDto: UpdateDoctorDto,
  ) {
    return await this.doctorsService.update(id, updateDoctorDto);
  }

  @Delete(':id')
  @RequirePermissions('doctors.delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete doctor',
    description: 'Soft delete a doctor profile. Cannot delete if doctor has active patients. Requires doctors.delete permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 204,
    description: 'Doctor deleted successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - doctor has active patients',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.doctorsService.remove(id);
  }

  @Post(':id/verify')
  @RequirePermissions('doctors.verify')
  @ApiOperation({
    summary: 'Verify doctor credentials',
    description: 'Verify or reject doctor credentials. Updates verification status, verifiedBy, and verifiedAt. Requires doctors.verify permission (admin only).',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor verification status updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - verification notes required when rejecting',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  async verifyDoctor(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() verifyDoctorDto: VerifyDoctorDto,
    @Request() req: any,
  ) {
    // Get the current user's ID from the JWT token
    const verifiedById = req.user.id;
    return await this.doctorsService.verifyDoctor(id, verifyDoctorDto, verifiedById);
  }

  @Patch(':id/availability')
  @RequirePermissions('doctors.update')
  @ApiOperation({
    summary: 'Update doctor availability',
    description: 'Update doctor consultation availability including days, time slots, and patient capacity. Requires doctors.update permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor availability updated successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid time slots or days',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  async updateAvailability(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateAvailabilityDto: UpdateAvailabilityDto,
  ) {
    return await this.doctorsService.updateAvailability(id, updateAvailabilityDto);
  }

  @Get(':id/patients')
  @RequirePermissions('doctors.read', 'patients.read')
  @ApiOperation({
    summary: 'Get doctor\'s patients',
    description: 'Retrieve a paginated list of patients assigned to a specific doctor. Requires doctors.read and patients.read permissions.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: 'number',
    description: 'Page number',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: 'number',
    description: 'Items per page',
    example: 10,
  })
  @ApiResponse({
    status: 200,
    description: 'List of patients retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  async getPatients(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return await this.doctorsService.getPatients(id, page, limit);
  }

  @Get(':id/stats')
  @RequirePermissions('doctors.read')
  @ApiOperation({
    summary: 'Get doctor statistics',
    description: 'Retrieve comprehensive performance statistics and metrics for a doctor including patient counts, satisfaction scores, and treatment data. Requires doctors.read permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'Doctor UUID',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Doctor statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        doctorInfo: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            specialization: { type: 'string' },
            verificationStatus: { type: 'string' },
            status: { type: 'string' },
          },
        },
        performance: {
          type: 'object',
          properties: {
            totalPatientsTreated: { type: 'number' },
            totalSurgeriesPerformed: { type: 'number' },
            successRate: { type: 'number' },
            patientSatisfactionScore: { type: 'number' },
            averageTreatmentDuration: { type: 'number' },
            yearsOfExperience: { type: 'number' },
          },
        },
        currentPatients: {
          type: 'object',
          properties: {
            totalAssigned: { type: 'number' },
            active: { type: 'number' },
            discharged: { type: 'number' },
            byStage: { type: 'array' },
          },
        },
        availability: {
          type: 'object',
          properties: {
            isAcceptingPatients: { type: 'boolean' },
            maxPatientsPerDay: { type: 'number' },
            consultationFee: { type: 'number' },
            currency: { type: 'string' },
            consultationDuration: { type: 'number' },
            availableDays: { type: 'array' },
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Doctor not found',
  })
  async getStatistics(@Param('id', ParseUUIDPipe) id: string) {
    return await this.doctorsService.getStatistics(id);
  }
}
