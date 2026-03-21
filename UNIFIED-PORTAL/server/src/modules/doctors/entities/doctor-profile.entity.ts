import { Entity, Column, ManyToOne, OneToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { PatientCase } from '../../cases/entities/patient-case.entity';
import { TreatmentPlan } from '../../treatment-plans/entities/treatment-plan.entity';
import { ClinicalNote } from '../../clinical-notes/entities/clinical-note.entity';
import { Credential } from '../../credentials/entities/credential.entity';
import { DoctorAvailability } from '../../availability/entities/doctor-availability.entity';
import { Appointment } from '../../appointments/entities/appointment.entity';
import { Conversation } from '../../messages/entities/conversation.entity';

export enum DoctorStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ON_LEAVE = 'on_leave',
  SUSPENDED = 'suspended',
  RETIRED = 'retired',
  PENDING_VERIFICATION = 'pending_verification',
}

export enum VerificationStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
}

export enum ConsultationType {
  VIDEO = 'video',
  CHAT = 'chat',
  IN_PERSON = 'in_person',
  ALL = 'all',
}

@Entity('doctors')
@Index(['hospitalId'])
@Index(['verificationStatus'])
@Index(['status'])
export class Doctor extends BaseEntity {
  // ===== Hospital Admin fields (snake_case — matches DB) =====

  @Column({ name: 'user_id', type: 'uuid', unique: true, nullable: true })
  userId: string;

  @OneToOne(() => User, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'varchar', length: 255, nullable: true })
  specialization: string;

  @Column({ name: 'sub_specialization', type: 'varchar', length: 255, nullable: true })
  subSpecialization: string;

  @Column({ name: 'license_number', type: 'varchar', length: 100, nullable: true })
  licenseNumber: string;

  @Column({ name: 'license_expiry_date', type: 'date', nullable: true })
  licenseExpiryDate: Date;

  @Column({ name: 'license_issuing_authority', type: 'varchar', length: 255, nullable: true })
  licenseIssuingAuthority: string;

  @Column({ name: 'medical_degree', type: 'varchar', length: 100, nullable: true })
  medicalDegree: string;

  @Column({ name: 'additional_certifications', type: 'json', nullable: true })
  additionalCertifications: any[];

  @Column({ name: 'board_certifications', type: 'json', nullable: true })
  boardCertifications: any[];

  @Column({ name: 'years_of_experience', type: 'int', nullable: true })
  yearsOfExperience: number;

  @Column({ name: 'total_surgeries_performed', type: 'int', default: 0 })
  totalSurgeriesPerformed: number;

  @Column({ name: 'success_rate', type: 'decimal', precision: 5, scale: 2, nullable: true })
  successRate: number;

  @Column({ name: 'hospital_id', type: 'uuid', nullable: true })
  hospitalId: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  department: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  designation: string;

  @Column({ name: 'consultation_fee', type: 'decimal', precision: 10, scale: 2, nullable: true })
  consultationFee: number;

  @Column({ type: 'varchar', length: 10, default: 'USD' })
  currency: string;

  @Column({ name: 'consultation_duration', type: 'int', default: 30 })
  consultationDuration: number;

  @Column({ name: 'available_days', type: 'json', nullable: true })
  availableDays: string[];

  @Column({ name: 'available_time_slots', type: 'json', nullable: true })
  availableTimeSlots: any;

  @Column({ name: 'max_patients_per_day', type: 'int', default: 20 })
  maxPatientsPerDay: number;

  @Column({ name: 'verification_status', type: 'varchar', length: 50, default: 'pending' })
  verificationStatus: string;

  @Column({ name: 'verified_by_id', type: 'uuid', nullable: true })
  verifiedById: string;

  @Column({ name: 'verified_at', type: 'timestamp', nullable: true })
  verifiedAt: Date;

  @Column({ name: 'verification_notes', type: 'text', nullable: true })
  verificationNotes: string;

  @Column({ name: 'patient_satisfaction_score', type: 'decimal', precision: 3, scale: 2, nullable: true })
  patientSatisfactionScore: number;

  @Column({ name: 'total_patients_treated', type: 'int', default: 0 })
  totalPatientsTreated: number;

  @Column({ name: 'average_treatment_duration', type: 'int', nullable: true })
  averageTreatmentDuration: number;

  @Column({ type: 'text', nullable: true })
  bio: string;

  @Column({ name: 'languages_spoken', type: 'json', nullable: true })
  languagesSpoken: string[];

  @Column({ type: 'json', nullable: true })
  awards: any[];

  @Column({ type: 'json', nullable: true })
  publications: any[];

  @Column({ name: 'profile_image', type: 'text', nullable: true })
  profileImage: string;

  @Column({ type: 'varchar', length: 20, default: 'active' })
  status: string;

  @Column({ name: 'is_accepting_patients', type: 'boolean', default: true })
  isAcceptingPatients: boolean;

  // ===== Relations to Doctor Portal modules =====

  @OneToMany(() => PatientCase, (c) => c.doctor, { nullable: true })
  patientCases: PatientCase[];

  @OneToMany(() => TreatmentPlan, (tp) => tp.doctor, { nullable: true })
  treatmentPlans: TreatmentPlan[];

  @OneToMany(() => ClinicalNote, (cn) => cn.doctor, { nullable: true })
  clinicalNotes: ClinicalNote[];

  @OneToMany(() => Credential, (cr) => cr.doctor, { nullable: true })
  credentials: Credential[];

  @OneToMany(() => DoctorAvailability, (da) => da.doctor, { nullable: true })
  availabilitySlots: DoctorAvailability[];

  // Alias for backward compat
  get availability(): DoctorAvailability[] { return this.availabilitySlots; }

  @OneToMany(() => Appointment, (a) => a.doctor, { nullable: true })
  appointments: Appointment[];

  @OneToMany(() => PatientCase, (c) => c.doctor, { nullable: true })
  cases: PatientCase[];

  @OneToMany(() => Conversation, (c) => c.doctor, { nullable: true })
  conversations: Conversation[];

  // Virtual getters for backward compatibility with Doctor Portal code
  // Doctor Portal had firstName/lastName directly on Doctor, now they're on User
  get firstName(): string { return this.user?.firstName || ''; }
  get lastName(): string { return this.user?.lastName || ''; }
  get email(): string { return this.user?.email || ''; }
  get avatar(): string { return this.profileImage || ''; }
}
