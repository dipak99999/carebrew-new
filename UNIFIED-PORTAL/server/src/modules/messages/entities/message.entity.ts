import { Entity, Column, ManyToOne, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Conversation } from './conversation.entity';
import { Doctor } from '../../doctors/entities/doctor-profile.entity';

export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  VIDEO = 'video',
  AUDIO = 'audio',
  FILE = 'file',
  VOICE_NOTE = 'voice_note',
  SYSTEM = 'system',
  NOTIFICATION = 'notification',
  CASE_UPDATE = 'case_update',
  APPOINTMENT_REMINDER = 'appointment_reminder',
}

export enum MessageStatus {
  SENDING = 'sending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
  DELETED = 'deleted',
}

export enum SenderType {
  DOCTOR = 'doctor',
  PATIENT = 'patient',
  SYSTEM = 'system',
  ADMIN = 'admin',
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string; // image, video, audio, document, etc.
  mimeType: string;
  size: number;
  thumbnailUrl?: string;
  duration?: number; // for audio/video in seconds
  dimensions?: {
    width: number;
    height: number;
  };
}

export interface ReplyTo {
  messageId: string;
  messageText: string;
  senderName: string;
  senderId: string;
  senderType: SenderType;
  sentAt: Date;
}

export interface Reaction {
  emoji: string;
  userId: string;
  userName: string;
  userType: SenderType;
  reactedAt: Date;
}

