import { Entity, Column, ManyToOne, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Doctor } from '../../doctors/entities/doctor-profile.entity';
import { PatientCase } from '../../cases/entities/patient-case.entity';

export enum NoteType {
  ASSESSMENT = 'assessment',
  CONSULTATION = 'consultation',
  FOLLOW_UP = 'follow_up',
  OBSERVATION = 'observation',
  PROGRESS = 'progress',
  DIAGNOSIS = 'diagnosis',
  TREATMENT_REVIEW = 'treatment_review',
  DISCHARGE = 'discharge',
  EMERGENCY = 'emergency',
  OTHER = 'other',
}

export enum NoteStatus {
  DRAFT = 'draft',
  COMPLETED = 'completed',
  REVIEWED = 'reviewed',
  ARCHIVED = 'archived',
}

export interface VitalSigns {
  temperature?: number;
  temperatureUnit?: 'C' | 'F';
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  heartRate?: number;
  respiratoryRate?: number;
  oxygenSaturation?: number;
  weight?: number;
  weightUnit?: 'kg' | 'lbs';
  height?: number;
  heightUnit?: 'cm' | 'inches';
  bmi?: number;
  recordedAt?: Date;
}

export interface PhysicalExamination {
  general?: string;
  heent?: string; // Head, Eyes, Ears, Nose, Throat
  cardiovascular?: string;
  respiratory?: string;
  abdomen?: string;
  neurological?: string;
  musculoskeletal?: string;
  skin?: string;
  other?: string;
}

@Entity('clinical_notes')
@Index(['patientCaseId', 'createdAt'])
@Index(['doctorId', 'createdAt'])
@Index(['noteType'])
@Index(['status'])
export class ClinicalNote extends BaseEntity {
  // Note Identification
  @Column({ length: 255 })
  title: string;

  @Column({
    type: 'enum',
    enum: NoteType,
    default: NoteType.OBSERVATION,
  })
  noteType: NoteType;

  @Column({
    type: 'enum',
    enum: NoteStatus,
    default: NoteStatus.DRAFT,
  })
  status: NoteStatus;

  // Case and Doctor Association
  @ManyToOne(() => PatientCase, (patientCase) => patientCase.clinicalNotes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'patientCaseId' })
  patientCase: PatientCase;

  @Column()
  patientCaseId: string;

  @ManyToOne(() => Doctor, (doctor) => doctor.clinicalNotes, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  @Column({ nullable: true })
  doctorId: string;

  // Clinical Content (SOAP Format)
  @Column({ type: 'text', nullable: true })
  subjective: string; // Patient's complaint and symptoms

  @Column({ type: 'text', nullable: true })
  objective: string; // Observable findings

  @Column({ type: 'text', nullable: true })
  assessment: string; // Diagnosis or clinical impression

  @Column({ type: 'text', nullable: true })
  plan: string; // Treatment plan

  // Detailed Clinical Information
  @Column({ type: 'text', nullable: true })
  chiefComplaint: string;

  @Column({ type: 'text', nullable: true })
  historyOfPresentIllness: string;

  @Column({ type: 'json', nullable: true })
  vitalSigns: VitalSigns;

  @Column({ type: 'json', nullable: true })
  physicalExamination: PhysicalExamination;

  @Column({ type: 'json', nullable: true })
  symptoms: string[];

  @Column({ type: 'json', nullable: true })
  allergies: string[];

  @Column({ type: 'json', nullable: true })
  currentMedications: string[];

  // Diagnosis
  @Column({ type: 'text', nullable: true })
  diagnosis: string;

  @Column({ type: 'json', nullable: true })
  diagnosisCodes: string[]; // ICD codes

  @Column({ type: 'text', nullable: true })
  differentialDiagnosis: string;

  @Column({ type: 'json', nullable: true })
  provisionalDiagnosis: string[];

  // Treatment and Recommendations
  @Column({ type: 'text', nullable: true })
  treatmentRecommendations: string;

  @Column({ type: 'json', nullable: true })
  prescribedMedications: any[];

  @Column({ type: 'json', nullable: true })
  orderedTests: string[];

  @Column({ type: 'json', nullable: true })
  procedures: string[];

  @Column({ type: 'text', nullable: true })
  specialInstructions: string;

  // Follow-up
  @Column({ type: 'text', nullable: true })
  followUpInstructions: string;

  @Column({ type: 'date', nullable: true })
  nextAppointmentDate: Date;

  @Column({ default: false })
  requiresFollowUp: boolean;

  @Column({ type: 'int', nullable: true })
  followUpDays: number;

  // Progress and Outcomes
  @Column({ type: 'text', nullable: true })
  progressNotes: string;

  @Column({ type: 'text', nullable: true })
  clinicalFindings: string;

  @Column({ type: 'text', nullable: true })
  treatmentResponse: string;

  @Column({ type: 'text', nullable: true })
  complications: string;

  @Column({ type: 'text', nullable: true })
  outcomes: string;

  // Review and Findings
  @Column({ type: 'text', nullable: true })
  reviewOfSystems: string;

  @Column({ type: 'json', nullable: true })
  labResults: any[];

  @Column({ type: 'json', nullable: true })
  imagingResults: any[];

  @Column({ type: 'text', nullable: true })
  consultationNotes: string;

  // Visibility and Sharing
  @Column({ default: false })
  isVisibleToPatient: boolean;

  @Column({ type: 'timestamp', nullable: true })
  sharedWithPatientAt: Date;

  @Column({ default: false })
  isConfidential: boolean;

  @Column({ type: 'json', nullable: true })
  sharedWith: string[]; // IDs of other doctors/healthcare providers

  // Time and Duration
  @Column({ type: 'timestamp', nullable: true })
  consultationDate: Date;

  @Column({ type: 'int', nullable: true })
  consultationDuration: number; // in minutes

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  reviewedAt: Date;

  @Column({ length: 255, nullable: true })
  reviewedBy: string;

  // Attachments and References
  @Column({ type: 'json', nullable: true })
  attachments: any[];

  @Column({ type: 'json', nullable: true })
  references: string[];

  @Column({ type: 'json', nullable: true })
  relatedNotes: string[];

  // Quality and Compliance
  @Column({ default: false })
  isAmended: boolean;

  @Column({ type: 'text', nullable: true })
  amendmentReason: string;

  @Column({ type: 'timestamp', nullable: true })
  amendedAt: Date;

  @Column({ type: 'text', nullable: true })
  originalNoteId: string;

  @Column({ type: 'int', default: 1 })
  version: number;

  // Coding and Billing
  @Column({ type: 'json', nullable: true })
  procedureCodes: string[]; // CPT codes

  @Column({ type: 'text', nullable: true })
  billingNotes: string;

  @Column({ default: false })
  isBillable: boolean;

  // Additional Information
  @Column({ type: 'json', nullable: true })
  tags: string[];

  @Column({ type: 'json', nullable: true })
  metadata: any;

  @Column({ type: 'text', nullable: true })
  additionalNotes: string;

  @Column({ type: 'text', nullable: true })
  internalNotes: string;

  // Archival
  @Column({ type: 'timestamp', nullable: true })
  archivedAt: Date;

  @Column({ length: 255, nullable: true })
  archivedBy: string;

  @Column({ type: 'text', nullable: true })
  archivalReason: string;

  // Computed fields
  get daysOld(): number {
    const today = new Date();
    const created = new Date(this.createdAt);
    const diffTime = Math.abs(today.getTime() - created.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get isRecent(): boolean {
    return this.daysOld <= 7;
  }

  get canBeEdited(): boolean {
    return this.status === NoteStatus.DRAFT;
  }
}
