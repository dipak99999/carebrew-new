import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { Treatment } from '../../treatments/entities/treatment.entity';
import { Doctor } from '../../doctors/entities/doctor.entity';
import { User } from '../../users/entities/user.entity';

export enum RecordType {
  DIAGNOSIS = 'diagnosis',
  PROCEDURE = 'procedure',
  MEDICATION = 'medication',
  ALLERGY = 'allergy',
  VACCINATION = 'vaccination',
  LAB_RESULT = 'lab_result',
  IMAGING = 'imaging',
  VITAL_SIGNS = 'vital_signs',
  FAMILY_HISTORY = 'family_history',
  SOCIAL_HISTORY = 'social_history',
  OTHER = 'other',
}

export enum Severity {
  MILD = 'mild',
  MODERATE = 'moderate',
  SEVERE = 'severe',
  CRITICAL = 'critical',
}

export enum RecordStatus {
  ACTIVE = 'active',
  RESOLVED = 'resolved',
  CHRONIC = 'chronic',
  HISTORICAL = 'historical',
}

@Entity('medical_histories')
@Index(['patientId'])
@Index(['recordType'])
@Index(['recordedDate'])
@Index(['status'])
export class MedicalHistory extends BaseEntity {
  // Patient Relationship
  @Column({ name: 'patient_id', type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Patient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  // Record Type & Details
  @Column({ name: 'record_type', type: 'enum', enum: RecordType })
  recordType: RecordType;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  // Clinical Coding
  @Column({ name: 'diagnosis_code', type: 'varchar', length: 50, nullable: true })
  diagnosisCode: string; // ICD-10 code

  @Column({ name: 'procedure_code', type: 'varchar', length: 50, nullable: true })
  procedureCode: string; // CPT code

  @Column({ type: 'enum', enum: Severity, nullable: true })
  severity: Severity;

  // Associations
  @Column({ name: 'treatment_id', type: 'uuid', nullable: true })
  treatmentId: string;

  @ManyToOne(() => Treatment, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'treatment_id' })
  treatment: Treatment;

  @Column({ name: 'doctor_id', type: 'uuid', nullable: true })
  doctorId: string;

  @ManyToOne(() => Doctor, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'doctor_id' })
  doctor: Doctor;

  // Dates
  @Column({ name: 'recorded_date', type: 'date' })
  recordedDate: Date;

  @Column({ name: 'onset_date', type: 'date', nullable: true })
  onsetDate: Date;

  @Column({ name: 'resolution_date', type: 'date', nullable: true })
  resolutionDate: Date;

  // Status
  @Column({ type: 'enum', enum: RecordStatus, default: RecordStatus.ACTIVE })
  status: RecordStatus;

  @Column({ name: 'is_chronic', type: 'boolean', default: false })
  isChronic: boolean;

  // Clinical Notes
  @Column({ name: 'clinical_notes', type: 'text', nullable: true })
  clinicalNotes: string;

  // Documents
  @Column({ type: 'json', nullable: true })
  documents: Array<{
    name: string;
    url: string;
    type: string;
    uploadedAt: string;
  }>;

  // Audit
  @Column({ name: 'recorded_by_id', type: 'uuid', nullable: true })
  recordedById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'recorded_by_id' })
  recordedBy: User;
}
