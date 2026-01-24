import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification, NotificationType, NotificationPriority } from './entities/notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { QueryNotificationDto } from './dto/query-notification.dto';
import { NotificationsGateway } from './notifications.gateway';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepository: Repository<Notification>,
    private readonly notificationsGateway: NotificationsGateway,
  ) {}

  async create(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    entityType?: string,
    entityId?: string,
    priority: NotificationPriority = NotificationPriority.MEDIUM,
  ): Promise<Notification> {
    const notification = this.notificationRepository.create({
      userId,
      type,
      title,
      message,
      entityType,
      entityId,
      priority,
    });

    const savedNotification = await this.notificationRepository.save(notification);

    // Emit WebSocket event
    this.emitToUser(userId, 'notification:new', savedNotification);

    return savedNotification;
  }

  async findAll(
    userId: string,
    filters: QueryNotificationDto,
  ): Promise<{
    data: Notification[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    unreadCount: number;
  }> {
    const { page = 1, limit = 20, type, priority, isRead } = filters;

    const queryBuilder = this.notificationRepository
      .createQueryBuilder('notification')
      .where('notification.userId = :userId', { userId });

    if (type) {
      queryBuilder.andWhere('notification.type = :type', { type });
    }

    if (priority) {
      queryBuilder.andWhere('notification.priority = :priority', { priority });
    }

    if (isRead !== undefined) {
      queryBuilder.andWhere('notification.isRead = :isRead', { isRead });
    }

    queryBuilder.orderBy('notification.createdAt', 'DESC');

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    // Get unread count
    const unreadCount = await this.notificationRepository.count({
      where: { userId, isRead: false },
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      unreadCount,
    };
  }

  async markAsRead(id: string, userId: string): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id },
    });

    if (!notification) {
      throw new NotFoundException(`Notification with ID ${id} not found`);
    }

    if (notification.userId !== userId) {
      throw new ForbiddenException('You can only mark your own notifications as read');
    }

    notification.isRead = true;
    notification.readAt = new Date();

    return await this.notificationRepository.save(notification);
  }

  async markAllAsRead(userId: string): Promise<{ affected: number }> {
    const result = await this.notificationRepository.update(
      { userId, isRead: false },
      { isRead: true, readAt: new Date() },
    );

    return { affected: result.affected || 0 };
  }

  async delete(id: string, userId: string): Promise<void> {
    const notification = await this.notificationRepository.findOne({
      where: { id },
    });

    if (!notification) {
      throw new NotFoundException(`Notification with ID ${id} not found`);
    }

    if (notification.userId !== userId) {
      throw new ForbiddenException('You can only delete your own notifications');
    }

    await this.notificationRepository.softDelete(id);
  }

  emitToUser(userId: string, event: string, data: any): void {
    this.notificationsGateway.emitToUser(userId, event, data);
  }

  async notifyClaimStatusChange(
    claimId: string,
    claimNumber: string,
    oldStatus: string,
    newStatus: string,
    userId: string,
  ): Promise<void> {
    const title = `Claim Status Updated`;
    const message = `Claim ${claimNumber} status changed from ${oldStatus} to ${newStatus}`;

    await this.create(
      userId,
      NotificationType.CLAIM_STATUS,
      title,
      message,
      'claim',
      claimId,
      NotificationPriority.MEDIUM,
    );

    // Also emit WebSocket event
    this.emitToUser(userId, 'claim:status_changed', {
      claimId,
      claimNumber,
      oldStatus,
      newStatus,
    });
  }

  async notifyFraudAlert(
    alertId: string,
    claimId: string,
    claimNumber: string,
    riskLevel: string,
    userIds: string[],
  ): Promise<void> {
    const title = `Fraud Alert: ${riskLevel.toUpperCase()} Risk`;
    const message = `Claim ${claimNumber} has been flagged with ${riskLevel} risk level`;

    const priority =
      riskLevel === 'critical' || riskLevel === 'high'
        ? NotificationPriority.URGENT
        : NotificationPriority.HIGH;

    for (const userId of userIds) {
      await this.create(
        userId,
        NotificationType.FRAUD_ALERT,
        title,
        message,
        'fraud_alert',
        alertId,
        priority,
      );

      // Emit WebSocket event
      this.emitToUser(userId, 'fraud:alert', {
        alertId,
        claimId,
        claimNumber,
        riskLevel,
      });
    }
  }

  async notifyPaymentProcessed(
    paymentId: string,
    claimNumber: string,
    amount: number,
    userId: string,
  ): Promise<void> {
    const title = `Payment Processed`;
    const message = `Payment of $${amount.toFixed(2)} for claim ${claimNumber} has been processed`;

    await this.create(
      userId,
      NotificationType.PAYMENT_PROCESSED,
      title,
      message,
      'payment',
      paymentId,
      NotificationPriority.MEDIUM,
    );

    // Emit WebSocket event
    this.emitToUser(userId, 'payment:processed', {
      paymentId,
      claimNumber,
      amount,
    });
  }
}
