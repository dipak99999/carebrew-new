import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

export enum NotificationType {
  PATIENT_ADMISSION = 'patient_admission',
  PATIENT_DISCHARGE = 'patient_discharge',
  TREATMENT_PROPOSAL = 'treatment_proposal',
  TREATMENT_UPDATE = 'treatment_update',
  INVOICE_GENERATED = 'invoice_generated',
  PAYMENT_RECEIVED = 'payment_received',
  CLAIM_SUBMITTED = 'claim_submitted',
  CLAIM_APPROVED = 'claim_approved',
  CLAIM_REJECTED = 'claim_rejected',
  DOCUMENT_UPLOADED = 'document_uploaded',
  CREDENTIAL_EXPIRING = 'credential_expiring',
  CREDENTIAL_EXPIRED = 'credential_expired',
  APPOINTMENT_REMINDER = 'appointment_reminder',
  TASK_ASSIGNED = 'task_assigned',
  SYSTEM_ALERT = 'system_alert',
  SYSTEM_UPDATE = 'system_update',
  OTHER = 'other',
}

export enum NotificationPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum NotificationCategory {
  CLINICAL = 'clinical',
  ADMINISTRATIVE = 'administrative',
  FINANCIAL = 'financial',
  COMPLIANCE = 'compliance',
  SYSTEM = 'system',
  OTHER = 'other',
}

export enum DeliveryChannel {
  IN_APP = 'in_app',
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  WHATSAPP = 'whatsapp',
}

export enum EntityType {
  PATIENT = 'patient',
  TREATMENT = 'treatment',
  INVOICE = 'invoice',
  CLAIM = 'claim',
  PROPOSAL = 'proposal',
  DOCUMENT = 'document',
  CREDENTIAL = 'credential',
  APPOINTMENT = 'appointment',
  USER = 'user',
  OTHER = 'other',
}

@Entity('notifications')
@Index(['userId'])
@Index(['type'])
@Index(['priority'])
@Index(['isRead'])
@Index(['createdAt'])
export class Notification extends BaseEntity {
  // User Relationship
  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  // Notification Details
  @Column({ type: 'enum', enum: NotificationType })
  type: NotificationType;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  message: string;

  // Priority & Category
  @Column({ type: 'enum', enum: NotificationPriority, default: NotificationPriority.MEDIUM })
  priority: NotificationPriority;

  @Column({ type: 'enum', enum: NotificationCategory, default: NotificationCategory.OTHER })
  category: NotificationCategory;

  // Action
  @Column({ name: 'action_url', type: 'text', nullable: true })
  actionUrl: string;

  @Column({ name: 'action_label', type: 'varchar', length: 100, nullable: true })
  actionLabel: string;

  // Entity Association (Polymorphic)
  @Column({ name: 'entity_type', type: 'enum', enum: EntityType, nullable: true })
  entityType: EntityType;

  @Column({ name: 'entity_id', type: 'uuid', nullable: true })
  entityId: string;

  // Delivery
  @Column({ type: 'json', nullable: true })
  channels: DeliveryChannel[]; // Channels to deliver notification

  @Column({ name: 'delivery_status', type: 'json', nullable: true })
  deliveryStatus: {
    [key in DeliveryChannel]?: {
      sent: boolean;
      sentAt?: string;
      delivered?: boolean;
      deliveredAt?: string;
      error?: string;
    };
  };

  // Status
  @Column({ name: 'is_read', type: 'boolean', default: false })
  isRead: boolean;

  @Column({ name: 'read_at', type: 'timestamp', nullable: true })
  readAt: Date;

  @Column({ name: 'is_archived', type: 'boolean', default: false })
  isArchived: boolean;

  // Metadata
  @Column({ type: 'json', nullable: true })
  metadata: {
    [key: string]: any;
  };

  // Expiry
  @Column({ name: 'expires_at', type: 'timestamp', nullable: true })
  expiresAt: Date;
}
