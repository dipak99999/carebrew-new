import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { Doctor } from '../../doctors/entities/doctor.entity';
import { TreatmentProposal } from './treatment-proposal.entity';
import { Hospital } from '../../settings/entities/hospital.entity';
import { User } from '../../users/entities/user.entity';

export enum TreatmentStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  ON_HOLD = 'on_hold',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  TRANSFERRED = 'transferred',
}

export enum TreatmentOutcome {
  SUCCESSFUL = 'successful',
  PARTIALLY_SUCCESSFUL = 'partially_successful',
  UNSUCCESSFUL = 'unsuccessful',
  COMPLICATIONS = 'complications',
  ONGOING = 'ongoing',
}

@Entity('treatments')
@Index(['treatmentNumber'], { unique: true })
@Index(['patientId'])
@Index(['doctorId'])
@Index(['status'])
@Index(['admissionDate'])
export class Treatment extends BaseEntity {
  // Treatment Identification
  @Column({ name: 'treatment_number', type: 'varchar', length: 50, unique: true })
  treatmentNumber: string;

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

  @Column({ name: 'proposal_id', type: 'uuid', nullable: true })
  proposalId: string;

  @ManyToOne(() => TreatmentProposal, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'proposal_id' })
  proposal: TreatmentProposal;

  @Column({ name: 'hospital_id', type: 'uuid' })
  hospitalId: string;

  @ManyToOne(() => Hospital, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'hospital_id' })
  hospital: Hospital;

  // Treatment Information
  @Column({ name: 'treatment_type', type: 'varchar', length: 255 })
  treatmentType: string;

  @Column({ type: 'text' })
  diagnosis: string;

  @Column({ name: 'treatment_plan', type: 'text' })
  treatmentPlan: string;

  // Dates
  @Column({ name: 'admission_date', type: 'timestamp' })
  admissionDate: Date;

  @Column({ name: 'treatment_start_date', type: 'date', nullable: true })
  treatmentStartDate: Date;

  @Column({ name: 'treatment_end_date', type: 'date', nullable: true })
  treatmentEndDate: Date;

  @Column({ name: 'expected_discharge_date', type: 'date', nullable: true })
  expectedDischargeDate: Date;

  @Column({ name: 'actual_discharge_date', type: 'date', nullable: true })
  actualDischargeDate: Date;

  // Room Assignment
  @Column({ name: 'room_number', type: 'varchar', length: 50, nullable: true })
  roomNumber: string;

  @Column({ name: 'bed_number', type: 'varchar', length: 50, nullable: true })
  bedNumber: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  ward: string;

  // Status
  @Column({ type: 'enum', enum: TreatmentStatus, default: TreatmentStatus.SCHEDULED })
  status: TreatmentStatus;

  // Clinical Team
  @Column({ name: 'primary_doctor_id', type: 'uuid' })
  primaryDoctorId: string;

  @ManyToOne(() => Doctor, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'primary_doctor_id' })
  primaryDoctor: Doctor;

  @Column({ name: 'consulting_doctors', type: 'json', nullable: true })
  consultingDoctors: Array<{
    doctorId: string;
    name: string;
    specialization: string;
  }>;

  @Column({ name: 'assigned_nurses', type: 'json', nullable: true })
  assignedNurses: Array<{
    nurseId: string;
    name: string;
    shift: string;
  }>;

  // Clinical Records
  @Column({ name: 'daily_progress_notes', type: 'json', nullable: true })
  dailyProgressNotes: Array<{
    date: string;
    note: string;
    recordedBy: string;
  }>;

  @Column({ name: 'medications_administered', type: 'json', nullable: true })
  medicationsAdministered: Array<{
    date: string;
    medication: string;
    dosage: string;
    frequency: string;
    administeredBy: string;
  }>;

  @Column({ name: 'procedures_performed', type: 'json', nullable: true })
  proceduresPerformed: Array<{
    date: string;
    procedure: string;
    performedBy: string;
    notes?: string;
  }>;

  @Column({ name: 'lab_results', type: 'json', nullable: true })
  labResults: Array<{
    date: string;
    testName: string;
    result: string;
    normalRange?: string;
    status: string;
  }>;

  @Column({ name: 'vital_signs_records', type: 'json', nullable: true })
  vitalSignsRecords: Array<{
    timestamp: string;
    bloodPressure?: string;
    heartRate?: number;
    temperature?: number;
    respiratoryRate?: number;
    oxygenSaturation?: number;
    recordedBy: string;
  }>;

  // Treatment Outcomes
  @Column({ name: 'treatment_outcome', type: 'enum', enum: TreatmentOutcome, nullable: true })
  treatmentOutcome: TreatmentOutcome;

  @Column({ type: 'json', nullable: true })
  complications: Array<{
    complication: string;
    severity: string;
    managedBy: string;
    notes?: string;
  }>;

  @Column({ name: 'follow_up_required', type: 'boolean', default: false })
  followUpRequired: boolean;

  @Column({ name: 'follow_up_instructions', type: 'text', nullable: true })
  followUpInstructions: string | null;

  // Discharge Information
  @Column({ name: 'discharge_summary', type: 'text', nullable: true })
  dischargeSummary: string;

  @Column({ name: 'discharge_medications', type: 'json', nullable: true })
  dischargeMedications: Array<{
    medication: string;
    dosage: string;
    frequency: string;
    duration: string;
  }>;

  @Column({ name: 'discharge_instructions', type: 'text', nullable: true })
  dischargeInstructions: string;

  @Column({ name: 'discharged_by_id', type: 'uuid', nullable: true })
  dischargedById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'discharged_by_id' })
  dischargedBy: User;

  // Notes
  @Column({ name: 'clinical_notes', type: 'text', nullable: true })
  clinicalNotes: string;

  @Column({ name: 'internal_notes', type: 'text', nullable: true })
  internalNotes: string;
}
