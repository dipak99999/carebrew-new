import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

export enum NotificationType {
  CLAIM_STATUS = 'claim_status',
  FRAUD_ALERT = 'fraud_alert',
  PAYMENT_PROCESSED = 'payment_processed',
  PROVIDER_VERIFIED = 'provider_verified',
  GENERAL = 'general',
}

export enum NotificationPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

@Entity('notifications')
@Index(['userId'])
@Index(['type'])
@Index(['isRead'])
@Index(['createdAt'])
export class Notification extends BaseEntity {
  @ApiProperty()
  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ApiProperty()
  @Column('uuid')
  userId: string;

  @ApiProperty({ enum: NotificationType, example: NotificationType.CLAIM_STATUS })
  @Column({
    type: 'enum',
    enum: NotificationType,
  })
  type: NotificationType;

  @ApiProperty({
    enum: NotificationPriority,
    default: NotificationPriority.MEDIUM,
    example: NotificationPriority.MEDIUM,
  })
  @Column({
    type: 'enum',
    enum: NotificationPriority,
    default: NotificationPriority.MEDIUM,
  })
  priority: NotificationPriority;

  @ApiProperty({ example: 'Claim Approved', maxLength: 200 })
  @Column({ length: 200 })
  title: string;

  @ApiProperty({ example: 'Your claim CLM-2024-12345 has been approved' })
  @Column({ type: 'text' })
  message: string;

  @ApiPropertyOptional({ example: 'claim' })
  @Column({ length: 100, nullable: true })
  entityType?: string;

  @ApiPropertyOptional()
  @Column('uuid', { nullable: true })
  entityId?: string;

  @ApiProperty({ default: false })
  @Column({ default: false })
  isRead: boolean;

  @ApiPropertyOptional()
  @Column({ type: 'timestamp', nullable: true })
  readAt?: Date;
}
