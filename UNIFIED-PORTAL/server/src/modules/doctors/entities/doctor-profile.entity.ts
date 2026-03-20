import { Entity, Column, OneToMany, Index } from 'typeorm';
import { Exclude } from 'class-transformer';
import { BaseEntity } from '../../../common/entities/base.entity';
import { PatientCase } from '../../cases/entities/patient-case.entity';
import { TreatmentPlan } from '../../treatment-plans/entities/treatment-plan.entity';
import { ClinicalNote } from '../../clinical-notes/entities/clinical-note.entity';
import { Appointment } from '../../appointments/entities/appointment.entity';
import { Conversation } from '../../messages/entities/conversation.entity';
import { Credential } from '../../credentials/entities/credential.entity';
import { Notification } from '../../notifications/entities/notification.entity';
import { DoctorAvailability } from '../../availability/entities/doctor-availability.entity';

export enum DoctorStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification',
  ON_LEAVE = 'on_leave',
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

export interface DoctorAddress {
  street: string;
  apartment?: string;
  city: string;
  state?: string;
  country: string;
  zipCode: string;
  type: 'home' | 'clinic' | 'hospital' | 'other';
  isDefault: boolean;
  label?: string;
}

export interface Education {
  degree: string;
  institution: string;
  yearCompleted: number;
  country: string;
}

export interface Experience {
  title: string;
  organization: string;
  startDate: Date;
  endDate?: Date;
  isCurrent: boolean;
  description?: string;
}

export interface BankDetails {
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
  ifscCode?: string;
  swiftCode?: string;
  routingNumber?: string;
}

@Entity('doctors')
@Index(['status'])
@Index(['specialization'])
@Index(['verificationStatus'])
export class Doctor extends BaseEntity {
  // Basic Information
  @Column({ length: 100 })
  firstName: string;

  @Column({ length: 100 })
  lastName: string;

  @Column({ unique: true, length: 255 })
  email: string;

  @Column({ nullable: true, unique: true, length: 20 })
  phone: string;

  @Column({ type: 'text' })
  @Exclude()
  password: string;

  @Column({ type: 'date', nullable: true })
  dateOfBirth: Date;

  @Column({ length: 10, nullable: true })
  gender: string;

  @Column({ length: 100, nullable: true })
  nationality: string;

  @Column({ type: 'json', nullable: true })
  addresses: DoctorAddress[];

  // Professional Information
  @Column({ unique: true, length: 100 })
  licenseNumber: string;

  @Column({ length: 100 })
  specialization: string;

  @Column({ type: 'json', nullable: true })
  subSpecializations: string[];

  @Column({ type: 'int', default: 0 })
  yearsOfExperience: number;

  @Column({ type: 'json', nullable: true })
  education: Education[];

  @Column({ type: 'json', nullable: true })
  experience: Experience[];

  @Column({ type: 'json', nullable: true })
  languages: string[];

  @Column({ type: 'json', nullable: true })
  certifications: string[];

  @Column({ type: 'json', nullable: true })
  awards: string[];

  @Column({ length: 255, nullable: true })
  currentHospital: string;

  @Column({ length: 255, nullable: true })
  clinicName: string;

  @Column({ type: 'text', nullable: true })
  clinicAddress: string;

  // Bio and Profile
  @Column({ type: 'text', nullable: true })
  bio: string;

  @Column({ type: 'text', nullable: true })
  avatar: string;

  @Column({ type: 'text', nullable: true })
  signatureImage: string;

  @Column({ type: 'json', nullable: true })
  profileImages: string[];

  // Consultation Settings
  @Column({
    type: 'enum',
    enum: ConsultationType,
    default: ConsultationType.ALL,
  })
  consultationType: ConsultationType;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  consultationFee: number;

  @Column({ type: 'int', default: 30 })
  consultationDuration: number; // in minutes

  @Column({ default: true })
  acceptsNewPatients: boolean;

  @Column({ default: false })
  acceptsEmergency: boolean;

  @Column({ default: false })
  acceptsInsurance: boolean;

  @Column({ type: 'json', nullable: true })
  insuranceProviders: string[];

  // Verification and Status
  @Column({
    type: 'enum',
    enum: VerificationStatus,
    default: VerificationStatus.PENDING,
  })
  verificationStatus: VerificationStatus;

  @Column({ type: 'timestamp', nullable: true })
  verifiedAt: Date;

  @Column({ length: 255, nullable: true })
  verifiedBy: string;

