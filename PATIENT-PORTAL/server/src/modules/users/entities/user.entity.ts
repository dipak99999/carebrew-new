import { Entity, Column, OneToMany, Index } from 'typeorm';
import { Exclude } from 'class-transformer';
import { BaseEntity } from '../../../common/entities/base.entity';
import { MedicalRecord } from '../../health-wallet/entities/medical-record.entity';
import { TreatmentPlan } from '../../treatments/entities/treatment-plan.entity';
import { Message } from '../../messages/entities/message.entity';
import { Appointment } from '../../follow-up/entities/appointment.entity';

export enum AddressType {
  HOME = 'home',
  WORK = 'work',
  BILLING = 'billing',
  SHIPPING = 'shipping',
  OTHER = 'other',
}

export interface UserAddress {
  street: string;
  apartment?: string;
  city: string;
  state?: string;
  country: string;
  zipCode: string;
  type: AddressType;
  isDefault: boolean;
  label?: string;
  latitude?: number;
  longitude?: number;
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification',
}

@Entity('users')
export class User extends BaseEntity {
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

  @Column({ length: 50, nullable: true })
  passportNumber: string;

  @Column({ type: 'json', nullable: true })
  addresses: UserAddress[];

  // Emergency Contact
  @Column({ length: 100, nullable: true })
  emergencyContactName: string;

  @Column({ length: 20, nullable: true })
  emergencyContactPhone: string;

  @Column({ length: 50, nullable: true })
  emergencyContactRelation: string;

  // Medical Profile
  @Column({ length: 5, nullable: true })
  bloodType: string;

  @Column({ type: 'json', nullable: true })
  allergies: string[];

  @Column({ type: 'json', nullable: true })
  chronicConditions: string[];

  @Column({ type: 'json', nullable: true })
  currentMedications: string[];

  @Column({ type: 'json', nullable: true })
  pastSurgeries: string[];

  @Column({ type: 'text', nullable: true })
  familyMedicalHistory: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  height: number; // in cm

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  weight: number; // in kg

  // Authentication
  @Column({ default: false })
  emailVerified: boolean;

  @Column({ default: false })
  phoneVerified: boolean;

  @Column({ default: false })
  twoFactorEnabled: boolean;

  @Column({ type: 'text', nullable: true })
  @Exclude()
  twoFactorSecret: string;

  // OTP for login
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

  // Profile
  @Column({ type: 'text', nullable: true })
  avatar: string;

  @Column({ length: 10, default: 'en' })
  preferredLanguage: string;

  @Column({ length: 10, default: 'UTC' })
  timezone: string;

  // Consent Preferences
  @Column({ type: 'json', nullable: true })
  defaultSharingRules: any;

  // Notification Preferences
  @Column({ default: true })
  emailNotifications: boolean;

  @Column({ default: true })
  smsNotifications: boolean;

  @Column({ default: true })
  pushNotifications: boolean;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.PENDING_VERIFICATION,
  })
  status: UserStatus;

  @Column({ type: 'text', nullable: true })
  @Exclude()
  refreshToken: string;

  // Relations
  @OneToMany(() => MedicalRecord, (record) => record.patient)
  medicalRecords: MedicalRecord[];

  @OneToMany(() => TreatmentPlan, (treatment) => treatment.patient)
  treatments: TreatmentPlan[];

  @OneToMany(() => Message, (message) => message.sender)
  sentMessages: Message[];

  @OneToMany(() => Message, (message) => message.receiver)
  receivedMessages: Message[];

  @OneToMany(() => Appointment, (appointment) => appointment.patient)
  appointments: Appointment[];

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

  get bmi(): number {
    if (!this.height || !this.weight) return null;
    const heightInMeters = this.height / 100;
    return Number((this.weight / (heightInMeters * heightInMeters)).toFixed(1));
  }
}
