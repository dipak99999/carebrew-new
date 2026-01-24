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
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { QueryNotificationsDto } from './dto/query-notifications.dto';
import { CreateAlertRuleDto } from './dto/create-alert-rule.dto';
import { UpdateAlertRuleDto } from './dto/update-alert-rule.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/roles.enum';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all notifications' })
  @ApiResponse({ status: 200, description: 'Notifications retrieved successfully' })
  async findAll(@CurrentAgency() agencyId: string, @Query() query: QueryNotificationsDto) {
    return this.notificationsService.findAll(agencyId, query);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notification count' })
  @ApiResponse({ status: 200, description: 'Unread count retrieved successfully' })
  async getUnreadCount(@CurrentAgency() agencyId: string, @CurrentUser('id') userId: string) {
    const count = await this.notificationsService.getUnreadCount(agencyId, userId);
    return { count };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get notification by ID' })
  @ApiResponse({ status: 200, description: 'Notification retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async findOne(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.notificationsService.findOne(agencyId, id);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  @ApiResponse({ status: 200, description: 'Notification marked as read' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async markAsRead(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.notificationsService.markAsRead(agencyId, id);
  }

  @Patch('mark-all-read')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  @ApiResponse({ status: 200, description: 'All notifications marked as read' })
  async markAllAsRead(@CurrentAgency() agencyId: string, @CurrentUser('id') userId: string) {
    await this.notificationsService.markAllAsRead(agencyId, userId);
    return { message: 'All notifications marked as read' };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete notification' })
  @ApiResponse({ status: 200, description: 'Notification deleted successfully' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async remove(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    await this.notificationsService.remove(agencyId, id);
    return { message: 'Notification deleted successfully' };
  }

  // Alert Rules
  @Get('alert-rules')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  @ApiOperation({ summary: 'Get all alert rules' })
  @ApiResponse({ status: 200, description: 'Alert rules retrieved successfully' })
  async findAllRules(@CurrentAgency() agencyId: string, @Query('isActive') isActive?: boolean) {
    return this.notificationsService.findAllRules(agencyId, isActive);
  }

  @Post('alert-rules')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  @ApiOperation({ summary: 'Create alert rule' })
  @ApiResponse({ status: 201, description: 'Alert rule created successfully' })
  async createRule(@CurrentAgency() agencyId: string, @Body() createAlertRuleDto: CreateAlertRuleDto) {
    return this.notificationsService.createRule(agencyId, createAlertRuleDto);
  }

  @Get('alert-rules/:id')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  @ApiOperation({ summary: 'Get alert rule by ID' })
  @ApiResponse({ status: 200, description: 'Alert rule retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Alert rule not found' })
  async findOneRule(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.notificationsService.findOneRule(agencyId, id);
  }

  @Patch('alert-rules/:id')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  @ApiOperation({ summary: 'Update alert rule' })
  @ApiResponse({ status: 200, description: 'Alert rule updated successfully' })
  @ApiResponse({ status: 404, description: 'Alert rule not found' })
  async updateRule(
    @CurrentAgency() agencyId: string,
    @Param('id') id: string,
    @Body() updateAlertRuleDto: UpdateAlertRuleDto,
  ) {
    return this.notificationsService.updateRule(agencyId, id, updateAlertRuleDto);
  }

  @Patch('alert-rules/:id/toggle')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  @ApiOperation({ summary: 'Toggle alert rule on/off' })
  @ApiResponse({ status: 200, description: 'Alert rule toggled successfully' })
  @ApiResponse({ status: 404, description: 'Alert rule not found' })
  async toggleRule(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    return this.notificationsService.toggleRule(agencyId, id);
  }

  @Delete('alert-rules/:id')
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  @ApiOperation({ summary: 'Delete alert rule' })
  @ApiResponse({ status: 200, description: 'Alert rule deleted successfully' })
  @ApiResponse({ status: 404, description: 'Alert rule not found' })
  async removeRule(@CurrentAgency() agencyId: string, @Param('id') id: string) {
    await this.notificationsService.removeRule(agencyId, id);
    return { message: 'Alert rule deleted successfully' };
  }
}
