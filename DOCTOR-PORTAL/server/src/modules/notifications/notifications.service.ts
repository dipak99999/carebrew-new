import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Notification,
  NotificationStatus,
  NotificationPriority,
  NotificationType,
  DeliveryChannel,
} from './entities/notification.entity';
import { Doctor } from '../doctors/entities/doctor.entity';
import {
  CreateNotificationDto,
  QueryNotificationsDto,
} from './dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    @InjectRepository(Doctor)
    private readonly doctorRepository: Repository<Doctor>,
  ) {}

  /**
   * Create a new notification
   */
  async create(
    createNotificationDto: CreateNotificationDto,
  ): Promise<Notification> {
    const doctor = await this.doctorRepository.findOne({
      where: { id: createNotificationDto.doctorId },
    });

    if (!doctor) {
      throw new NotFoundException(
        `Doctor with ID ${createNotificationDto.doctorId} not found`,
      );
    }

    const notification = new Notification();
    notification.doctorId = createNotificationDto.doctorId;
    notification.notificationType = createNotificationDto.notificationType;
    notification.title = createNotificationDto.title;
    notification.message = createNotificationDto.message;
    notification.priority =
      createNotificationDto.priority || NotificationPriority.MEDIUM;
    notification.actionUrl = createNotificationDto.actionUrl;
    notification.actionLabel = createNotificationDto.actionLabel;
    notification.relatedEntityId = createNotificationDto.relatedEntityId;
    notification.relatedEntityType = createNotificationDto.relatedEntityType;
    notification.data = createNotificationDto.data;
    notification.requiresAction = createNotificationDto.requiresAction || false;
    notification.status = NotificationStatus.UNREAD;
    notification.isRead = false;
    notification.isSent = true;
    notification.sentAt = new Date();
    notification.deliveryChannels = [DeliveryChannel.IN_APP, DeliveryChannel.WEBSOCKET];
    notification.inAppDelivered = true;
    notification.inAppDeliveredAt = new Date();
    notification.source = 'system';

    return this.notificationRepository.save(notification);
  }

  /**
   * Get all notifications for a doctor
   */
  async findAll(
    query: QueryNotificationsDto,
    doctorId: string,
  ): Promise<{ data: Notification[]; total: number; page: number; limit: number }> {
    const {
      notificationType,
      status,
      priority,
      unreadOnly,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.notificationRepository
      .createQueryBuilder('notification')
      .where('notification.doctorId = :doctorId', { doctorId });

    if (notificationType) {
      queryBuilder.andWhere('notification.notificationType = :notificationType', {
        notificationType,
      });
    }

    if (status) {
      queryBuilder.andWhere('notification.status = :status', { status });
    }

    if (priority) {
      queryBuilder.andWhere('notification.priority = :priority', { priority });
    }

    if (unreadOnly) {
      queryBuilder.andWhere('notification.isRead = :isRead', { isRead: false });
    }

    // Filter out expired notifications
    queryBuilder.andWhere(
      '(notification.expiresAt IS NULL OR notification.expiresAt > :now)',
      { now: new Date() },
    );

    const allowedSortFields = ['createdAt', 'readAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`notification.${sortField}`, sortOrder);

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  /**
   * Get a single notification
   */
  async findOne(id: string, doctorId: string): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id, doctorId },
      relations: ['doctor'],
    });

    if (!notification) {
      throw new NotFoundException(`Notification with ID ${id} not found`);
    }

    return notification;
  }

  /**
   * Mark notification as read
   */
  async markAsRead(id: string, doctorId: string): Promise<Notification> {
    const notification = await this.findOne(id, doctorId);

    if (notification.isRead) {
      return notification;
    }

    notification.isRead = true;
    notification.readAt = new Date();
    notification.status = NotificationStatus.READ;
    notification.viewCount = (notification.viewCount || 0) + 1;
    notification.lastViewedAt = new Date();

    if (!notification.firstViewedAt) {
      notification.firstViewedAt = new Date();
    }

    return this.notificationRepository.save(notification);
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(doctorId: string): Promise<void> {
    await this.notificationRepository.update(
      {
        doctorId,
        isRead: false,
      },
      {
        isRead: true,
        readAt: new Date(),
        status: NotificationStatus.READ,
      },
    );
  }

  /**
   * Archive notification
   */
  async archive(id: string, doctorId: string): Promise<Notification> {
    const notification = await this.findOne(id, doctorId);

    notification.isArchived = true;
    notification.archivedAt = new Date();
    notification.status = NotificationStatus.ARCHIVED;

    return this.notificationRepository.save(notification);
  }

  /**
   * Delete notification (soft delete)
   */
  async remove(id: string, doctorId: string): Promise<void> {
    const notification = await this.findOne(id, doctorId);
    await this.notificationRepository.softDelete(id);
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(doctorId: string): Promise<number> {
    return this.notificationRepository.count({
      where: {
        doctorId,
        isRead: false,
        status: NotificationStatus.UNREAD,
      },
    });
  }

  /**
   * Get notification statistics
   */
  async getStats(doctorId: string): Promise<any> {
    const [
      totalNotifications,
      unreadNotifications,
      urgentNotifications,
      recentNotifications,
    ] = await Promise.all([
      this.notificationRepository.count({ where: { doctorId } }),
      this.notificationRepository.count({
        where: { doctorId, isRead: false },
      }),
      this.notificationRepository.count({
        where: { doctorId, priority: NotificationPriority.URGENT, isRead: false },
      }),
      this.notificationRepository.count({
        where: {
          doctorId,
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
        },
      }),
    ]);

    // Get notifications by type
    const byType = await this.notificationRepository
      .createQueryBuilder('notification')
      .select('notification.notificationType', 'type')
      .addSelect('COUNT(*)', 'count')
      .where('notification.doctorId = :doctorId', { doctorId })
      .andWhere('notification.isRead = :isRead', { isRead: false })
      .groupBy('notification.notificationType')
      .getRawMany();

    return {
      totalNotifications,
      unreadNotifications,
      urgentNotifications,
      recentNotifications,
      byType: byType.reduce((acc, item) => {
        acc[item.type] = parseInt(item.count, 10);
        return acc;
      }, {}),
    };
  }

  /**
   * Create notification for specific event types
   */
  async createNotificationForEvent(
    doctorId: string,
    type: NotificationType,
    title: string,
    message: string,
    data?: any,
    priority: NotificationPriority = NotificationPriority.MEDIUM,
  ): Promise<Notification> {
    return this.create({
      doctorId,
      notificationType: type,
      title,
      message,
      priority,
      data,
    });
  }

  /**
   * Dismiss notification
   */
  async dismiss(id: string, doctorId: string): Promise<Notification> {
    const notification = await this.findOne(id, doctorId);

    notification.isDismissed = true;
    notification.dismissedAt = new Date();

    return this.notificationRepository.save(notification);
  }
}
