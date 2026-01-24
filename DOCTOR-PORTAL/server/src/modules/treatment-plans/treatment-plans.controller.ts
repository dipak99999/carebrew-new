import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { TreatmentPlansService } from './treatment-plans.service';
import {
  CreateTreatmentPlanDto,
  UpdateTreatmentPlanDto,
  SendPlanDto,
  QueryTreatmentPlansDto,
} from './dto';
import { CurrentDoctor } from '@/common/decorators/current-doctor.decorator';

@ApiTags('Treatment Plans')
@ApiBearerAuth()
@Controller('treatment-plans')
export class TreatmentPlansController {
  constructor(private readonly treatmentPlansService: TreatmentPlansService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new treatment plan' })
  @ApiResponse({ status: 201, description: 'Treatment plan created successfully' })
  create(
    @Body() createPlanDto: CreateTreatmentPlanDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.treatmentPlansService.create(createPlanDto, doctorId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all treatment plans with filters' })
  @ApiResponse({ status: 200, description: 'Treatment plans retrieved successfully' })
  findAll(@Query() query: QueryTreatmentPlansDto) {
    return this.treatmentPlansService.findAll(query);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get treatment plan statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  getStats(@Query('caseId') caseId?: string) {
    return this.treatmentPlansService.getPlanStats(caseId);
  }

  @Get('case/:caseId')
  @ApiOperation({ summary: 'Get all treatment plans for a specific case' })
  @ApiParam({ name: 'caseId', description: 'Case ID' })
  @ApiResponse({ status: 200, description: 'Treatment plans retrieved successfully' })
  getPlansByCase(@Param('caseId') caseId: string) {
    return this.treatmentPlansService.getPlansByCase(caseId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a treatment plan by ID' })
  @ApiParam({ name: 'id', description: 'Treatment plan ID' })
  @ApiResponse({ status: 200, description: 'Treatment plan retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Treatment plan not found' })
  findOne(@Param('id') id: string) {
    return this.treatmentPlansService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a treatment plan' })
  @ApiParam({ name: 'id', description: 'Treatment plan ID' })
  @ApiResponse({ status: 200, description: 'Treatment plan updated successfully' })
  update(
    @Param('id') id: string,
    @Body() updatePlanDto: UpdateTreatmentPlanDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.treatmentPlansService.update(id, updatePlanDto, doctorId);
  }

  @Post(':id/send')
  @ApiOperation({ summary: 'Send treatment plan to patient' })
  @ApiParam({ name: 'id', description: 'Treatment plan ID' })
  @ApiResponse({ status: 200, description: 'Treatment plan sent successfully' })
  sendToPatient(
    @Param('id') id: string,
    @Body() sendPlanDto: SendPlanDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.treatmentPlansService.sendToPatient(id, sendPlanDto, doctorId);
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate a treatment plan' })
  @ApiParam({ name: 'id', description: 'Treatment plan ID' })
  @ApiResponse({ status: 201, description: 'Treatment plan duplicated successfully' })
  duplicate(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.treatmentPlansService.duplicate(id, doctorId);
  }

  @Post(':id/blockchain')
  @ApiOperation({ summary: 'Anchor treatment plan to blockchain' })
  @ApiParam({ name: 'id', description: 'Treatment plan ID' })
  @ApiBody({ schema: { properties: { blockchainHash: { type: 'string' } } } })
  @ApiResponse({ status: 200, description: 'Treatment plan anchored successfully' })
  anchorToBlockchain(
    @Param('id') id: string,
    @Body('blockchainHash') blockchainHash: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.treatmentPlansService.anchorToBlockchain(id, blockchainHash, doctorId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a treatment plan (soft delete)' })
  @ApiParam({ name: 'id', description: 'Treatment plan ID' })
  @ApiResponse({ status: 204, description: 'Treatment plan deleted successfully' })
  remove(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.treatmentPlansService.remove(id, doctorId);
  }
}
