import { Entity, Column, ManyToOne, JoinColumn, Index, OneToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Hospital } from '../../settings/entities/hospital.entity';

export enum VerificationStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
}

export enum DoctorStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ON_LEAVE = 'on_leave',
  SUSPENDED = 'suspended',
  RETIRED = 'retired',
}

@Entity('doctors')
@Index(['userId'], { unique: true })
@Index(['licenseNumber'], { unique: true })
@Index(['hospitalId'])
@Index(['verificationStatus'])
@Index(['status'])
export class Doctor extends BaseEntity {
  // User Relationship
  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  // Professional Information
  @Column({ type: 'varchar', length: 255 })
  specialization: string;

  @Column({ name: 'sub_specialization', type: 'varchar', length: 255, nullable: true })
  subSpecialization: string;

  @Column({ name: 'license_number', type: 'varchar', length: 100, unique: true })
  licenseNumber: string;

  @Column({ name: 'license_expiry_date', type: 'date', nullable: true })
  licenseExpiryDate: Date;

  @Column({ name: 'license_issuing_authority', type: 'varchar', length: 255, nullable: true })
  licenseIssuingAuthority: string;

  // Qualifications
  @Column({ name: 'medical_degree', type: 'varchar', length: 100 })
  medicalDegree: string;

  @Column({ name: 'additional_certifications', type: 'json', nullable: true })
  additionalCertifications: Array<{
    name: string;
    issuingBody: string;
    year: number;
  }>;

  @Column({ name: 'board_certifications', type: 'json', nullable: true })
  boardCertifications: Array<{
    board: string;
    certification: string;
    year: number;
    expiryDate?: string;
  }>;

  // Experience
  @Column({ name: 'years_of_experience', type: 'int' })
  yearsOfExperience: number;

  @Column({ name: 'total_surgeries_performed', type: 'int', default: 0 })
  totalSurgeriesPerformed: number;

  @Column({ name: 'success_rate', type: 'decimal', precision: 5, scale: 2, nullable: true })
  successRate: number;

  // Hospital Affiliation
  @Column({ name: 'hospital_id', type: 'uuid' })
  hospitalId: string;

  @ManyToOne(() => Hospital, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'hospital_id' })
  hospital: Hospital;

  @Column({ type: 'varchar', length: 100, nullable: true })
  department: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  designation: string;

  // Availability
  @Column({ name: 'consultation_fee', type: 'decimal', precision: 10, scale: 2 })
  consultationFee: number;

  @Column({ type: 'varchar', length: 10, default: 'USD' })
  currency: string;

  @Column({ name: 'consultation_duration', type: 'int', default: 30 })
  consultationDuration: number; // in minutes

  @Column({ name: 'available_days', type: 'json', nullable: true })
  availableDays: string[]; // ['monday', 'tuesday', etc.]

  @Column({ name: 'available_time_slots', type: 'json', nullable: true })
  availableTimeSlots: {
    [key: string]: Array<{
      start: string;
      end: string;
    }>;
  };

  @Column({ name: 'max_patients_per_day', type: 'int', default: 20 })
  maxPatientsPerDay: number;

  // Verification
  @Column({ name: 'verification_status', type: 'enum', enum: VerificationStatus, default: VerificationStatus.PENDING })
  verificationStatus: VerificationStatus;

  @Column({ name: 'verified_by_id', type: 'uuid', nullable: true })
  verifiedById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'verified_by_id' })
  verifiedBy: User;

  @Column({ name: 'verified_at', type: 'timestamp', nullable: true })
  verifiedAt: Date;

  @Column({ name: 'verification_notes', type: 'text', nullable: true })
  verificationNotes: string | null;

  // Performance Metrics
  @Column({ name: 'patient_satisfaction_score', type: 'decimal', precision: 3, scale: 2, nullable: true })
  patientSatisfactionScore: number; // out of 5.00

  @Column({ name: 'total_patients_treated', type: 'int', default: 0 })
  totalPatientsTreated: number;

  @Column({ name: 'average_treatment_duration', type: 'int', nullable: true })
  averageTreatmentDuration: number; // in days

  // Profile
  @Column({ type: 'text', nullable: true })
  bio: string;

  @Column({ name: 'languages_spoken', type: 'json', nullable: true })
  languagesSpoken: string[];

  @Column({ type: 'json', nullable: true })
  awards: Array<{
    title: string;
    year: number;
    organization: string;
  }>;

  @Column({ type: 'json', nullable: true })
  publications: Array<{
    title: string;
    journal: string;
    year: number;
    url?: string;
  }>;

  @Column({ name: 'profile_image', type: 'text', nullable: true })
  profileImage: string; // URL or Base64

  // Status
  @Column({ type: 'enum', enum: DoctorStatus, default: DoctorStatus.ACTIVE })
  status: DoctorStatus;

  @Column({ name: 'is_accepting_patients', type: 'boolean', default: true })
  isAcceptingPatients: boolean;
}
