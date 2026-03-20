import { Entity, Column, ManyToOne, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { PatientCase } from '../../cases/entities/patient-case.entity';
import { Doctor } from '../../doctors/entities/doctor-profile.entity';

export enum EventType {
  CASE_CREATED = 'case_created',
  CASE_ASSIGNED = 'case_assigned',
  CASE_STATUS_CHANGED = 'case_status_changed',
  CASE_UPDATED = 'case_updated',
  DOCUMENT_UPLOADED = 'document_uploaded',
  DOCUMENT_VERIFIED = 'document_verified',
  DOCUMENT_REJECTED = 'document_rejected',
  TREATMENT_PLAN_CREATED = 'treatment_plan_created',
  TREATMENT_PLAN_SENT = 'treatment_plan_sent',
  TREATMENT_PLAN_APPROVED = 'treatment_plan_approved',
  TREATMENT_PLAN_REJECTED = 'treatment_plan_rejected',
  TREATMENT_PLAN_UPDATED = 'treatment_plan_updated',
  CLINICAL_NOTE_ADDED = 'clinical_note_added',
  CLINICAL_NOTE_UPDATED = 'clinical_note_updated',
  APPOINTMENT_SCHEDULED = 'appointment_scheduled',
  APPOINTMENT_COMPLETED = 'appointment_completed',
  APPOINTMENT_CANCELLED = 'appointment_cancelled',
  APPOINTMENT_RESCHEDULED = 'appointment_rescheduled',
  MESSAGE_SENT = 'message_sent',
  MESSAGE_RECEIVED = 'message_received',
  CONSENT_GIVEN = 'consent_given',
  CONSENT_REVOKED = 'consent_revoked',
  PAYMENT_RECEIVED = 'payment_received',
  INVOICE_GENERATED = 'invoice_generated',
  REVIEW_SUBMITTED = 'review_submitted',
  DOCTOR_COMMENT = 'doctor_comment',
  SYSTEM_NOTE = 'system_note',
  OTHER = 'other',
}

export enum EventCategory {
  CASE = 'case',
  DOCUMENT = 'document',
  TREATMENT = 'treatment',
  APPOINTMENT = 'appointment',
  COMMUNICATION = 'communication',
  PAYMENT = 'payment',
  CLINICAL = 'clinical',
  SYSTEM = 'system',
  OTHER = 'other',
}

export enum EventPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export interface EventMetadata {
  [key: string]: any;
  oldValue?: any;
  newValue?: any;
  changes?: any;
  documentId?: string;
  documentName?: string;
  appointmentId?: string;
  treatmentPlanId?: string;
  messageId?: string;
  amount?: number;
  status?: string;
}

export interface ActorInfo {
  actorId: string;
  actorType: 'doctor' | 'patient' | 'system' | 'admin';
  actorName: string;
  actorEmail?: string;
  actorAvatar?: string;
}

@Entity('timeline_events')
@Index(['patientCaseId', 'createdAt'])
@Index(['eventType'])
@Index(['eventCategory'])
@Index(['actorId', 'actorType'])
@Index(['createdAt'])
export class TimelineEvent extends BaseEntity {
  // Case Association
  @ManyToOne(() => PatientCase, (patientCase) => patientCase.timelineEvents, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'patientCaseId' })
  patientCase: PatientCase;

  @Column()
  patientCaseId: string;

  // Event Classification
  @Column({
    type: 'enum',
    enum: EventType,
  })
  eventType: EventType;

  @Column({
    type: 'enum',
    enum: EventCategory,
    default: EventCategory.CASE,
  })
  eventCategory: EventCategory;

  @Column({
    type: 'enum',
    enum: EventPriority,
    default: EventPriority.MEDIUM,
  })
  priority: EventPriority;

  // Event Content
  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  details: string;

  @Column({ type: 'text', nullable: true })
  htmlDescription: string;

  // Actor Information
  @Column({ length: 255 })
  actorId: string;

  @Column({ length: 50 })
  actorType: string; // doctor, patient, system, admin

  @Column({ length: 255 })
  actorName: string;

  @Column({ type: 'json', nullable: true })
  actorInfo: ActorInfo;

  @ManyToOne(() => Doctor, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  @Column({ nullable: true })
  doctorId: string;

  // Related Entity
  @Column({ length: 255, nullable: true })
  relatedEntityId: string;

  @Column({ length: 100, nullable: true })
  relatedEntityType: string; // document, treatment_plan, appointment, message, etc.

  @Column({ type: 'json', nullable: true })
  relatedEntityData: any;

  // Event Data
  @Column({ type: 'json', nullable: true })
  metadata: EventMetadata;

  @Column({ type: 'json', nullable: true })
  changes: any; // For tracking specific changes

  @Column({ type: 'text', nullable: true })
  previousValue: string;

  @Column({ type: 'text', nullable: true })
  newValue: string;

  // Timestamps
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  occurredAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ type: 'int', nullable: true })
  duration: number; // in seconds

  // Visibility and Display
  @Column({ default: true })
  isVisible: boolean;

  @Column({ default: true })
  isVisibleToPatient: boolean;

  @Column({ default: true })
  isVisibleToDoctor: boolean;

  @Column({ default: false })
  isConfidential: boolean;

  @Column({ default: false })
  isSystemGenerated: boolean;

  // Status
  @Column({ default: false })
  isCompleted: boolean;

  @Column({ default: false })
  requiresAction: boolean;

  @Column({ default: false })
  actionTaken: boolean;

  @Column({ type: 'timestamp', nullable: true })
  actionTakenAt: Date;

  @Column({ length: 255, nullable: true })
  actionTakenBy: string;

  // Attachments and Links
  @Column({ type: 'json', nullable: true })
  attachments: any[];

  @Column({ type: 'text', nullable: true })
  documentUrl: string;

  @Column({ type: 'text', nullable: true })
  linkUrl: string;

  @Column({ length: 255, nullable: true })
  linkText: string;

  // Icon and Visual
  @Column({ length: 100, nullable: true })
  icon: string;

  @Column({ length: 50, nullable: true })
  iconColor: string;

  @Column({ length: 50, nullable: true })
  badgeColor: string;

  @Column({ type: 'text', nullable: true })
  imageUrl: string;

  // Grouping
  @Column({ length: 255, nullable: true })
  groupId: string;

  @Column({ default: false })
  isGrouped: boolean;

  @Column({ type: 'int', default: 0 })
  groupOrder: number;

  // Comments and Notes
  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'text', nullable: true })
  internalNotes: string;

  @Column({ type: 'json', nullable: true })
  comments: any[];

  @Column({ type: 'int', default: 0 })
  commentCount: number;

  // Reactions
  @Column({ type: 'json', nullable: true })
  reactions: any[];

  @Column({ type: 'int', default: 0 })
  reactionCount: number;

  // Notification
  @Column({ default: false })
  notificationSent: boolean;

  @Column({ type: 'timestamp', nullable: true })
  notificationSentAt: Date;

  @Column({ default: false })
  emailSent: boolean;

  @Column({ default: false })
  smsSent: boolean;

  // Source and Context
  @Column({ length: 100, nullable: true })
  source: string; // web, mobile, api, system

  @Column({ length: 50, nullable: true })
  ipAddress: string;

  @Column({ length: 255, nullable: true })
  userAgent: string;

  @Column({ type: 'json', nullable: true })
  context: any;

  // Analytics
  @Column({ default: false })
  isViewed: boolean;

  @Column({ type: 'timestamp', nullable: true })
  viewedAt: Date;

  @Column({ type: 'int', default: 0 })
  viewCount: number;

  @Column({ type: 'timestamp', nullable: true })
  lastViewedAt: Date;

  // Tags and Categories
  @Column({ type: 'json', nullable: true })
  tags: string[];

  @Column({ type: 'json', nullable: true })
  labels: string[];

  @Column({ length: 100, nullable: true })
  customCategory: string;

  // Flagging
  @Column({ default: false })
  isFlagged: boolean;

  @Column({ type: 'timestamp', nullable: true })
  flaggedAt: Date;

  @Column({ length: 255, nullable: true })
  flaggedBy: string;

  @Column({ type: 'text', nullable: true })
  flagReason: string;

  // Version Control
  @Column({ type: 'int', default: 1 })
  version: number;

  @Column({ default: false })
  isEdited: boolean;

  @Column({ type: 'timestamp', nullable: true })
  editedAt: Date;

  @Column({ length: 255, nullable: true })
  editedBy: string;

  @Column({ type: 'json', nullable: true })
  editHistory: any[];

  // Deletion
  @Column({ default: false })
  isDeleted: boolean;

  @Column({ type: 'timestamp', nullable: true })
  deletedByUserAt: Date;

  @Column({ length: 255, nullable: true })
  deletedByUserId: string;

  // Computed fields
  get hoursOld(): number {
    const now = new Date();
    const occurred = new Date(this.occurredAt);
    const diffTime = Math.abs(now.getTime() - occurred.getTime());
    return Math.floor(diffTime / (1000 * 60 * 60));
  }

  get daysOld(): number {
    return Math.floor(this.hoursOld / 24);
  }

  get isRecent(): boolean {
    return this.hoursOld < 24;
  }

  get isToday(): boolean {
    const today = new Date();
    const occurred = new Date(this.occurredAt);
    return (
      today.getDate() === occurred.getDate() &&
      today.getMonth() === occurred.getMonth() &&
      today.getFullYear() === occurred.getFullYear()
    );
  }

  get eventTypeDisplay(): string {
    return this.eventType.replace(/_/g, ' ').toUpperCase();
  }

  get hasAttachments(): boolean {
    return this.attachments && this.attachments.length > 0;
  }
}
