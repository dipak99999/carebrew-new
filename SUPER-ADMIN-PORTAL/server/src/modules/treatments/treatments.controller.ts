import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { TreatmentsService } from './treatments.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { AdminRole } from '../../common/types/admin-role.enum';
import { TreatmentQueryDto } from './dto/treatment-query.dto';

@ApiTags('Treatments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('treatments')
export class TreatmentsController {
  constructor(private readonly treatmentsService: TreatmentsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all treatments with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'List of treatments' })
  async findAll(
    @Query() query: TreatmentQueryDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.treatmentsService.findAll(query, adminId);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get treatment statistics' })
  @ApiResponse({ status: 200, description: 'Treatment statistics' })
  async getStatistics(@CurrentAdmin('id') adminId: string) {
    return this.treatmentsService.getStatistics(adminId);
  }

  @Post('export')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Export treatments data' })
  @ApiResponse({ status: 200, description: 'Exported treatments data' })
  async export(
    @Body() query: TreatmentQueryDto,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.treatmentsService.export(query, adminId);
  }

  @Get('patient/:patientId')
  @ApiOperation({ summary: 'Get treatments by patient ID' })
  @ApiResponse({ status: 200, description: 'Patient treatments' })
  async findByPatient(
    @Param('patientId', ParseUUIDPipe) patientId: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.treatmentsService.findByPatient(patientId, adminId);
  }

  @Get('provider/:providerId')
  @ApiOperation({ summary: 'Get treatments by provider ID' })
  @ApiResponse({ status: 200, description: 'Provider treatments' })
  async findByProvider(
    @Param('providerId', ParseUUIDPipe) providerId: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.treatmentsService.findByProvider(providerId, adminId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get treatment details by ID' })
  @ApiResponse({ status: 200, description: 'Treatment details' })
  @ApiResponse({ status: 404, description: 'Treatment not found' })
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentAdmin('id') adminId: string,
  ) {
    return this.treatmentsService.findOne(id, adminId);
  }
}
