import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Proposal } from '../../proposals/entities/proposal.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { Hospital } from '../../hospitals/entities/hospital.entity';
import { TeamMember } from '../../team-members/entities/team-member.entity';

export enum ScheduledTreatmentStatus {
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY = 'ready',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  POSTPONED = 'postponed',
}

export interface ChecklistItem {
  id: string;
  title: string;
  description?: string;
  required: boolean;
  completed: boolean;
  completedAt?: Date;
  completedBy?: string;
  category: 'medical' | 'travel' | 'financial' | 'administrative';
}

@Entity('scheduled_treatments')
@Index(['agencyId', 'status'])
@Index(['scheduledDate', 'status'])
@Index(['patientId', 'hospitalId'])
export class ScheduledTreatment extends BaseEntity {
  // Agency relationship
  @Column({ type: 'uuid' })
  agencyId: string;

  // Proposal relationship (accepted proposal)
  @Column({ type: 'uuid' })
  proposalId: string;

  @ManyToOne(() => Proposal, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'proposalId' })
  proposal: Proposal;

  // Patient relationship
  @Column({ type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Patient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  // Hospital relationship
  @Column({ type: 'uuid' })
  hospitalId: string;

  @ManyToOne(() => Hospital, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'hospitalId' })
  hospital: Hospital;

  // Coordinator relationship
  @Column({ type: 'uuid', nullable: true })
  coordinatorId?: string;

  @ManyToOne(() => TeamMember, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'coordinatorId' })
  coordinator?: TeamMember;

  // Treatment Details
  @Column({ length: 255 })
  treatmentType: string;

  @Column({ type: 'text' })
  treatmentDescription: string;

  // Doctor Information
  @Column({ length: 255, nullable: true })
  doctorName?: string;

  @Column({ length: 255, nullable: true })
  doctorSpecialization?: string;

  // Schedule
  @Column({ type: 'date' })
  scheduledDate: Date;

  @Column({ type: 'time', nullable: true })
  scheduledTime?: string;

  @Column({ type: 'date', nullable: true })
  expectedDischargeDate?: Date;

  @Column({ type: 'date', nullable: true })
  actualDischargeDate?: Date;

  // Cost (final confirmed cost)
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  totalCost: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  paidAmount: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  balanceAmount: number;

  @Column({ length: 10, default: 'USD' })
  currency: string;

  // Pre-Treatment Checklist
  @Column({
    type: 'simple-json',
    nullable: true,
  })
  checklist?: ChecklistItem[];

  @Column({ type: 'int', default: 0 })
  checklistCompletedCount: number;

  @Column({ type: 'int', default: 0 })
  checklistTotalCount: number;

  // Status & Tracking
  @Column({
    type: 'enum',
    enum: ScheduledTreatmentStatus,
    default: ScheduledTreatmentStatus.CONFIRMED,
  })
  status: ScheduledTreatmentStatus;

  @Column({ type: 'timestamp', nullable: true })
  confirmedAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  startedAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  cancelledAt?: Date;

  // Cancellation Details
  @Column({ type: 'text', nullable: true })
  cancellationReason?: string;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  cancellationFee?: number;

  // Hospital Information
  @Column({ length: 255, nullable: true })
  roomNumber?: string;

  @Column({ length: 255, nullable: true })
  wardType?: string;

  @Column({ type: 'text', nullable: true })
  specialInstructions?: string;

  // Documents
  @Column({
    type: 'simple-array',
    nullable: true,
  })
  documents?: string[];

  @Column({ type: 'text', nullable: true })
  admissionLetterUrl?: string;

  // Post-Treatment
  @Column({ type: 'text', nullable: true })
  treatmentOutcome?: string;

  @Column({ type: 'text', nullable: true })
  complications?: string;

  @Column({ type: 'text', nullable: true })
  followUpInstructions?: string;

  @Column({ type: 'date', nullable: true })
  nextFollowUpDate?: Date;

  // Rating & Feedback
  @Column({
    type: 'decimal',
    precision: 3,
    scale: 2,
    nullable: true,
  })
  patientRating?: number;

  @Column({ type: 'text', nullable: true })
  patientFeedback?: string;

  // Internal Notes
  @Column({ type: 'text', nullable: true })
  internalNotes?: string;

  // Alerts
  @Column({ type: 'boolean', default: false })
  hasAlerts: boolean;

  @Column({ type: 'simple-json', nullable: true })
  alerts?: Array<{
    type: string;
    message: string;
    priority: 'low' | 'medium' | 'high';
    createdAt: Date;
  }>;
}
