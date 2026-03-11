import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { TreatmentsService } from './treatments.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateTreatmentRequestDto } from './dto/create-treatment-request.dto';

@ApiTags('Treatments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('treatments')
export class TreatmentsController {
  constructor(private readonly treatmentsService: TreatmentsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all treatment plans for current patient' })
  @ApiResponse({ status: 200, description: 'Returns list of treatment plans' })
  async getAll(@CurrentUser('id') userId: string) {
    return this.treatmentsService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get treatment plan by ID' })
  @ApiResponse({ status: 200, description: 'Returns treatment plan details' })
  async getOne(@Param('id') id: string) {
    return this.treatmentsService.findOne(id);
  }

  @Post('request')
  @ApiOperation({ summary: 'Create a new treatment request' })
  @ApiResponse({ status: 201, description: 'Treatment request created successfully' })
  @ApiResponse({ status: 404, description: 'Provider not found' })
  async createRequest(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateTreatmentRequestDto,
  ) {
    return this.treatmentsService.createTreatmentRequest(userId, dto);
  }
}
