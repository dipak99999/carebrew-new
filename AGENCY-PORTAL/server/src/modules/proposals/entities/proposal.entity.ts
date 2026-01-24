import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { TreatmentRequest } from '../../treatment-requests/entities/treatment-request.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { Hospital } from '../../hospitals/entities/hospital.entity';

export enum ProposalStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  NEGOTIATING = 'negotiating',
  EXPIRED = 'expired',
}

@Entity('proposals')
@Index(['agencyId', 'status'])
@Index(['treatmentRequestId'])
@Index(['patientId', 'hospitalId'])
export class Proposal extends BaseEntity {
  // Agency relationship
  @Column({ type: 'uuid' })
  agencyId: string;

  // Treatment Request relationship
  @Column({ type: 'uuid' })
  treatmentRequestId: string;

  @ManyToOne(() => TreatmentRequest, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'treatmentRequestId' })
  treatmentRequest: TreatmentRequest;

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

  // Treatment Details
  @Column({ length: 255 })
  treatmentType: string;

  @Column({ type: 'text' })
  treatmentDescription: string;

  @Column({ type: 'text', nullable: true })
  treatmentProcedure?: string;

  // Doctor Information
  @Column({ length: 255, nullable: true })
  doctorName?: string;

  @Column({ length: 255, nullable: true })
  doctorSpecialization?: string;

  @Column({ type: 'int', nullable: true })
  doctorExperience?: number;

  @Column({ type: 'text', nullable: true })
  doctorQualifications?: string;

  // Cost Breakdown
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  treatmentCost: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  hospitalStayCost: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  medicationCost: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  testsCost: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
  })
  otherCosts: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
  })
  totalCost: number;

  @Column({ length: 10, default: 'USD' })
  currency: string;

  // Timeline
  @Column({ type: 'int', nullable: true, comment: 'Duration in days' })
  estimatedDuration?: number;

  @Column({ type: 'int', nullable: true, comment: 'Hospital stay in days' })
  hospitalStayDays?: number;

  @Column({ type: 'int', nullable: true, comment: 'Recovery time in days' })
  recoveryDays?: number;

  @Column({ type: 'date', nullable: true })
  availableFrom?: Date;

  @Column({ type: 'date', nullable: true })
  availableUntil?: Date;

  // Package Details
  @Column({
    type: 'simple-array',
    nullable: true,
  })
  inclusions?: string[];

  @Column({
    type: 'simple-array',
    nullable: true,
  })
  exclusions?: string[];

  @Column({
    type: 'simple-array',
    nullable: true,
    comment: 'Required pre-treatment tests',
  })
  requiredTests?: string[];

  // Success Rate & Statistics
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
  })
  successRate?: number;

  @Column({ type: 'int', nullable: true })
  annualProcedureCount?: number;

  // Terms & Conditions
  @Column({ type: 'text', nullable: true })
  paymentTerms?: string;

  @Column({ type: 'text', nullable: true })
  cancellationPolicy?: string;

  @Column({ type: 'text', nullable: true })
  followUpCare?: string;

  // Documents & Media
  @Column({
    type: 'simple-array',
    nullable: true,
  })
  attachments?: string[];

  @Column({ type: 'text', nullable: true })
  proposalDocumentUrl?: string;

  // Status & Tracking
  @Column({
    type: 'enum',
    enum: ProposalStatus,
    default: ProposalStatus.PENDING,
  })
  status: ProposalStatus;

  @Column({ type: 'timestamp', nullable: true })
  submittedAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  reviewedAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  acceptedAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  rejectedAt?: Date;

  @Column({ type: 'date', nullable: true })
  validUntil?: Date;

  // Negotiation
  @Column({ type: 'int', default: 0 })
  negotiationRound: number;

  @Column({ type: 'text', nullable: true })
  negotiationNotes?: string;

  // Rejection reason
  @Column({ type: 'text', nullable: true })
  rejectionReason?: string;

  // Internal Notes
  @Column({ type: 'text', nullable: true })
  internalNotes?: string;

  // Ratings (after treatment)
  @Column({
    type: 'decimal',
    precision: 3,
    scale: 2,
    nullable: true,
  })
  rating?: number;

  @Column({ type: 'text', nullable: true })
  feedback?: string;
}
