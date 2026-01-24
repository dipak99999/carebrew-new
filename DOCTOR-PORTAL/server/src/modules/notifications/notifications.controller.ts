import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  Patch,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import {
  CreateNotificationDto,
  QueryNotificationsDto,
} from './dto';
import { CurrentDoctor } from '@/common/decorators/current-doctor.decorator';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new notification' })
  @ApiResponse({ status: 201, description: 'Notification created successfully' })
  create(@Body() createNotificationDto: CreateNotificationDto) {
    return this.notificationsService.create(createNotificationDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all notifications' })
  @ApiResponse({ status: 200, description: 'Notifications retrieved successfully' })
  findAll(
    @Query() query: QueryNotificationsDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.notificationsService.findAll(query, doctorId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get notification statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  getStats(@CurrentDoctor('id') doctorId: string) {
    return this.notificationsService.getStats(doctorId);
  }

  @Get('unread/count')
  @ApiOperation({ summary: 'Get unread notification count' })
  @ApiResponse({ status: 200, description: 'Unread count retrieved successfully' })
  getUnreadCount(@CurrentDoctor('id') doctorId: string) {
    return this.notificationsService.getUnreadCount(doctorId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a notification by ID' })
  @ApiParam({ name: 'id', description: 'Notification ID' })
  @ApiResponse({ status: 200, description: 'Notification retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  findOne(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.notificationsService.findOne(id, doctorId);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark a notification as read' })
  @ApiParam({ name: 'id', description: 'Notification ID' })
  @ApiResponse({ status: 200, description: 'Notification marked as read' })
  markAsRead(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.notificationsService.markAsRead(id, doctorId);
  }

  @Patch('read-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Mark all notifications as read' })
  @ApiResponse({ status: 204, description: 'All notifications marked as read' })
  markAllAsRead(@CurrentDoctor('id') doctorId: string) {
    return this.notificationsService.markAllAsRead(doctorId);
  }

  @Patch(':id/archive')
  @ApiOperation({ summary: 'Archive a notification' })
  @ApiParam({ name: 'id', description: 'Notification ID' })
  @ApiResponse({ status: 200, description: 'Notification archived successfully' })
  archive(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.notificationsService.archive(id, doctorId);
  }

  @Patch(':id/dismiss')
  @ApiOperation({ summary: 'Dismiss a notification' })
  @ApiParam({ name: 'id', description: 'Notification ID' })
  @ApiResponse({ status: 200, description: 'Notification dismissed successfully' })
  dismiss(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.notificationsService.dismiss(id, doctorId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a notification (soft delete)' })
  @ApiParam({ name: 'id', description: 'Notification ID' })
  @ApiResponse({ status: 204, description: 'Notification deleted successfully' })
  remove(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.notificationsService.remove(id, doctorId);
  }
}
