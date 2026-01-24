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
import { ProposalsService } from './proposals.service';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { UpdateProposalDto } from './dto/update-proposal.dto';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/roles.enum';
import { ProposalStatus } from './entities/proposal.entity';

@ApiTags('Proposals')
@ApiBearerAuth()
@Controller('proposals')
export class ProposalsController {
  constructor(private readonly proposalsService: ProposalsService) {}

  @Post()
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.PATIENT_COORDINATOR)
  @ApiOperation({ summary: 'Create new proposal' })
  @ApiResponse({ status: 201, description: 'Proposal created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async create(
    @CurrentAgency() agencyId: string,
    @Body() createDto: CreateProposalDto,
  ) {
    return this.proposalsService.create(agencyId, createDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all proposals' })
  @ApiResponse({ status: 200, description: 'Proposals retrieved successfully' })
  async findAll(
    @CurrentAgency() agencyId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('status') status?: ProposalStatus,
    @Query('treatmentRequestId') treatmentRequestId?: string,
    @Query('patientId') patientId?: string,
    @Query('hospitalId') hospitalId?: string,
  ) {
    return this.proposalsService.findAll(agencyId, {
      page,
      limit,
      search,
      status,
      treatmentRequestId,
      patientId,
      hospitalId,
    });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get proposal statistics' })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
  })
  async getStats(@CurrentAgency() agencyId: string) {
    return this.proposalsService.getStats(agencyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get proposal details' })
  @ApiResponse({ status: 200, description: 'Proposal retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Proposal not found' })
  async findOne(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.proposalsService.findOne(agencyId, id);
  }

  @Patch(':id')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.PATIENT_COORDINATOR)
  @ApiOperation({ summary: 'Update proposal' })
  @ApiResponse({ status: 200, description: 'Proposal updated successfully' })
  @ApiResponse({ status: 404, description: 'Proposal not found' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async update(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @Body() updateDto: UpdateProposalDto,
  ) {
    return this.proposalsService.update(agencyId, id, updateDto);
  }

  @Post(':id/accept')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.PATIENT_COORDINATOR)
  @ApiOperation({ summary: 'Accept proposal' })
  @ApiResponse({ status: 200, description: 'Proposal accepted successfully' })
  @ApiResponse({ status: 404, description: 'Proposal not found' })
  @ApiResponse({ status: 400, description: 'Cannot accept this proposal' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async accept(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.proposalsService.accept(agencyId, id, user.id);
  }

  @Post(':id/reject')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.PATIENT_COORDINATOR)
  @ApiOperation({ summary: 'Reject proposal' })
  @ApiResponse({ status: 200, description: 'Proposal rejected successfully' })
  @ApiResponse({ status: 404, description: 'Proposal not found' })
  @ApiResponse({ status: 400, description: 'Cannot reject this proposal' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async reject(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @Body('rejectionReason') rejectionReason?: string,
  ) {
    return this.proposalsService.reject(agencyId, id, rejectionReason);
  }

  @Post(':id/negotiate')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.PATIENT_COORDINATOR)
  @ApiOperation({ summary: 'Start negotiation on proposal' })
  @ApiResponse({
    status: 200,
    description: 'Negotiation started successfully',
  })
  @ApiResponse({ status: 404, description: 'Proposal not found' })
  @ApiResponse({ status: 400, description: 'Cannot negotiate this proposal' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async negotiate(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @Body('negotiationNotes') negotiationNotes?: string,
  ) {
    return this.proposalsService.negotiate(agencyId, id, negotiationNotes);
  }
}
