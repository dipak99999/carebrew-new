import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { AuditLog } from './entities/audit-log.entity';
import { QueryAuditLogDto } from './dto/query-audit-log.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Audit')
@ApiBearerAuth()
@Controller('audit')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.COMPLIANCE_OFFICER)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @ApiOperation({ summary: 'List all audit logs with filters' })
  @ApiResponse({ status: 200, description: 'Returns paginated audit logs' })
  async findAll(@Query() query: QueryAuditLogDto) {
    return await this.auditService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get audit log details' })
  @ApiResponse({ status: 200, description: 'Returns audit log details', type: AuditLog })
  @ApiResponse({ status: 404, description: 'Audit log not found' })
  async findOne(@Param('id') id: string) {
    return await this.auditService.findOne(id);
  }

  @Get('entity/:type/:id')
  @ApiOperation({ summary: 'Get audits for entity' })
  @ApiResponse({ status: 200, description: 'Returns all audit logs for the entity', type: [AuditLog] })
  async findByEntity(@Param('type') type: string, @Param('id') id: string) {
    return await this.auditService.findByEntity(type, id);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get audits by user' })
  @ApiResponse({ status: 200, description: 'Returns all audit logs by user', type: [AuditLog] })
  async findByUser(@Param('userId') userId: string) {
    return await this.auditService.findByUser(userId);
  }

  @Get('blockchain/:txHash')
  @ApiOperation({ summary: 'Get audit by blockchain transaction' })
  @ApiResponse({ status: 200, description: 'Returns audit log by blockchain transaction', type: AuditLog })
  @ApiResponse({ status: 404, description: 'Audit log not found' })
  async findByBlockchainTx(@Param('txHash') txHash: string) {
    return await this.auditService.findByBlockchainTx(txHash);
  }
}
