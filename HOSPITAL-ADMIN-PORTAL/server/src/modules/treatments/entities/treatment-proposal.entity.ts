import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { Doctor } from '../../doctors/entities/doctor.entity';
import { Hospital } from '../../settings/entities/hospital.entity';
import { User } from '../../users/entities/user.entity';

export enum ProposalStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  PENDING_PATIENT_RESPONSE = 'pending_patient_response',
  ACCEPTED_BY_PATIENT = 'accepted_by_patient',
  DECLINED_BY_PATIENT = 'declined_by_patient',
  NEGOTIATION = 'negotiation',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
}

@Entity('treatment_proposals')
@Index(['proposalNumber'], { unique: true })
@Index(['patientId'])
@Index(['doctorId'])
@Index(['status'])
@Index(['proposedStartDate'])
export class TreatmentProposal extends BaseEntity {
  // Proposal Identification
  @Column({ name: 'proposal_number', type: 'varchar', length: 50, unique: true })
  proposalNumber: string;

  // Associations
  @Column({ name: 'patient_id', type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Patient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  @Column({ name: 'doctor_id', type: 'uuid' })
  doctorId: string;

  @ManyToOne(() => Doctor, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'doctor_id' })
  doctor: Doctor;

  @Column({ name: 'hospital_id', type: 'uuid' })
  hospitalId: string;

  @ManyToOne(() => Hospital, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'hospital_id' })
  hospital: Hospital;

  // Treatment Details
  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'varchar', length: 255 })
  procedure: string;

  @Column({ type: 'text' })
  diagnosis: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'medical_necessity', type: 'text', nullable: true })
  medicalNecessity: string;

  // Cost Breakdown
  @Column({ name: 'estimated_cost', type: 'decimal', precision: 10, scale: 2 })
  estimatedCost: number;

  @Column({ type: 'varchar', length: 10, default: 'USD' })
  currency: string;

  @Column({ name: 'cost_breakdown', type: 'json', nullable: true })
  costBreakdown: Array<{
    item: string;
    description?: string;
    amount: number;
  }>;

  // Timeline
  @Column({ name: 'estimated_duration', type: 'int', nullable: true })
  estimatedDuration: number; // in days

  @Column({ name: 'proposed_start_date', type: 'date', nullable: true })
  proposedStartDate: Date;

  @Column({ name: 'proposed_end_date', type: 'date', nullable: true })
  proposedEndDate: Date;

  @Column({ name: 'hospital_stay_days', type: 'int', nullable: true })
  hospitalStayDays: number;

  @Column({ name: 'recovery_period_days', type: 'int', nullable: true })
  recoveryPeriodDays: number;

  // Requirements & Inclusions
  @Column({ name: 'pretreatment_requirements', type: 'json', nullable: true })
  pretreatmentRequirements: Array<{
    requirement: string;
    description?: string;
    isMandatory: boolean;
  }>;

  @Column({ type: 'json', nullable: true })
  inclusions: string[];

  @Column({ type: 'json', nullable: true })
  exclusions: string[];

  // Documents
  @Column({ name: 'attached_documents', type: 'json', nullable: true })
  attachedDocuments: Array<{
    name: string;
    url: string;
    type: string;
  }>;

  @Column({ name: 'medical_reports', type: 'json', nullable: true })
  medicalReports: Array<{
    name: string;
    url: string;
    date: string;
  }>;

  // Status
  @Column({ type: 'enum', enum: ProposalStatus, default: ProposalStatus.DRAFT })
  status: ProposalStatus;

  // Approval Workflow
  @Column({ name: 'submitted_by_id', type: 'uuid', nullable: true })
  submittedById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'submitted_by_id' })
  submittedBy: User;

  @Column({ name: 'submitted_at', type: 'timestamp', nullable: true })
  submittedAt: Date;

  @Column({ name: 'reviewed_by_id', type: 'uuid', nullable: true })
  reviewedById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'reviewed_by_id' })
  reviewedBy: User;

  @Column({ name: 'reviewed_at', type: 'timestamp', nullable: true })
  reviewedAt: Date;

  @Column({ name: 'approved_by_id', type: 'uuid', nullable: true })
  approvedById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'approved_by_id' })
  approvedBy: User;

  @Column({ name: 'approved_at', type: 'timestamp', nullable: true })
  approvedAt: Date;

  @Column({ name: 'rejection_reason', type: 'text', nullable: true })
  rejectionReason: string;

  // Patient Response
  @Column({ name: 'patient_viewed_at', type: 'timestamp', nullable: true })
  patientViewedAt: Date;

  @Column({ name: 'patient_response_at', type: 'timestamp', nullable: true })
  patientResponseAt: Date;

  @Column({ name: 'patient_feedback', type: 'text', nullable: true })
  patientFeedback: string;

  // Negotiation
  @Column({ name: 'is_negotiable', type: 'boolean', default: false })
  isNegotiable: boolean;

  @Column({ name: 'negotiation_count', type: 'int', default: 0 })
  negotiationCount: number;

  @Column({ name: 'negotiation_history', type: 'json', nullable: true })
  negotiationHistory: Array<{
    date: string;
    proposedBy: string;
    amount: number;
    notes?: string;
  }>;

  // Validity
  @Column({ name: 'valid_until', type: 'date', nullable: true })
  validUntil: Date;

  @Column({ name: 'expires_at', type: 'timestamp', nullable: true })
  expiresAt: Date;

  // Terms & Conditions
  @Column({ name: 'terms_and_conditions', type: 'text', nullable: true })
  termsAndConditions: string;

  @Column({ name: 'cancellation_policy', type: 'text', nullable: true })
  cancellationPolicy: string;

  @Column({ name: 'refund_policy', type: 'text', nullable: true })
  refundPolicy: string;

  // Notes
  @Column({ name: 'internal_notes', type: 'text', nullable: true })
  internalNotes: string;

  @Column({ name: 'patient_notes', type: 'text', nullable: true })
  patientNotes: string;
}
