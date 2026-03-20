import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Exclude } from 'class-transformer';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Role } from '../../roles/entities/role.entity';

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  ON_LEAVE = 'on_leave',
}

@Entity('users')
export class User extends BaseEntity {
  // Personal Information
  @Column({ name: 'first_name', type: 'varchar', length: 100 })
  firstName: string;

  @Column({ name: 'last_name', type: 'varchar', length: 100 })
  lastName: string;

  @Column({ type: 'varchar', unique: true, length: 255 })
  email: string;

  @Column({ type: 'varchar', nullable: true, unique: true, length: 20 })
  phone: string | null;

  @Column({ type: 'text' })
  @Exclude()
  password: string;

  // Employment Details
  @Column({ name: 'employee_id', type: 'varchar', unique: true, length: 50, nullable: true })
  employeeId: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  department: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  designation: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  specialization: string | null; // For doctors

  @Column({ name: 'license_number', type: 'varchar', length: 100, nullable: true })
  licenseNumber: string | null; // For doctors

  // Role & Permissions
  @Column({ name: 'role_id', type: 'uuid' })
  roleId: string;

  @ManyToOne(() => Role, { eager: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  // Professional Details
  @Column({ name: 'date_of_joining', type: 'date', nullable: true })
  dateOfJoining: Date | null;

  @Column({ name: 'experience_years', type: 'int', nullable: true })
  experienceYears: number | null;

  @Column({ type: 'json', nullable: true })
  qualifications: string[] | null; // Array of degrees/certifications

  // Authentication
  @Column({ name: 'email_verified', type: 'boolean', default: false })
  emailVerified: boolean;

  @Column({ name: 'phone_verified', type: 'boolean', default: false })
  phoneVerified: boolean;

  @Column({ name: 'two_factor_enabled', type: 'boolean', default: false })
  twoFactorEnabled: boolean;

  @Column({ name: 'two_factor_secret', type: 'text', nullable: true })
  @Exclude()
  twoFactorSecret: string | null;

  @Column({ name: 'login_otp', type: 'varchar', length: 6, nullable: true })
  @Exclude()
  loginOtp: string | null;

  @Column({ name: 'login_otp_expires_at', type: 'timestamp', nullable: true })
  loginOtpExpiresAt: Date | null;

  @Column({ name: 'login_attempts', type: 'int', default: 0 })
  loginAttempts: number;

  @Column({ name: 'locked_until', type: 'timestamp', nullable: true })
  lockedUntil: Date | null;

  @Column({ name: 'last_login_at', type: 'timestamp', nullable: true })
  lastLoginAt: Date | null;

  // Profile
  @Column({ type: 'text', nullable: true })
  @Exclude()
  avatar: string | null; // Base64 or URL

  @Column({ name: 'preferred_language', type: 'varchar', length: 10, default: 'en' })
  preferredLanguage: string;

  @Column({ type: 'varchar', length: 50, default: 'UTC' })
  timezone: string;

  // Status & Settings
  @Column({ type: 'enum', enum: UserStatus, default: UserStatus.ACTIVE })
  status: UserStatus;

  @Column({ name: 'email_notifications', type: 'boolean', default: true })
  emailNotifications: boolean;

  @Column({ name: 'sms_notifications', type: 'boolean', default: true })
  smsNotifications: boolean;

  // Security
  @Column({ name: 'refresh_token', type: 'text', nullable: true })
  @Exclude()
  refreshToken: string | null;

  @Column({ name: 'password_changed_at', type: 'timestamp', nullable: true })
  passwordChangedAt: Date | null;

  // Virtual property for full name
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}

// Patient Portal address type compatibility
export enum AddressType {
  HOME = 'home',
  WORK = 'work',
  OTHER = 'other',
}

