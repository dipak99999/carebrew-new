import { Entity, Column, ManyToOne, OneToMany, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Doctor } from '../../doctors/entities/doctor-profile.entity';
import { Message } from './message.entity';

export enum ConversationStatus {
  ACTIVE = 'active',
  ARCHIVED = 'archived',
  CLOSED = 'closed',
  PENDING = 'pending',
}

export enum ConversationType {
  CASE_DISCUSSION = 'case_discussion',
  CONSULTATION = 'consultation',
  FOLLOW_UP = 'follow_up',
  GENERAL = 'general',
  SUPPORT = 'support',
  EMERGENCY = 'emergency',
}

export interface ParticipantInfo {
  participantId: string;
  participantName: string;
  participantType: 'doctor' | 'patient' | 'admin' | 'support';
  participantEmail?: string;
  participantAvatar?: string;
  joinedAt: Date;
  isActive: boolean;
  lastSeenAt?: Date;
}

@Entity('conversations')
@Index(['doctorId', 'status'])
@Index(['patientId'])
@Index(['status'])
@Index(['createdAt'])
@Index(['lastMessageAt'])
export class Conversation extends BaseEntity {
  // Conversation Identification
  @Column({ length: 255, nullable: true })
  title: string;

  @Column({
    type: 'enum',
    enum: ConversationType,
    default: ConversationType.GENERAL,
  })
  conversationType: ConversationType;

  @Column({
    type: 'enum',
    enum: ConversationStatus,
    default: ConversationStatus.ACTIVE,
  })
  status: ConversationStatus;

  // Participants
  @ManyToOne(() => Doctor, (doctor) => doctor.conversations, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  @Column({ nullable: true })
  doctorId: string;

  @Column({ length: 255 })
  patientId: string; // Reference to patient in patient portal

  @Column({ length: 255 })
  patientName: string;

  @Column({ length: 255, nullable: true })
  patientEmail: string;

  @Column({ type: 'text', nullable: true })
  patientAvatar: string;

  @Column({ type: 'json', nullable: true })
  participants: ParticipantInfo[];

  // Related Case
  @Column({ nullable: true })
  patientCaseId: string;

  @Column({ length: 255, nullable: true })
  caseNumber: string;

  @Column({ length: 255, nullable: true })
  caseTitle: string;

  // Message Tracking
  @Column({ type: 'int', default: 0 })
  messagesCount: number;

  @Column({ type: 'timestamp', nullable: true })
  lastMessageAt: Date;

  @Column({ type: 'text', nullable: true })
  lastMessageText: string;

  @Column({ length: 255, nullable: true })
  lastMessageSenderId: string;

  @Column({ length: 255, nullable: true })
  lastMessageSenderName: string;

  // Unread Count
  @Column({ type: 'int', default: 0 })
  doctorUnreadCount: number;

  @Column({ type: 'int', default: 0 })
  patientUnreadCount: number;

  @Column({ type: 'timestamp', nullable: true })
  doctorLastReadAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  patientLastReadAt: Date;

  // Online Status
  @Column({ default: false })
  isDoctorOnline: boolean;

  @Column({ default: false })
  isPatientOnline: boolean;

  @Column({ type: 'timestamp', nullable: true })
  doctorLastSeenAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  patientLastSeenAt: Date;

  // Typing Indicators
  @Column({ default: false })
  isDoctorTyping: boolean;

  @Column({ default: false })
  isPatientTyping: boolean;

  @Column({ type: 'timestamp', nullable: true })
  doctorTypingAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  patientTypingAt: Date;

  // Conversation Settings
  @Column({ default: false })
  isMuted: boolean;

  @Column({ type: 'timestamp', nullable: true })
  mutedAt: Date;

  @Column({ length: 255, nullable: true })
  mutedBy: string;

  @Column({ default: false })
  isPinned: boolean;

  @Column({ type: 'timestamp', nullable: true })
  pinnedAt: Date;

  @Column({ default: true })
  notificationsEnabled: boolean;

  // Priority and Urgency
  @Column({ default: false })
  isUrgent: boolean;

  @Column({ default: false })
  requiresAttention: boolean;

  @Column({ type: 'int', default: 0 })
  priority: number; // 0 = normal, 1 = high, 2 = urgent

  @Column({ type: 'json', nullable: true })
  tags: string[];

  // Archival and Closure
  @Column({ type: 'timestamp', nullable: true })
  archivedAt: Date;

  @Column({ length: 255, nullable: true })
  archivedBy: string;

  @Column({ type: 'text', nullable: true })
  archivalReason: string;

  @Column({ type: 'timestamp', nullable: true })
  closedAt: Date;

  @Column({ length: 255, nullable: true })
  closedBy: string;

  @Column({ type: 'text', nullable: true })
  closureReason: string;

  // Encryption and Security
  @Column({ default: false })
  isEncrypted: boolean;

  @Column({ type: 'text', nullable: true })
  encryptionKey: string;

  @Column({ length: 50, nullable: true })
  encryptionMethod: string;

  // Quality and Metrics
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  averageResponseTime: number; // in minutes

  @Column({ type: 'int', default: 0 })
  totalAttachments: number;

  @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
  satisfactionRating: number;

  @Column({ type: 'text', nullable: true })
  feedback: string;

  // Metadata
  @Column({ type: 'json', nullable: true })
  metadata: any;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ length: 50, nullable: true })
  initiatedBy: string; // doctor, patient, system

  @Column({ type: 'timestamp', nullable: true })
  startedAt: Date;

  // Relations
  @OneToMany(() => Message, (message) => message.conversation)
  messages: Message[];

  // Computed fields
  get displayTitle(): string {
    if (this.title) return this.title;
    if (this.caseTitle) return `Case: ${this.caseTitle}`;
    return `Chat with ${this.patientName}`;
  }

  get hasUnreadMessages(): boolean {
    return this.doctorUnreadCount > 0;
  }

  get isActive(): boolean {
    return this.status === ConversationStatus.ACTIVE;
  }

  get daysSinceLastMessage(): number {
    if (!this.lastMessageAt) return 0;
    const today = new Date();
    const lastMsg = new Date(this.lastMessageAt);
    const diffTime = Math.abs(today.getTime() - lastMsg.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get isStale(): boolean {
    return this.daysSinceLastMessage > 7;
  }
}
