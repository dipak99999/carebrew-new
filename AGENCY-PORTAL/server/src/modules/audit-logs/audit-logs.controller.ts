import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Res,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { AuditLogsService } from './audit-logs.service';
import { CreateAuditLogDto } from './dto/create-audit-log.dto';
import { QueryAuditLogsDto } from './dto/query-audit-logs.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { Role } from '../../common/enums/roles.enum';

@ApiTags('Audit Logs')
@ApiBearerAuth()
@Controller('audit-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
export class AuditLogsController {
  constructor(private readonly auditLogsService: AuditLogsService) {}

  @Post()
  @ApiOperation({ summary: 'Create audit log (internal use)' })
  @ApiResponse({ status: 201, description: 'Audit log created successfully' })
  async create(@CurrentAgency() agencyId: string, @Body() createAuditLogDto: CreateAuditLogDto) {
    return this.auditLogsService.create(agencyId, createAuditLogDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all audit logs' })
  @ApiResponse({ status: 200, description: 'Audit logs retrieved successfully' })
  async findAll(@CurrentAgency() agencyId: string, @Query() query: QueryAuditLogsDto) {
    return this.auditLogsService.findAll(agencyId, query);
  }

  @Get('export')
  @ApiOperation({ summary: 'Export audit logs' })
  @ApiResponse({ status: 200, description: 'Audit logs exported successfully' })
  async export(
    @CurrentAgency() agencyId: string,
    @Query() query: QueryAuditLogsDto,
    @Query('format') format: 'csv' | 'json' = 'csv',
    @Res() res: Response,
  ) {
    const data = await this.auditLogsService.export(agencyId, query, format);

    if (format === 'json') {
      return res.json(data);
    }

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=audit-logs.csv');
    return res.send(data);
  }

  @Get('entity/:type/:id')
  @ApiOperation({ summary: 'Get audit logs for specific entity' })
  @ApiResponse({ status: 200, description: 'Entity audit logs retrieved successfully' })
  async findByEntity(
    @CurrentAgency() agencyId: string,
    @Param('type') type: string,
    @Param('id') id: string,
  ) {
    return this.auditLogsService.findByEntity(agencyId, type, id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get audit log by ID' })
  @ApiResponse({ status: 200, description: 'Audit log retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Audit log not found' })
  async findOne(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.auditLogsService.findOne(agencyId, id);
  }
}