  @Column({ type: 'text', nullable: true })
  verificationNotes: string;

  @Column({
    type: 'enum',
    enum: DoctorStatus,
    default: DoctorStatus.PENDING_VERIFICATION,
  })
  status: DoctorStatus;

  // Authentication and Security
  @Column({ default: false })
  emailVerified: boolean;

  @Column({ default: false })
  phoneVerified: boolean;

  @Column({ default: false })
  twoFactorEnabled: boolean;

  @Column({ type: 'text', nullable: true })
  @Exclude()
  twoFactorSecret: string;

  @Column({ length: 6, nullable: true })
  @Exclude()
  loginOtp: string;

  @Column({ type: 'timestamp', nullable: true })
  loginOtpExpiresAt: Date;

  @Column({ type: 'int', default: 0 })
  loginAttempts: number;

  @Column({ type: 'timestamp', nullable: true })
  lockedUntil: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  @Column({ type: 'text', nullable: true })
  @Exclude()
  refreshToken: string;

  // Preferences
  @Column({ length: 10, default: 'en' })
  preferredLanguage: string;

  @Column({ length: 50, default: 'UTC' })
  timezone: string;

  @Column({ length: 10, default: 'USD' })
  currency: string;

  @Column({ default: true })
  emailNotifications: boolean;

  @Column({ default: true })
  smsNotifications: boolean;

  @Column({ default: true })
  pushNotifications: boolean;

  @Column({ type: 'json', nullable: true })
  notificationPreferences: any;

  // Financial Information
  @Column({ type: 'json', nullable: true })
  @Exclude()
  bankDetails: BankDetails;

  @Column({ length: 50, nullable: true })
  taxId: string;

  @Column({ length: 50, nullable: true })
  panNumber: string;

  // Performance Metrics
  @Column({ type: 'int', default: 0 })
  totalCases: number;

  @Column({ type: 'int', default: 0 })
  activeCases: number;

  @Column({ type: 'int', default: 0 })
  completedCases: number;

  @Column({ type: 'int', default: 0 })
  totalAppointments: number;

  @Column({ type: 'int', default: 0 })
  completedAppointments: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  averageRating: number;

  @Column({ type: 'int', default: 0 })
  totalReviews: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  responseTimeAvg: number; // in hours

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  totalEarnings: number;

  @Column({ type: 'int', default: 0 })
  unreadMessages: number;

  @Column({ type: 'int', default: 0 })
  unreadNotifications: number;

  // Blockchain and Compliance
  @Column({ type: 'text', nullable: true })
  blockchainHash: string;

  @Column({ type: 'text', nullable: true })
  blockchainTransactionId: string;

  @Column({ type: 'timestamp', nullable: true })
  blockchainVerifiedAt: Date;

  // Social and Professional Links
  @Column({ length: 255, nullable: true })
  linkedInUrl: string;

  @Column({ length: 255, nullable: true })
  websiteUrl: string;

  @Column({ type: 'json', nullable: true })
  socialMediaLinks: any;

  // Availability
  @Column({ default: false })
  isOnline: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastSeenAt: Date;

  @Column({ default: true })
  isAvailableForConsultation: boolean;

  // Relations
  @OneToMany(() => PatientCase, (patientCase) => patientCase.doctor)
  cases: PatientCase[];

  @OneToMany(() => TreatmentPlan, (treatmentPlan) => treatmentPlan.doctor)
  treatmentPlans: TreatmentPlan[];

  @OneToMany(() => ClinicalNote, (clinicalNote) => clinicalNote.doctor)
  clinicalNotes: ClinicalNote[];

  @OneToMany(() => Appointment, (appointment) => appointment.doctor)
  appointments: Appointment[];

  @OneToMany(() => Conversation, (conversation) => conversation.doctor)
  conversations: Conversation[];

  @OneToMany(() => Credential, (credential) => credential.doctor)
  credentials: Credential[];

  @OneToMany(() => Notification, (notification: any) => notification.doctor)
  notifications: Notification[];

  @OneToMany(
    () => DoctorAvailability,
    (availability) => availability.doctor,
  )
  availability: DoctorAvailability[];

  // Computed fields
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  get age(): number {
    if (!this.dateOfBirth) return null;
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  }

  get successRate(): number {
    if (this.totalCases === 0) return 0;
    return Number(((this.completedCases / this.totalCases) * 100).toFixed(1));
  }
}
