import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { CasesService } from './cases.service';
import {
  CreateCaseDto,
  UpdateCaseDto,
  AssignCaseDto,
  QueryCasesDto,
  UpdateStatusDto,
} from './dto';
import { CurrentDoctor } from '../../common/decorators/current-doctor.decorator';
import { Doctor } from '../doctors/entities/doctor-profile.entity';
import { CaseStatus } from './entities/patient-case.entity';

@ApiTags('Cases')
@ApiBearerAuth()
@Controller('cases')
export class CasesController {
  constructor(private readonly casesService: CasesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new case' })
  @ApiResponse({ status: 201, description: 'Case created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  create(
    @Body() createCaseDto: CreateCaseDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.casesService.create(createCaseDto, doctorId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all cases with filters and pagination' })
  @ApiResponse({ status: 200, description: 'Cases retrieved successfully' })
  findAll(
    @Query() query: QueryCasesDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.casesService.findAll(query, doctorId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get case statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  getStats(@CurrentDoctor('id') doctorId: string) {
    return this.casesService.getCaseStats(doctorId);
  }

  @Get('urgent')
  @ApiOperation({ summary: 'Get urgent cases' })
  @ApiResponse({ status: 200, description: 'Urgent cases retrieved successfully' })
  getUrgentCases(@CurrentDoctor('id') doctorId: string) {
    return this.casesService.getUrgentCases(doctorId);
  }

  @Get('by-status/:status')
  @ApiOperation({ summary: 'Get cases by status' })
  @ApiParam({ name: 'status', enum: CaseStatus })
  @ApiResponse({ status: 200, description: 'Cases retrieved successfully' })
  getCasesByStatus(
    @Param('status') status: CaseStatus,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.casesService.getCasesByStatus(status, doctorId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a case by ID' })
  @ApiParam({ name: 'id', description: 'Case ID' })
  @ApiResponse({ status: 200, description: 'Case retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Case not found' })
  findOne(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.casesService.findOne(id, doctorId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a case' })
  @ApiParam({ name: 'id', description: 'Case ID' })
  @ApiResponse({ status: 200, description: 'Case updated successfully' })
  @ApiResponse({ status: 404, description: 'Case not found' })
  update(
    @Param('id') id: string,
    @Body() updateCaseDto: UpdateCaseDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.casesService.update(id, updateCaseDto, doctorId);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update case status' })
  @ApiParam({ name: 'id', description: 'Case ID' })
  @ApiResponse({ status: 200, description: 'Case status updated successfully' })
  @ApiResponse({ status: 404, description: 'Case not found' })
  updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateStatusDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.casesService.updateStatus(id, updateStatusDto, doctorId);
  }

  @Post(':id/assign')
  @ApiOperation({ summary: 'Assign case to a doctor' })
  @ApiParam({ name: 'id', description: 'Case ID' })
  @ApiResponse({ status: 200, description: 'Case assigned successfully' })
  @ApiResponse({ status: 404, description: 'Case or doctor not found' })
  assignCase(
    @Param('id') id: string,
    @Body() assignCaseDto: AssignCaseDto,
  ) {
    return this.casesService.assignCase(id, assignCaseDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a case (soft delete)' })
  @ApiParam({ name: 'id', description: 'Case ID' })
  @ApiResponse({ status: 204, description: 'Case deleted successfully' })
  @ApiResponse({ status: 404, description: 'Case not found' })
  remove(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.casesService.remove(id, doctorId);
  }
}
