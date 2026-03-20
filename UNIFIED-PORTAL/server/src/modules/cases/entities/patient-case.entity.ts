import { Entity, Column, ManyToOne, OneToMany, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Doctor } from '../../doctors/entities/doctor-profile.entity';
import { PatientRecord } from '../../records/entities/patient-record.entity';
import { TreatmentPlan } from '../../treatment-plans/entities/treatment-plan.entity';
import { ClinicalNote } from '../../clinical-notes/entities/clinical-note.entity';
import { TimelineEvent } from '../../timeline/entities/timeline-event.entity';

export enum CaseStatus {
  NEW = 'new',
  UNDER_REVIEW = 'under_review',
  PROPOSAL_SENT = 'proposal_sent',
  APPROVED = 'approved',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  ON_HOLD = 'on_hold',
}

export enum CaseUrgency {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum CaseType {
  CONSULTATION = 'consultation',
  TREATMENT = 'treatment',
  SURGERY = 'surgery',
  FOLLOW_UP = 'follow_up',
  EMERGENCY = 'emergency',
  SECOND_OPINION = 'second_opinion',
}

export interface PatientInfo {
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientAge: number;
  patientGender: string;
  patientCountry: string;
}

export interface ConsentInfo {
  consentGiven: boolean;
  consentDate?: Date;
  consentType: string;
  consentDocumentUrl?: string;
}

@Entity('patient_cases')
@Index(['doctorId', 'status'])
@Index(['status'])
@Index(['urgency'])
@Index(['createdAt'])
@Index(['doctorId', 'createdAt'])
export class PatientCase extends BaseEntity {
  // Case Identification
  @Column({ unique: true, length: 50 })
  caseNumber: string;

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  // Case Classification
  @Column({
    type: 'enum',
    enum: CaseType,
    default: CaseType.CONSULTATION,
  })
  caseType: CaseType;

  @Column({
    type: 'enum',
    enum: CaseStatus,
    default: CaseStatus.NEW,
  })
  status: CaseStatus;

  @Column({
    type: 'enum',
    enum: CaseUrgency,
    default: CaseUrgency.MEDIUM,
  })
  urgency: CaseUrgency;

  // Patient Information (Denormalized for quick access)
  @Column({ type: 'json' })
  patientInfo: PatientInfo;

  @Column({ length: 255 })
  patientName: string; // Duplicated for easy search/display

  @Column({ length: 255, nullable: true })
  patientEmail: string;

  @Column({ length: 20, nullable: true })
  patientPhone: string;

  // Medical Information
  @Column({ length: 255, nullable: true })
  chiefComplaint: string;

  @Column({ type: 'text', nullable: true })
  symptomsDescription: string;

  @Column({ type: 'json', nullable: true })
  symptoms: string[];

  @Column({ type: 'json', nullable: true })
  vitalSigns: any;

  @Column({ type: 'json', nullable: true })
  allergies: string[];

  @Column({ type: 'json', nullable: true })
  currentMedications: string[];

  @Column({ type: 'json', nullable: true })
  medicalHistory: string[];

  @Column({ type: 'text', nullable: true })
  additionalNotes: string;

  // Doctor Assignment
  @ManyToOne(() => Doctor, (doctor) => doctor.cases, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  @Column({ nullable: true })
  doctorId: string;

  @Column({ type: 'timestamp', nullable: true })
  assignedAt: Date;

  @Column({ length: 255, nullable: true })
  assignedBy: string;

  // Case Progress
  @Column({ type: 'timestamp', nullable: true })
  firstReviewedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  proposalSentAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  approvedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  startedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  cancelledAt: Date;

  @Column({ type: 'text', nullable: true })
  cancellationReason: string;

  // Consent Management
  @Column({ type: 'json', nullable: true })
  consentInfo: ConsentInfo;

  @Column({ default: false })
  consentReceived: boolean;

  @Column({ type: 'timestamp', nullable: true })
  consentReceivedAt: Date;

  @Column({ type: 'json', nullable: true })
  sharingPermissions: any;

  // Treatment Information
  @Column({ type: 'text', nullable: true })
  diagnosisNotes: string;

  @Column({ type: 'json', nullable: true })
  diagnosisCodes: string[]; // ICD codes

  @Column({ type: 'text', nullable: true })
  treatmentRecommendations: string;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  estimatedCost: number;

  @Column({ length: 10, default: 'USD' })
  currency: string;

  // Communication
  @Column({ type: 'int', default: 0 })
  messagesCount: number;

  @Column({ type: 'int', default: 0 })
  recordsCount: number;

  @Column({ type: 'int', default: 0 })
  appointmentsCount: number;

  @Column({ type: 'timestamp', nullable: true })
  lastMessageAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastActivityAt: Date;

  // Scheduling
  @Column({ type: 'timestamp', nullable: true })
  preferredConsultationDate: Date;

  @Column({ length: 50, nullable: true })
  preferredConsultationTime: string;

  @Column({ length: 50, nullable: true })
  consultationMethod: string; // video, chat, in-person

  // Flags and Metadata
  @Column({ default: false })
  isUrgent: boolean;

  @Column({ default: false })
  requiresFollowUp: boolean;

  @Column({ type: 'timestamp', nullable: true })
  followUpDate: Date;

  @Column({ default: false })
  isPaid: boolean;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  paidAmount: number;

  @Column({ type: 'timestamp', nullable: true })
  paidAt: Date;

  @Column({ type: 'json', nullable: true })
  tags: string[];

  @Column({ type: 'json', nullable: true })
  metadata: any;

  // Quality Metrics
  @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
  patientSatisfactionRating: number;

  @Column({ type: 'text', nullable: true })
  patientFeedback: string;

  @Column({ type: 'timestamp', nullable: true })
  feedbackReceivedAt: Date;

  // Internal Notes
  @Column({ type: 'text', nullable: true })
  internalNotes: string;

  @Column({ type: 'json', nullable: true })
  reviewNotes: any[];

  // Relations
  @OneToMany(() => PatientRecord, (record) => record.patientCase)
  records: PatientRecord[];

  @OneToMany(() => TreatmentPlan, (plan) => plan.patientCase)
  treatmentPlans: TreatmentPlan[];

  @OneToMany(() => ClinicalNote, (note) => note.patientCase)
  clinicalNotes: ClinicalNote[];

  @OneToMany(() => TimelineEvent, (event) => event.patientCase)
  timelineEvents: TimelineEvent[];

  // Computed fields
  get daysOpen(): number {
    const today = new Date();
    const created = new Date(this.createdAt);
    const diffTime = Math.abs(today.getTime() - created.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get isOverdue(): boolean {
    if (!this.followUpDate) return false;
    return new Date() > new Date(this.followUpDate);
  }

  get statusDisplay(): string {
    return this.status.replace('_', ' ').toUpperCase();
  }
}
