import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Notification, DeliveryChannel } from './entities/notification.entity';
import { User } from '../users/entities/user.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * Create a new notification
   */
  async create(createDto: CreateNotificationDto): Promise<Notification> {
    // Verify user exists
    const user = await this.userRepository.findOne({
      where: { id: createDto.userId },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${createDto.userId} not found`);
    }

    // Create notification
    const notification = this.notificationRepository.create({
      ...createDto,
      expiresAt: createDto.expiresAt ? new Date(createDto.expiresAt) : undefined,
    });

    const savedNotification = await this.notificationRepository.save(notification);

    // Send notification via specified channels
    if (createDto.channels && createDto.channels.length > 0) {
      await this.sendViaChannels(savedNotification, createDto.channels, user);
    }

    return savedNotification;
  }

  /**
   * Find all notifications for a user
   */
  async findUserNotifications(
    userId: string,
    options: {
      isRead?: boolean;
      isArchived?: boolean;
      limit?: number;
      offset?: number;
    } = {},
  ) {
    const { isRead, isArchived = false, limit = 50, offset = 0 } = options;

    const query = this.notificationRepository
      .createQueryBuilder('notification')
      .where('notification.userId = :userId', { userId })
      .andWhere('notification.isArchived = :isArchived', { isArchived });

    if (isRead !== undefined) {
      query.andWhere('notification.isRead = :isRead', { isRead });
    }

    // Exclude expired notifications
    query.andWhere(
      '(notification.expiresAt IS NULL OR notification.expiresAt > :now)',
      { now: new Date() },
    );

    const [data, total] = await query
      .orderBy('notification.createdAt', 'DESC')
      .skip(offset)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      unreadCount: await this.getUnreadCount(userId),
    };
  }

  /**
   * Get unread notification count for a user
   */
  async getUnreadCount(userId: string): Promise<number> {
    return await this.notificationRepository.count({
      where: {
        userId,
        isRead: false,
        isArchived: false,
      },
    });
  }

  /**
   * Mark a single notification as read
   */
  async markAsRead(notificationId: string, userId: string): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException(`Notification with ID ${notificationId} not found`);
    }

    // Verify user owns this notification
    if (notification.userId !== userId) {
      throw new ForbiddenException('You do not have permission to access this notification');
    }

    if (!notification.isRead) {
      notification.isRead = true;
      notification.readAt = new Date();
      await this.notificationRepository.save(notification);
    }

    return notification;
  }

  /**
   * Mark multiple notifications as read
   */
  async markMultipleAsRead(notificationIds: string[], userId: string): Promise<any> {
    // Verify all notifications belong to the user
    const notifications = await this.notificationRepository.find({
      where: {
        id: In(notificationIds),
      },
    });

    // Check ownership
    const unauthorizedNotifications = notifications.filter((n) => n.userId !== userId);
    if (unauthorizedNotifications.length > 0) {
      throw new ForbiddenException('Some notifications do not belong to you');
    }

    // Update all to read
    await this.notificationRepository.update(
      {
        id: In(notificationIds),
        userId,
        isRead: false,
      },
      {
        isRead: true,
        readAt: new Date(),
      },
    );

    return {
      message: 'Notifications marked as read',
      count: notificationIds.length,
    };
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId: string): Promise<any> {
    const result = await this.notificationRepository.update(
      {
        userId,
        isRead: false,
        isArchived: false,
      },
      {
        isRead: true,
        readAt: new Date(),
      },
    );

    return {
      message: 'All notifications marked as read',
      count: result.affected || 0,
    };
  }

  /**
   * Delete a notification
   */
  async deleteNotification(notificationId: string, userId: string): Promise<any> {
    const notification = await this.notificationRepository.findOne({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException(`Notification with ID ${notificationId} not found`);
    }

    // Verify user owns this notification
    if (notification.userId !== userId) {
      throw new ForbiddenException('You do not have permission to delete this notification');
    }

    await this.notificationRepository.softDelete(notificationId);

    return {
      message: 'Notification deleted successfully',
    };
  }

  /**
   * Archive a notification
   */
  async archiveNotification(notificationId: string, userId: string): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new NotFoundException(`Notification with ID ${notificationId} not found`);
    }

    // Verify user owns this notification
    if (notification.userId !== userId) {
      throw new ForbiddenException('You do not have permission to archive this notification');
    }

    notification.isArchived = true;
    return await this.notificationRepository.save(notification);
  }

  /**
   * Send notification via multiple channels
   */
  private async sendViaChannels(
    notification: Notification,
    channels: DeliveryChannel[],
    user: User,
  ): Promise<void> {
    const deliveryStatus: any = {};

    for (const channel of channels) {
      try {
        switch (channel) {
          case DeliveryChannel.IN_APP:
            // In-app notification is already created
            deliveryStatus[channel] = {
              sent: true,
              sentAt: new Date().toISOString(),
              delivered: true,
              deliveredAt: new Date().toISOString(),
            };
            break;

          case DeliveryChannel.EMAIL:
            await this.sendEmail(notification, user);
            deliveryStatus[channel] = {
              sent: true,
              sentAt: new Date().toISOString(),
            };
            break;

          case DeliveryChannel.SMS:
            await this.sendSms(notification, user);
            deliveryStatus[channel] = {
              sent: true,
              sentAt: new Date().toISOString(),
            };
            break;

          case DeliveryChannel.PUSH:
            await this.sendPushNotification(notification, user);
            deliveryStatus[channel] = {
              sent: true,
              sentAt: new Date().toISOString(),
            };
            break;

          default:
            this.logger.warn(`Unsupported channel: ${channel}`);
        }
      } catch (error) {
        this.logger.error(`Failed to send notification via ${channel}: ${error.message}`);
        deliveryStatus[channel] = {
          sent: false,
          error: error.message,
        };
      }
    }

    // Update notification with delivery status
    notification.deliveryStatus = deliveryStatus;
    await this.notificationRepository.save(notification);
  }

  /**
   * Send notification via email
   * This is a placeholder - integrate with your email service
   */
  async sendEmail(notification: Notification, user: User): Promise<void> {
    // TODO: Integrate with email service (SendGrid, AWS SES, etc.)
    this.logger.log(`Sending email notification to ${user.email}: ${notification.title}`);

    // Example email sending logic
    // await this.emailService.send({
    //   to: user.email,
    //   subject: notification.title,
    //   body: notification.message,
    //   actionUrl: notification.actionUrl,
    // });
  }

  /**
   * Send notification via SMS
   * This is a placeholder - integrate with your SMS service
   */
  async sendSms(notification: Notification, user: User): Promise<void> {
    // TODO: Integrate with SMS service (Twilio, AWS SNS, etc.)
    this.logger.log(`Sending SMS notification to ${user.phone}: ${notification.title}`);

    // Example SMS sending logic
    // await this.smsService.send({
    //   to: user.phone,
    //   message: `${notification.title}: ${notification.message}`,
    // });
  }

  /**
   * Send push notification
   * This is a placeholder - integrate with your push notification service
   */
  async sendPushNotification(notification: Notification, user: User): Promise<void> {
    // TODO: Integrate with push notification service (Firebase, OneSignal, etc.)
    this.logger.log(`Sending push notification to user ${user.id}: ${notification.title}`);

    // Example push notification logic
    // await this.pushService.send({
    //   userId: user.id,
    //   title: notification.title,
    //   body: notification.message,
    //   data: {
    //     actionUrl: notification.actionUrl,
    //     notificationId: notification.id,
    //   },
    // });
  }

  /**
   * Clean up expired notifications
   * This can be run as a cron job
   */
  async cleanupExpiredNotifications(): Promise<any> {
    const result = await this.notificationRepository.softDelete({
      expiresAt: In([new Date()]),
    });

    return {
      message: 'Expired notifications cleaned up',
      count: result.affected || 0,
    };
  }
}
