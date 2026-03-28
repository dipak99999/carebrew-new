import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { NotificationType } from './entities/notification.entity';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all notifications' })
  @ApiQuery({ name: 'type', required: false })
  async getAll(
    @CurrentUser('id') userId: string,
    @Query('type') type?: string,
  ) {
    if (type && Object.values(NotificationType).includes(type as NotificationType)) {
      return this.notificationsService.getByType(userId, type as NotificationType);
    }
    return this.notificationsService.getAll(userId);
  }

  @Get('unread')
  @ApiOperation({ summary: 'Get unread notifications' })
  async getUnread(@CurrentUser('id') userId: string) {
    return this.notificationsService.getUnread(userId);
  }

  @Get('unread-count')
  @ApiOperation({ summary: 'Get unread notification count' })
  async getUnreadCount(@CurrentUser('id') userId: string) {
    const count = await this.notificationsService.getUnreadCount(userId);
    return { count };
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark a notification as read' })
  async markAsRead(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    await this.notificationsService.markAsRead(id, userId);
    return { success: true };
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  async markAllAsRead(@CurrentUser('id') userId: string) {
    await this.notificationsService.markAllAsRead(userId);
    return { success: true };
  }

  @Delete('read')
  @ApiOperation({ summary: 'Delete all read notifications' })
  async deleteAllRead(@CurrentUser('id') userId: string) {
    await this.notificationsService.deleteAllRead(userId);
    return { success: true };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a notification' })
  async delete(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    await this.notificationsService.delete(id, userId);
    return { success: true };
  }

  @Post('test')
  @ApiOperation({ summary: 'Send a test notification' })
  async testNotification(
    @CurrentUser('id') userId: string,
    @CurrentUser('email') userEmail: string,
    @Body() body: { channel?: string },
  ) {
    const notification = await this.notificationsService.create({
      userId,
      userEmail,
      type: NotificationType.SYSTEM,
      title: 'Test Notification',
      message: 'This is a test notification to verify your notification delivery is working correctly.',
      sendEmail: body.channel === 'email',
    });
    return { success: true, notification };
  }
}
