import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { ProposalsService } from './proposals.service';
import { TreatmentsService } from './treatments.service';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { UpdateProposalDto } from './dto/update-proposal.dto';
import { ApproveProposalDto } from './dto/approve-proposal.dto';
import { RejectProposalDto } from './dto/reject-proposal.dto';
import { CreateTreatmentDto } from './dto/create-treatment.dto';
import { UpdateTreatmentDto } from './dto/update-treatment.dto';
import { DischargePatientDto } from './dto/discharge-patient.dto';
import { AddProgressNoteDto } from './dto/add-progress-note.dto';
import { RecordVitalsDto } from './dto/record-vitals.dto';
import { TreatmentProposal, ProposalStatus } from './entities/treatment-proposal.entity';
import { Treatment, TreatmentStatus } from './entities/treatment.entity';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

/**
 * Treatments Controller
 * Manages treatment proposals and active treatments
 */
@ApiTags('Treatments')
@ApiBearerAuth()
@Controller('treatments')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class TreatmentsController {
  constructor(
    private readonly proposalsService: ProposalsService,
    private readonly treatmentsService: TreatmentsService,
  ) {}

  // ============================================================================
  // PROPOSAL ENDPOINTS
  // ============================================================================

  @Post('proposals')
  @RequirePermissions('treatments.create')
  @ApiOperation({ summary: 'Create a new treatment proposal' })
  @ApiResponse({
    status: 201,
    description: 'Proposal created successfully',
    type: TreatmentProposal,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Patient or doctor not found' })
  async createProposal(
    @Body() createProposalDto: CreateProposalDto,
    @Req() req: any,
  ): Promise<TreatmentProposal> {
    return this.proposalsService.create(
      createProposalDto,
      req.user.id,
      req.user.hospitalId,
    );
  }

  @Get('proposals')
  @RequirePermissions('treatments.read')
  @ApiOperation({ summary: 'Get all treatment proposals' })
  @ApiQuery({ name: 'status', required: false, enum: ProposalStatus })
  @ApiQuery({ name: 'patientId', required: false, type: String })
  @ApiQuery({ name: 'doctorId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'List of proposals',
    type: [TreatmentProposal],
  })
  async findAllProposals(
    @Query('status') status?: ProposalStatus,
    @Query('patientId') patientId?: string,
    @Query('doctorId') doctorId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Req() req?: any,
  ): Promise<any> {
    return this.proposalsService.findAll(
      status,
      patientId,
      doctorId,
      req.user.hospitalId,
      page,
      limit,
    );
  }

  @Get('proposals/:id')
  @RequirePermissions('treatments.read')
  @ApiOperation({ summary: 'Get a treatment proposal by ID' })
  @ApiResponse({
    status: 200,
    description: 'Proposal details',
    type: TreatmentProposal,
  })
  @ApiResponse({ status: 404, description: 'Proposal not found' })
  async findOneProposal(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<TreatmentProposal> {
    return this.proposalsService.findOne(id);
  }

  @Put('proposals/:id')
  @RequirePermissions('treatments.update')
  @ApiOperation({ summary: 'Update a treatment proposal' })
  @ApiResponse({
    status: 200,
    description: 'Proposal updated successfully',
    type: TreatmentProposal,
  })
  @ApiResponse({ status: 403, description: 'Cannot update proposal in current status' })
  @ApiResponse({ status: 404, description: 'Proposal not found' })
  async updateProposal(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateProposalDto: UpdateProposalDto,
    @Req() req: any,
  ): Promise<TreatmentProposal> {
    return this.proposalsService.update(id, updateProposalDto, req.user.id);
  }

  @Post('proposals/:id/submit')
  @RequirePermissions('treatments.create')
  @ApiOperation({ summary: 'Submit proposal for review' })
  @ApiResponse({
    status: 200,
    description: 'Proposal submitted successfully',
    type: TreatmentProposal,
  })
  @ApiResponse({ status: 403, description: 'Cannot submit proposal' })
  @ApiResponse({ status: 404, description: 'Proposal not found' })
  async submitProposal(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ): Promise<TreatmentProposal> {
    return this.proposalsService.submitForReview(id, req.user.id);
  }

  @Post('proposals/:id/review')
  @RequirePermissions('treatments.review')
  @ApiOperation({ summary: 'Move proposal to under review' })
  @ApiResponse({
    status: 200,
    description: 'Proposal moved to review',
    type: TreatmentProposal,
  })
  @ApiResponse({ status: 403, description: 'Invalid status transition' })
  @ApiResponse({ status: 404, description: 'Proposal not found' })
  async reviewProposal(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ): Promise<TreatmentProposal> {
    return this.proposalsService.moveToReview(id, req.user.id);
  }

  @Post('proposals/:id/approve')
  @RequirePermissions('treatments.approve')
  @ApiOperation({ summary: 'Approve a treatment proposal' })
  @ApiResponse({
    status: 200,
    description: 'Proposal approved successfully',
    type: TreatmentProposal,
  })
  @ApiResponse({ status: 403, description: 'Cannot approve proposal' })
  @ApiResponse({ status: 404, description: 'Proposal not found' })
  async approveProposal(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() approveDto: ApproveProposalDto,
    @Req() req: any,
  ): Promise<TreatmentProposal> {
    return this.proposalsService.approve(id, approveDto, req.user.id);
  }

  @Post('proposals/:id/reject')
  @RequirePermissions('treatments.approve')
  @ApiOperation({ summary: 'Reject a treatment proposal' })
  @ApiResponse({
    status: 200,
    description: 'Proposal rejected successfully',
    type: TreatmentProposal,
  })
  @ApiResponse({ status: 403, description: 'Cannot reject proposal' })
  @ApiResponse({ status: 404, description: 'Proposal not found' })
  async rejectProposal(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() rejectDto: RejectProposalDto,
    @Req() req: any,
  ): Promise<TreatmentProposal> {
    return this.proposalsService.reject(id, rejectDto, req.user.id);
  }

  @Post('proposals/:id/send')
  @RequirePermissions('treatments.send')
  @ApiOperation({ summary: 'Send proposal to patient' })
  @ApiResponse({
    status: 200,
    description: 'Proposal sent to patient',
    type: TreatmentProposal,
  })
  @ApiResponse({ status: 403, description: 'Cannot send proposal' })
  @ApiResponse({ status: 404, description: 'Proposal not found' })
  async sendProposalToPatient(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ): Promise<TreatmentProposal> {
    return this.proposalsService.sendToPatient(id, req.user.id);
  }

  @Delete('proposals/:id')
  @RequirePermissions('treatments.delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a treatment proposal' })
  @ApiResponse({ status: 204, description: 'Proposal deleted successfully' })
  @ApiResponse({ status: 403, description: 'Cannot delete proposal' })
  @ApiResponse({ status: 404, description: 'Proposal not found' })
  async removeProposal(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.proposalsService.remove(id);
  }

  // ============================================================================
  // TREATMENT ENDPOINTS
  // ============================================================================

  @Post()
  @RequirePermissions('treatments.create')
  @ApiOperation({ summary: 'Create a new treatment/admission' })
  @ApiResponse({
    status: 201,
    description: 'Treatment created successfully',
    type: Treatment,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Patient or doctor not found' })
  async createTreatment(
    @Body() createTreatmentDto: CreateTreatmentDto,
    @Req() req: any,
  ): Promise<Treatment> {
    return this.treatmentsService.create(
      createTreatmentDto,
      req.user.id,
      req.user.hospitalId,
    );
  }

  @Get()
  @RequirePermissions('treatments.read')
  @ApiOperation({ summary: 'Get all treatments' })
  @ApiQuery({ name: 'status', required: false, enum: TreatmentStatus })
  @ApiQuery({ name: 'patientId', required: false, type: String })
  @ApiQuery({ name: 'doctorId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'List of treatments',
    type: [Treatment],
  })
  async findAllTreatments(
    @Query('status') status?: TreatmentStatus,
    @Query('patientId') patientId?: string,
    @Query('doctorId') doctorId?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Req() req?: any,
  ): Promise<any> {
    return this.treatmentsService.findAll(
      status,
      patientId,
      doctorId,
      req.user.hospitalId,
      page,
      limit,
    );
  }

  @Get('statistics')
  @RequirePermissions('treatments.read')
  @ApiOperation({ summary: 'Get treatment statistics' })
  @ApiResponse({
    status: 200,
    description: 'Treatment statistics',
  })
  async getStatistics(@Req() req: any): Promise<any> {
    return this.treatmentsService.getStatistics(req.user.hospitalId);
  }

  @Get(':id')
  @RequirePermissions('treatments.read')
  @ApiOperation({ summary: 'Get a treatment by ID' })
  @ApiResponse({
    status: 200,
    description: 'Treatment details',
    type: Treatment,
  })
  @ApiResponse({ status: 404, description: 'Treatment not found' })
  async findOneTreatment(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Treatment> {
    return this.treatmentsService.findOne(id);
  }

  @Put(':id')
  @RequirePermissions('treatments.update')
  @ApiOperation({ summary: 'Update a treatment' })
  @ApiResponse({
    status: 200,
    description: 'Treatment updated successfully',
    type: Treatment,
  })
  @ApiResponse({ status: 403, description: 'Cannot update treatment in current status' })
  @ApiResponse({ status: 404, description: 'Treatment not found' })
  async updateTreatment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTreatmentDto: UpdateTreatmentDto,
    @Req() req: any,
  ): Promise<Treatment> {
    return this.treatmentsService.update(id, updateTreatmentDto, req.user.id);
  }

  @Post(':id/start')
  @RequirePermissions('treatments.update')
  @ApiOperation({ summary: 'Start treatment (move to in_progress)' })
  @ApiResponse({
    status: 200,
    description: 'Treatment started successfully',
    type: Treatment,
  })
  @ApiResponse({ status: 403, description: 'Invalid status transition' })
  @ApiResponse({ status: 404, description: 'Treatment not found' })
  async startTreatment(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ): Promise<Treatment> {
    return this.treatmentsService.startTreatment(id, req.user.id);
  }

  @Post(':id/progress')
  @RequirePermissions('treatments.update')
  @ApiOperation({ summary: 'Add progress note to treatment' })
  @ApiResponse({
    status: 200,
    description: 'Progress note added successfully',
    type: Treatment,
  })
  @ApiResponse({ status: 403, description: 'Cannot add note to completed treatment' })
  @ApiResponse({ status: 404, description: 'Treatment not found' })
  async addProgressNote(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() progressNoteDto: AddProgressNoteDto,
    @Req() req: any,
  ): Promise<Treatment> {
    return this.treatmentsService.addProgressNote(
      id,
      progressNoteDto,
      req.user.id,
      req.user.name,
    );
  }

  @Post(':id/vitals')
  @RequirePermissions('treatments.update')
  @ApiOperation({ summary: 'Record vital signs for treatment' })
  @ApiResponse({
    status: 200,
    description: 'Vitals recorded successfully',
    type: Treatment,
  })
  @ApiResponse({ status: 403, description: 'Can only record vitals for in-progress treatments' })
  @ApiResponse({ status: 404, description: 'Treatment not found' })
  async recordVitals(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() vitalsDto: RecordVitalsDto,
    @Req() req: any,
  ): Promise<Treatment> {
    return this.treatmentsService.recordVitals(
      id,
      vitalsDto,
      req.user.id,
      req.user.name,
    );
  }

  @Post(':id/discharge')
  @RequirePermissions('treatments.discharge')
  @ApiOperation({ summary: 'Discharge patient' })
  @ApiResponse({
    status: 200,
    description: 'Patient discharged successfully',
    type: Treatment,
  })
  @ApiResponse({ status: 403, description: 'Cannot discharge treatment' })
  @ApiResponse({ status: 404, description: 'Treatment not found' })
  async dischargePatient(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dischargeDto: DischargePatientDto,
    @Req() req: any,
  ): Promise<Treatment> {
    return this.treatmentsService.discharge(id, dischargeDto, req.user.id);
  }

  @Post(':id/hold')
  @RequirePermissions('treatments.update')
  @ApiOperation({ summary: 'Put treatment on hold' })
  @ApiResponse({
    status: 200,
    description: 'Treatment put on hold',
    type: Treatment,
  })
  @ApiResponse({ status: 403, description: 'Invalid status transition' })
  @ApiResponse({ status: 404, description: 'Treatment not found' })
  async putOnHold(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason: string,
    @Req() req: any,
  ): Promise<Treatment> {
    return this.treatmentsService.putOnHold(id, reason, req.user.id);
  }

  @Post(':id/resume')
  @RequirePermissions('treatments.update')
  @ApiOperation({ summary: 'Resume treatment from hold' })
  @ApiResponse({
    status: 200,
    description: 'Treatment resumed',
    type: Treatment,
  })
  @ApiResponse({ status: 403, description: 'Invalid status transition' })
  @ApiResponse({ status: 404, description: 'Treatment not found' })
  async resumeTreatment(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: any,
  ): Promise<Treatment> {
    return this.treatmentsService.resumeTreatment(id, req.user.id);
  }

  @Post(':id/cancel')
  @RequirePermissions('treatments.delete')
  @ApiOperation({ summary: 'Cancel treatment' })
  @ApiResponse({
    status: 200,
    description: 'Treatment cancelled',
    type: Treatment,
  })
  @ApiResponse({ status: 403, description: 'Invalid status transition' })
  @ApiResponse({ status: 404, description: 'Treatment not found' })
  async cancelTreatment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason: string,
    @Req() req: any,
  ): Promise<Treatment> {
    return this.treatmentsService.cancel(id, reason, req.user.id);
  }
}
