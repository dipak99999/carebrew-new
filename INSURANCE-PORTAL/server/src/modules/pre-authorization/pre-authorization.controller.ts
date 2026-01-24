import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PreAuthorizationService } from './pre-authorization.service';
import { CreatePreAuthDto } from './dto/create-pre-auth.dto';
import { UpdatePreAuthDto } from './dto/update-pre-auth.dto';
import { ApprovePreAuthDto } from './dto/approve-pre-auth.dto';
import { DenyPreAuthDto } from './dto/deny-pre-auth.dto';
import { FilterPreAuthDto } from './dto/filter-pre-auth.dto';
import { PreAuthorization } from './entities/pre-authorization.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Pre-Authorization')
@ApiBearerAuth()
@Controller('pre-authorization')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PreAuthorizationController {
  constructor(
    private readonly preAuthorizationService: PreAuthorizationService,
  ) {}

  @Post()
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Create a new pre-authorization request' })
  @ApiResponse({
    status: 201,
    description: 'Pre-authorization created successfully',
    type: PreAuthorization,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Provider not found' })
  create(@Body() createPreAuthDto: CreatePreAuthDto) {
    return this.preAuthorizationService.create(createPreAuthDto);
  }

  @Get()
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Get all pre-authorizations with filters' })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated pre-authorizations',
  })
  findAll(@Query() filters: FilterPreAuthDto) {
    return this.preAuthorizationService.findAll(filters);
  }

  @Get(':id')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Get pre-authorization details by ID' })
  @ApiResponse({
    status: 200,
    description: 'Returns pre-authorization details',
    type: PreAuthorization,
  })
  @ApiResponse({ status: 404, description: 'Pre-authorization not found' })
  findOne(@Param('id') id: string) {
    return this.preAuthorizationService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Update pre-authorization details' })
  @ApiResponse({
    status: 200,
    description: 'Pre-authorization updated successfully',
    type: PreAuthorization,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Pre-authorization not found' })
  update(
    @Param('id') id: string,
    @Body() updatePreAuthDto: UpdatePreAuthDto,
  ) {
    return this.preAuthorizationService.update(id, updatePreAuthDto);
  }

  @Post(':id/approve')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Approve a pre-authorization request' })
  @ApiResponse({
    status: 200,
    description: 'Pre-authorization approved successfully',
    type: PreAuthorization,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Pre-authorization not found' })
  approve(
    @Param('id') id: string,
    @Body() approvePreAuthDto: ApprovePreAuthDto,
    @Request() req: any,
  ) {
    return this.preAuthorizationService.approve(
      id,
      approvePreAuthDto,
      req.user.id,
    );
  }

  @Post(':id/deny')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Deny a pre-authorization request' })
  @ApiResponse({
    status: 200,
    description: 'Pre-authorization denied successfully',
    type: PreAuthorization,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Pre-authorization not found' })
  deny(
    @Param('id') id: string,
    @Body() denyPreAuthDto: DenyPreAuthDto,
    @Request() req: any,
  ) {
    return this.preAuthorizationService.deny(id, denyPreAuthDto, req.user.id);
  }

  @Get(':id/analyze-coverage')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Run coverage analysis for pre-authorization' })
  @ApiResponse({
    status: 200,
    description: 'Returns coverage analysis results',
  })
  @ApiResponse({ status: 404, description: 'Pre-authorization not found' })
  analyzeCoverage(@Param('id') id: string) {
    return this.preAuthorizationService.analyzeCoverage(id);
  }

  @Get(':id/medical-necessity')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Check medical necessity for pre-authorization' })
  @ApiResponse({
    status: 200,
    description: 'Returns medical necessity validation results',
  })
  @ApiResponse({ status: 404, description: 'Pre-authorization not found' })
  checkMedicalNecessity(@Param('id') id: string) {
    return this.preAuthorizationService.checkMedicalNecessity(id);
  }
}
