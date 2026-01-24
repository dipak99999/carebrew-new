import { Entity, Column, ManyToOne, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Doctor } from '../../doctors/entities/doctor.entity';

export enum NotificationType {
  NEW_CASE = 'new_case',
  CASE_ASSIGNED = 'case_assigned',
  CASE_UPDATE = 'case_update',
  MESSAGE = 'message',
  APPOINTMENT_SCHEDULED = 'appointment_scheduled',
  APPOINTMENT_REMINDER = 'appointment_reminder',
  APPOINTMENT_CANCELLED = 'appointment_cancelled',
  APPOINTMENT_RESCHEDULED = 'appointment_rescheduled',
  DOCUMENT_UPLOADED = 'document_uploaded',
  DOCUMENT_VERIFIED = 'document_verified',
  TREATMENT_PLAN_APPROVED = 'treatment_plan_approved',
  TREATMENT_PLAN_REJECTED = 'treatment_plan_rejected',
  PAYMENT_RECEIVED = 'payment_received',
  REVIEW_RECEIVED = 'review_received',
  ALERT = 'alert',
  SYSTEM = 'system',
  REMINDER = 'reminder',
  WARNING = 'warning',
  INFO = 'info',
}

export enum NotificationPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum NotificationStatus {
  UNREAD = 'unread',
  READ = 'read',
  ARCHIVED = 'archived',
  DELETED = 'deleted',
}

export enum DeliveryChannel {
  IN_APP = 'in_app',
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  WEBSOCKET = 'websocket',
}

export interface NotificationAction {
  label: string;
  type: string; // navigate, api_call, external_link
  url?: string;
  method?: string;
  data?: any;
}

export interface NotificationData {
  [key: string]: any;
  caseId?: string;
  caseNumber?: string;
  appointmentId?: string;
  messageId?: string;
  documentId?: string;
  treatmentPlanId?: string;
  patientName?: string;
  amount?: number;
  date?: Date;
}