@Entity('messages')
@Index(['conversationId', 'createdAt'])
@Index(['senderId', 'senderType'])
@Index(['status'])
@Index(['createdAt'])
export class Message extends BaseEntity {
  // Conversation Association
  @ManyToOne(() => Conversation, (conversation) => conversation.messages, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'conversationId' })
  conversation: Conversation;

  @Column()
  conversationId: string;

  // Sender Information
  @Column({ length: 255 })
  senderId: string;

  @Column({
    type: 'enum',
    enum: SenderType,
  })
  senderType: SenderType;

  @Column({ length: 255 })
  senderName: string;

  @Column({ type: 'text', nullable: true })
  senderAvatar: string;

  @ManyToOne(() => Doctor, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  @Column({ nullable: true })
  doctorId: string;

  // Receiver Information
  @Column({ length: 255 })
  receiverId: string;

  @Column({
    type: 'enum',
    enum: SenderType,
  })
  receiverType: SenderType;

  @Column({ length: 255 })
  receiverName: string;

  // Message Content
  @Column({
    type: 'enum',
    enum: MessageType,
    default: MessageType.TEXT,
  })
  messageType: MessageType;

  @Column({ type: 'text', nullable: true })
  content: string;

  @Column({ type: 'text', nullable: true })
  htmlContent: string;

  @Column({ type: 'json', nullable: true })
  metadata: any;

  // Message Status
  @Column({
    type: 'enum',
    enum: MessageStatus,
    default: MessageStatus.SENT,
  })
  status: MessageStatus;

  @Column({ type: 'timestamp', nullable: true })
  sentAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  deliveredAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  readAt: Date;

  @Column({ default: false })
  isRead: boolean;

  @Column({ default: false })
  isDelivered: boolean;

  // Attachments
  @Column({ type: 'json', nullable: true })
  attachments: Attachment[];

  @Column({ type: 'int', default: 0 })
  attachmentCount: number;

  // Reply and Thread
  @Column({ default: false })
  isReply: boolean;

  @Column({ type: 'json', nullable: true })
  replyTo: ReplyTo;

  @Column({ nullable: true })
  replyToMessageId: string;

  @Column({ type: 'int', default: 0 })
  replyCount: number;

  // Reactions and Interactions
  @Column({ type: 'json', nullable: true })
  reactions: Reaction[];

  @Column({ type: 'int', default: 0 })
  reactionCount: number;

  // Forwarding
  @Column({ default: false })
  isForwarded: boolean;

  @Column({ length: 255, nullable: true })
  forwardedFromId: string;

  @Column({ type: 'timestamp', nullable: true })
  forwardedAt: Date;

  // Editing
  @Column({ default: false })
  isEdited: boolean;

  @Column({ type: 'timestamp', nullable: true })
  editedAt: Date;

  @Column({ type: 'text', nullable: true })
  originalContent: string;

  @Column({ type: 'json', nullable: true })
  editHistory: any[];

  // Deletion
  @Column({ default: false })
  isDeletedBySender: boolean;

  @Column({ default: false })
  isDeletedByReceiver: boolean;

  @Column({ type: 'timestamp', nullable: true })
  deletedBySenderAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  deletedByReceiverAt: Date;

  // System Messages
  @Column({ default: false })
  isSystemMessage: boolean;

  @Column({ length: 100, nullable: true })
  systemMessageType: string; // case_assigned, appointment_scheduled, etc.

  @Column({ type: 'json', nullable: true })
  systemMessageData: any;

  // Priority and Urgency
  @Column({ default: false })
  isUrgent: boolean;

  @Column({ default: false })
  isImportant: boolean;

  @Column({ default: false })
  isPinned: boolean;

  @Column({ type: 'int', default: 0 })
  priority: number;

  // Encryption
  @Column({ default: false })
  isEncrypted: boolean;

  @Column({ type: 'text', nullable: true })
  encryptedContent: string;

  @Column({ length: 50, nullable: true })
  encryptionMethod: string;

  // Delivery Tracking
  @Column({ type: 'int', default: 0 })
  deliveryAttempts: number;

  @Column({ type: 'timestamp', nullable: true })
  lastDeliveryAttempt: Date;

  @Column({ type: 'text', nullable: true })
  deliveryError: string;

  // Notification
  @Column({ default: false })
  notificationSent: boolean;

  @Column({ type: 'timestamp', nullable: true })
  notificationSentAt: Date;

  @Column({ default: false })
  emailNotificationSent: boolean;

  @Column({ default: false })
  smsNotificationSent: boolean;

  @Column({ default: false })
  pushNotificationSent: boolean;

  // Translation
  @Column({ default: false })
  isTranslated: boolean;

  @Column({ length: 10, nullable: true })
  originalLanguage: string;

  @Column({ length: 10, nullable: true })
  translatedLanguage: string;

  @Column({ type: 'text', nullable: true })
  translatedContent: string;

  // Moderation
  @Column({ default: false })
  isFlagged: boolean;

  @Column({ type: 'timestamp', nullable: true })
  flaggedAt: Date;

  @Column({ length: 255, nullable: true })
  flaggedBy: string;

  @Column({ type: 'text', nullable: true })
  flagReason: string;

  @Column({ default: false })
  isModerated: boolean;

  @Column({ type: 'timestamp', nullable: true })
  moderatedAt: Date;

  @Column({ length: 255, nullable: true })
  moderatedBy: string;

  // Client Information
  @Column({ length: 100, nullable: true })
  clientType: string; // web, mobile_ios, mobile_android, api

  @Column({ length: 255, nullable: true })
  userAgent: string;

  @Column({ length: 50, nullable: true })
  ipAddress: string;

  // Computed fields
  get isFromDoctor(): boolean {
    return this.senderType === SenderType.DOCTOR;
  }

  get isFromPatient(): boolean {
    return this.senderType === SenderType.PATIENT;
  }

  get hasAttachments(): boolean {
    return this.attachmentCount > 0;
  }

  get readDelay(): number {
    if (!this.readAt || !this.sentAt) return null;
    const diffTime = new Date(this.readAt).getTime() - new Date(this.sentAt).getTime();
    return Math.floor(diffTime / (1000 * 60)); // in minutes
  }

  get hoursOld(): number {
    const now = new Date();
    const created = new Date(this.createdAt);
    const diffTime = Math.abs(now.getTime() - created.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60));
  }

  get isDeleted(): boolean {
    return this.isDeletedBySender || this.isDeletedByReceiver;
  }
}
