import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { Hospital } from '../../hospitals/entities/hospital.entity';
import { TeamMember } from '../../team-members/entities/team-member.entity';

export enum TreatmentRequestStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  VIEWED = 'viewed',
  RESPONDED = 'responded',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
}

export enum TreatmentUrgency {
  ROUTINE = 'routine',
  URGENT = 'urgent',
  EMERGENCY = 'emergency',
}

@Entity('treatment_requests')
@Index(['agencyId', 'status'])
@Index(['patientId', 'hospitalId'])
export class TreatmentRequest extends BaseEntity {
  // Agency relationship
  @Column({ type: 'uuid' })
  agencyId: string;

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

  // Request Details
  @Column({ length: 255 })
  treatmentType: string;

  @Column({ type: 'text' })
  medicalCondition: string;

  @Column({ type: 'text', nullable: true })
  symptoms?: string;

  @Column({ type: 'text', nullable: true })
  diagnosis?: string;

  @Column({ type: 'text', nullable: true })
  currentTreatment?: string;

  @Column({
    type: 'simple-array',
    nullable: true,
    comment: 'Attached medical documents',
  })
  medicalDocuments?: string[];

  // Timeline Preferences
  @Column({ type: 'date', nullable: true })
  preferredStartDate?: Date;

  @Column({
    type: 'enum',
    enum: TreatmentUrgency,
    default: TreatmentUrgency.ROUTINE,
  })
  urgency: TreatmentUrgency;

  // Budget
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  budgetMin?: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
  })
  budgetMax?: number;

  @Column({ length: 10, default: 'USD' })
  currency: string;

  // Additional Requirements
  @Column({ type: 'text', nullable: true })
  specialRequirements?: string;

  @Column({ type: 'text', nullable: true })
  questions?: string;

  // Status & Tracking
  @Column({
    type: 'enum',
    enum: TreatmentRequestStatus,
    default: TreatmentRequestStatus.DRAFT,
  })
  status: TreatmentRequestStatus;

  @Column({ type: 'timestamp', nullable: true })
  sentAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  viewedAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  respondedAt?: Date;

  @Column({ type: 'date', nullable: true })
  expiryDate?: Date;

  // Internal Notes
  @Column({ type: 'text', nullable: true })
  internalNotes?: string;

  // Response tracking
  @Column({ type: 'int', default: 0 })
  proposalCount: number;
}
