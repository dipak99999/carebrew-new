import { Entity, Column, ManyToOne, JoinColumn, Index, Generated } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
  PREFER_NOT_TO_SAY = 'prefer_not_to_say',
}

export enum BloodGroup {
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-',
}

export enum PatientStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  DISCHARGED = 'discharged',
  DECEASED = 'deceased',
  TRANSFERRED = 'transferred',
}

export enum PatientPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum PatientJourneyStage {
  INQUIRY = 'inquiry',
  CONSULTATION_SCHEDULED = 'consultation_scheduled',
  CONSULTATION_COMPLETED = 'consultation_completed',
  DIAGNOSIS = 'diagnosis',
  TREATMENT_PROPOSAL_SENT = 'treatment_proposal_sent',
  TREATMENT_PROPOSAL_APPROVED = 'treatment_proposal_approved',
  PRE_TREATMENT_PREPARATION = 'pre_treatment_preparation',
  TREATMENT_IN_PROGRESS = 'treatment_in_progress',
  TREATMENT_COMPLETED = 'treatment_completed',
  RECOVERY = 'recovery',
  FOLLOW_UP = 'follow_up',
  DISCHARGED = 'discharged',
}

@Entity('patients')
@Index(['patientNumber'], { unique: true })
@Index(['email'], { unique: true })
@Index(['phone'])
@Index(['currentStage'])
@Index(['status'])
@Index(['assignedDoctorId'])
export class Patient extends BaseEntity {
  // Patient Identification
  @Column({ name: 'patient_number', type: 'varchar', length: 50, unique: true })
  patientNumber: string;

  @Column({ name: 'first_name', type: 'varchar', length: 100 })
  firstName: string;

  @Column({ name: 'last_name', type: 'varchar', length: 100 })
  lastName: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 20 })
  phone: string;

  @Column({ name: 'alternate_phone', type: 'varchar', length: 20, nullable: true })
  alternatePhone: string;

  // Demographics
  @Column({ name: 'date_of_birth', type: 'date' })
  dateOfBirth: Date;

  @Column({ type: 'int', nullable: true })
  age: number; // Computed from dateOfBirth

  @Column({ type: 'enum', enum: Gender })
  gender: Gender;

  @Column({ name: 'blood_group', type: 'enum', enum: BloodGroup, nullable: true })
  bloodGroup: BloodGroup;

  @Column({ type: 'varchar', length: 100, nullable: true })
  nationality: string;

  @Column({ name: 'passport_number', type: 'varchar', length: 50, nullable: true })
  passportNumber: string;

  @Column({ name: 'national_id', type: 'varchar', length: 50, nullable: true })
  nationalId: string;

  // Address
  @Column({ type: 'json', nullable: true })
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
  };

  // Emergency Contact
  @Column({ name: 'emergency_contact_name', type: 'varchar', length: 200, nullable: true })
  emergencyContactName: string;

  @Column({ name: 'emergency_contact_phone', type: 'varchar', length: 20, nullable: true })
  emergencyContactPhone: string;

  @Column({ name: 'emergency_contact_relation', type: 'varchar', length: 50, nullable: true })
  emergencyContactRelation: string;

  // Medical Profile
  @Column({ type: 'json', nullable: true })
  allergies: Array<{
    allergen: string;
    reaction: string;
    severity: string;
  }>;

  @Column({ name: 'chronic_conditions', type: 'json', nullable: true })
  chronicConditions: string[];

  @Column({ name: 'current_medications', type: 'json', nullable: true })
  currentMedications: Array<{
    name: string;
    dosage: string;
    frequency: string;
  }>;

  @Column({ name: 'past_surgeries', type: 'json', nullable: true })
  pastSurgeries: Array<{
    procedure: string;
    date: string;
    hospital?: string;
  }>;

  @Column({ name: 'family_history', type: 'text', nullable: true })
  familyHistory: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  height: number; // in cm

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  weight: number; // in kg

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  bmi: number; // Computed from height and weight

  // Patient Journey
  @Column({ name: 'current_stage', type: 'enum', enum: PatientJourneyStage })
  currentStage: PatientJourneyStage;

  @Column({ name: 'assigned_doctor_id', type: 'uuid', nullable: true })
  assignedDoctorId: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assigned_doctor_id' })
  assignedDoctor: User;

  @Column({ name: 'assigned_nurse_id', type: 'uuid', nullable: true })
  assignedNurseId: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assigned_nurse_id' })
  assignedNurse: User;

  // Source & Channel
  @Column({ type: 'varchar', length: 100, nullable: true })
  source: string; // referral, walk-in, online, emergency

  @Column({ type: 'varchar', length: 100, nullable: true })
  channel: string; // website, mobile app, phone, in-person

  // Status
  @Column({ type: 'enum', enum: PatientStatus, default: PatientStatus.ACTIVE })
  status: PatientStatus;

  @Column({ name: 'is_vip', type: 'boolean', default: false })
  isVip: boolean;

  @Column({ type: 'enum', enum: PatientPriority, default: PatientPriority.MEDIUM })
  priority: PatientPriority;

  // Communication Preferences
  @Column({ name: 'preferred_language', type: 'varchar', length: 10, default: 'en' })
  preferredLanguage: string;

  @Column({ name: 'email_notifications', type: 'boolean', default: true })
  emailNotifications: boolean;

  @Column({ name: 'sms_notifications', type: 'boolean', default: true })
  smsNotifications: boolean;

  // Notes
  @Column({ name: 'internal_notes', type: 'text', nullable: true })
  internalNotes: string;

  @Column({ name: 'patient_notes', type: 'text', nullable: true })
  patientNotes: string;

  // Timestamps
  @Column({ name: 'first_contact_date', type: 'timestamp', nullable: true })
  firstContactDate: Date;

  @Column({ name: 'last_contact_date', type: 'timestamp', nullable: true })
  lastContactDate: Date;

  // Virtual property for full name
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}
