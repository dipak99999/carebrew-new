import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { AlertRule } from './entities/alert-rule.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { QueryNotificationsDto } from './dto/query-notifications.dto';
import { CreateAlertRuleDto } from './dto/create-alert-rule.dto';
import { UpdateAlertRuleDto } from './dto/update-alert-rule.dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @InjectRepository(AlertRule)
    private alertRuleRepository: Repository<AlertRule>,
  ) {}

  async create(agencyId: string, createNotificationDto: CreateNotificationDto): Promise<Notification> {
    const notification = this.notificationRepository.create({
      ...createNotificationDto,
      agencyId,
    });
    return this.notificationRepository.save(notification);
  }

  async findAll(agencyId: string, query: QueryNotificationsDto) {
    const { page = 1, limit = 20, userId, type, priority, isRead } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.notificationRepository
      .createQueryBuilder('notification')
      .leftJoinAndSelect('notification.user', 'user')
      .where('notification.agencyId = :agencyId', { agencyId })
      .orderBy('notification.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (userId) {
      queryBuilder.andWhere('notification.userId = :userId', { userId });
    }

    if (type) {
      queryBuilder.andWhere('notification.type = :type', { type });
    }

    if (priority) {
      queryBuilder.andWhere('notification.priority = :priority', { priority });
    }

    if (isRead !== undefined) {
      queryBuilder.andWhere('notification.isRead = :isRead', { isRead });
    }

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(agencyId: string, id: string): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id, agencyId },
      relations: ['user'],
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return notification;
  }

  async markAsRead(agencyId: string, id: string): Promise<Notification> {
    const notification = await this.findOne(agencyId, id);
    notification.isRead = true;
    notification.readAt = new Date();
    return this.notificationRepository.save(notification);
  }

  async markAllAsRead(agencyId: string, userId: string): Promise<void> {
    await this.notificationRepository.update(
      { agencyId, userId, isRead: false },
      { isRead: true, readAt: new Date() },
    );
  }

  async getUnreadCount(agencyId: string, userId: string): Promise<number> {
    return this.notificationRepository.count({
      where: { agencyId, userId, isRead: false },
    });
  }

  async remove(agencyId: string, id: string): Promise<void> {
    const notification = await this.findOne(agencyId, id);
    await this.notificationRepository.remove(notification);
  }

  // Alert Rules
  async createRule(agencyId: string, createAlertRuleDto: CreateAlertRuleDto): Promise<AlertRule> {
    const rule = this.alertRuleRepository.create({
      ...createAlertRuleDto,
      agencyId,
    });
    return this.alertRuleRepository.save(rule);
  }

  async findAllRules(agencyId: string, isActive?: boolean) {
    const where: any = { agencyId };
    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const rules = await this.alertRuleRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });

    return { data: rules, total: rules.length };
  }

  async findOneRule(agencyId: string, id: string): Promise<AlertRule> {
    const rule = await this.alertRuleRepository.findOne({
      where: { id, agencyId },
    });

    if (!rule) {
      throw new NotFoundException('Alert rule not found');
    }

    return rule;
  }

  async updateRule(agencyId: string, id: string, updateAlertRuleDto: UpdateAlertRuleDto): Promise<AlertRule> {
    const rule = await this.findOneRule(agencyId, id);
    Object.assign(rule, updateAlertRuleDto);
    return this.alertRuleRepository.save(rule);
  }

  async toggleRule(agencyId: string, id: string): Promise<AlertRule> {
    const rule = await this.findOneRule(agencyId, id);
    rule.isActive = !rule.isActive;
    return this.alertRuleRepository.save(rule);
  }

  async removeRule(agencyId: string, id: string): Promise<void> {
    const rule = await this.findOneRule(agencyId, id);
    await this.alertRuleRepository.remove(rule);
  }
}
