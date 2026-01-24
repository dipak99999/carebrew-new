import {
  Controller,
  Get,
  Query,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAdmin } from '../../common/decorators/current-admin.decorator';
import { AdminRole } from '../../common/types/admin-role.enum';
import { AuditQueryDto } from './dto/audit-query.dto';

@ApiTags('Audit')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('logs')
  @Roles(AdminRole.SUPER_ADMIN, AdminRole.ADMIN)
  @ApiOperation({ summary: 'Get audit logs with filtering' })
  @ApiResponse({ status: 200, description: 'Audit logs' })
  async getLogs(@Query() query: AuditQueryDto) {
    return this.auditService.findAll(query);
  }

  @Get('logs/recent')
  @ApiOperation({ summary: 'Get recent activity (last 24 hours)' })
  @ApiResponse({ status: 200, description: 'Recent activity' })
  async getRecentActivity() {
    return this.auditService.getRecentActivity();
  }

  @Get('logs/resource/:resource/:resourceId')
  @ApiOperation({ summary: 'Get logs for a specific resource' })
  @ApiResponse({ status: 200, description: 'Resource audit logs' })
  async getResourceLogs(
    @Param('resource') resource: string,
    @Param('resourceId', ParseUUIDPipe) resourceId: string,
  ) {
    return this.auditService.findByResource(resource, resourceId);
  }

  @Get('logs/admin/:adminId')
  @Roles(AdminRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get logs for a specific admin (Super Admin only)' })
  @ApiResponse({ status: 200, description: 'Admin audit logs' })
  async getAdminLogs(@Param('adminId', ParseUUIDPipe) adminId: string) {
    return this.auditService.findByAdmin(adminId);
  }
}