@Entity('notifications')
@Index(['doctorId', 'status'])
@Index(['doctorId', 'createdAt'])
@Index(['notificationType'])
@Index(['status'])
@Index(['priority'])
@Index(['createdAt'])
export class Notification extends BaseEntity {
  // Doctor Association
  @ManyToOne(() => Doctor, (doctor) => doctor.notifications, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  @Column()
  doctorId: string;

  // Notification Classification
  @Column({
    type: 'enum',
    enum: NotificationType,
  })
  notificationType: NotificationType;

  @Column({
    type: 'enum',
    enum: NotificationPriority,
    default: NotificationPriority.MEDIUM,
  })
  priority: NotificationPriority;

  @Column({
    type: 'enum',
    enum: NotificationStatus,
    default: NotificationStatus.UNREAD,
  })
  status: NotificationStatus;

  // Content
  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ type: 'text', nullable: true })
  htmlMessage: string;

  @Column({ type: 'text', nullable: true })
  shortMessage: string; // For SMS or push notifications

  // Visual Elements
  @Column({ length: 100, nullable: true })
  icon: string;

  @Column({ type: 'text', nullable: true })
  imageUrl: string;

  @Column({ length: 50, nullable: true })
  color: string;

  @Column({ length: 50, nullable: true })
  badgeColor: string;

  // Actions and Links
  @Column({ type: 'text', nullable: true })
  actionUrl: string;

  @Column({ length: 100, nullable: true })
  actionLabel: string;

  @Column({ type: 'json', nullable: true })
  actions: NotificationAction[];

  @Column({ default: false })
  requiresAction: boolean;

  @Column({ type: 'timestamp', nullable: true })
  actionTakenAt: Date;

  // Related Entities
  @Column({ nullable: true })
  relatedEntityId: string;

  @Column({ length: 100, nullable: true })
  relatedEntityType: string; // case, appointment, message, document, etc.

  @Column({ type: 'json', nullable: true })
  data: NotificationData;

  // Sender Information (if applicable)
  @Column({ length: 255, nullable: true })
  senderId: string;

  @Column({ length: 100, nullable: true })
  senderType: string; // patient, doctor, system, admin

  @Column({ length: 255, nullable: true })
  senderName: string;

  @Column({ type: 'text', nullable: true })
  senderAvatar: string;

  // Status Tracking
  @Column({ default: false })
  isRead: boolean;

  @Column({ type: 'timestamp', nullable: true })
  readAt: Date;

  @Column({ default: false })
  isArchived: boolean;

  @Column({ type: 'timestamp', nullable: true })
  archivedAt: Date;

  @Column({ default: false })
  isDismissed: boolean;

  @Column({ type: 'timestamp', nullable: true })
  dismissedAt: Date;

  // Delivery Tracking
  @Column({ type: 'json', nullable: true })
  deliveryChannels: DeliveryChannel[];

  @Column({ default: false })
  inAppDelivered: boolean;

  @Column({ type: 'timestamp', nullable: true })
  inAppDeliveredAt: Date;

  @Column({ default: false })
  emailSent: boolean;

  @Column({ type: 'timestamp', nullable: true })
  emailSentAt: Date;

  @Column({ type: 'text', nullable: true })
  emailMessageId: string;

  @Column({ default: false })
  emailOpened: boolean;

  @Column({ type: 'timestamp', nullable: true })
  emailOpenedAt: Date;

  @Column({ default: false })
  smsSent: boolean;

  @Column({ type: 'timestamp', nullable: true })
  smsSentAt: Date;

  @Column({ type: 'text', nullable: true })
  smsMessageId: string;

  @Column({ default: false })
  pushSent: boolean;

  @Column({ type: 'timestamp', nullable: true })
  pushSentAt: Date;

  @Column({ type: 'text', nullable: true })
  pushMessageId: string;

  @Column({ default: false })
  pushOpened: boolean;

  @Column({ type: 'timestamp', nullable: true })
  pushOpenedAt: Date;

  @Column({ default: false })
  websocketSent: boolean;

  @Column({ type: 'timestamp', nullable: true })
  websocketSentAt: Date;

  // Scheduling
  @Column({ default: false })
  isScheduled: boolean;

  @Column({ type: 'timestamp', nullable: true })
  scheduledFor: Date;

  @Column({ default: false })
  isSent: boolean;

  @Column({ type: 'timestamp', nullable: true })
  sentAt: Date;

  // Expiry
  @Column({ type: 'timestamp', nullable: true })
  expiresAt: Date;

  @Column({ default: false })
  isExpired: boolean;

  // Grouping and Threading
  @Column({ length: 255, nullable: true })
  groupId: string;

  @Column({ length: 100, nullable: true })
  threadId: string;

  @Column({ default: false })
  isGrouped: boolean;

  @Column({ type: 'int', default: 1 })
  groupCount: number;

  // Retry Logic
  @Column({ type: 'int', default: 0 })
  deliveryAttempts: number;

  @Column({ type: 'timestamp', nullable: true })
  lastDeliveryAttempt: Date;

  @Column({ type: 'int', default: 3 })
  maxDeliveryAttempts: number;

  @Column({ type: 'text', nullable: true })
  deliveryError: string;

  @Column({ default: false })
  deliveryFailed: boolean;

  // Preferences Override
  @Column({ default: false })
  overridePreferences: boolean;

  @Column({ default: false })
  forceDelivery: boolean;

  @Column({ default: false })
  silentNotification: boolean;

  // Sound and Vibration
  @Column({ length: 100, nullable: true })
  soundFile: string;

  @Column({ default: true })
  playSound: boolean;

  @Column({ default: true })
  vibrate: boolean;

  // Deep Linking
  @Column({ type: 'text', nullable: true })
  deepLink: string;

  @Column({ type: 'json', nullable: true })
  deepLinkData: any;

  // Metadata
  @Column({ type: 'json', nullable: true })
  metadata: any;

  @Column({ type: 'json', nullable: true })
  tags: string[];

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ length: 100, nullable: true })
  source: string; // system, manual, automated, api

  // Template
  @Column({ length: 100, nullable: true })
  templateId: string;

  @Column({ type: 'json', nullable: true })
  templateVariables: any;

  // Tracking
  @Column({ type: 'int', default: 0 })
  viewCount: number;

  @Column({ type: 'timestamp', nullable: true })
  firstViewedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastViewedAt: Date;

  // Computed fields
  get isUnread(): boolean {
    return this.status === NotificationStatus.UNREAD;
  }

  get isUrgent(): boolean {
    return this.priority === NotificationPriority.URGENT || this.priority === NotificationPriority.HIGH;
  }

  get hoursOld(): number {
    const now = new Date();
    const created = new Date(this.createdAt);
    const diffTime = Math.abs(now.getTime() - created.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60));
  }

  get isRecent(): boolean {
    return this.hoursOld < 24;
  }

  get hasExpired(): boolean {
    if (!this.expiresAt) return false;
    return new Date() > new Date(this.expiresAt);
  }

  get deliverySuccess(): boolean {
    return this.isSent && !this.deliveryFailed;
  }
}
