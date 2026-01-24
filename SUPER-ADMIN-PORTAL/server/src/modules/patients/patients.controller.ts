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
  ApiQuery,
} from '@nestjs/swagger';
import { PatientsService } from './patients.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { AdminRole } from '../../common/types/admin-role.enum';
import { PatientQueryDto } from './dto/patient-query.dto';
import { UpdatePatientStatusDto } from './dto/update-patient-status.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@ApiTags('Patients')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all patients with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'List of patients' })
  async findAll(
    @Query() query: PatientQueryDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.patientsService.findAll(query, adminId);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get patient statistics' })
  @ApiResponse({ status: 200, description: 'Patient statistics' })
  async getStatistics(@CurrentAdmin('id') adminId: string) {
    return this.patientsService.getStatistics(adminId);
  }

  @Post('export')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Export patients data' })
  @ApiResponse({ status: 200, description: 'Exported patients data' })
  async export(
    @Body() query: PatientQueryDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.patientsService.export(query, adminId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get patient details by ID' })
  @ApiResponse({ status: 200, description: 'Patient details' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.patientsService.findOne(id, adminId);
  }

  @Get(':id/treatments')
  @ApiOperation({ summary: "Get patient's treatments" })
  @ApiResponse({ status: 200, description: 'Patient treatments' })
  async getPatientTreatments(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.patientsService.getPatientTreatments(id, adminId);
  }

  @Get(':id/medical-records')
  @ApiOperation({ summary: "Get patient's medical records" })
  @ApiResponse({ status: 200, description: 'Patient medical records' })
  async getPatientRecords(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.patientsService.getPatientRecords(id, adminId);
  }

  @Patch(':id/status')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Update patient status (Super Admin/Admin only)' })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateStatusDto: UpdatePatientStatusDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.patientsService.updateStatus(id, updateStatusDto, adminId);
  }

  @Post(':id/reset-password')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN, AdminRole.SUPPORT)
  @ApiOperation({ summary: 'Reset patient password' })
  @ApiResponse({ status: 200, description: 'Password reset successfully' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  async resetPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() resetPasswordDto: ResetPasswordDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.patientsService.resetPassword(id, resetPasswordDto, adminId);
  }
}
