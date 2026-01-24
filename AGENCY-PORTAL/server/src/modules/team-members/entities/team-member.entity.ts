import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Exclude } from 'class-transformer';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Role } from '../../../common/enums/roles.enum';
import { Agency } from '../../settings/entities/agency.entity';

export enum TeamMemberStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

@Entity('team_members')
export class TeamMember extends BaseEntity {
  @Column({ name: 'agency_id' })
  agencyId: string;

  // Personal info
  @Column({ name: 'first_name', length: 100 })
  firstName: string;

  @Column({ name: 'last_name', length: 100 })
  lastName: string;

  @Column({ length: 255, unique: true })
  email: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ type: 'text', nullable: true })
  avatar: string;

  // Authentication
  @Column({ type: 'text' })
  @Exclude()
  password: string;

  @Column({ name: 'email_verified', default: false })
  emailVerified: boolean;

  @Column({ name: 'two_factor_enabled', default: false })
  twoFactorEnabled: boolean;

  @Column({ name: 'two_factor_secret', type: 'text', nullable: true })
  @Exclude()
  twoFactorSecret: string;

  // OTP
  @Column({ name: 'login_otp', length: 6, nullable: true })
  @Exclude()
  loginOtp: string;

  @Column({ name: 'login_otp_expires_at', type: 'timestamp', nullable: true })
  @Exclude()
  loginOtpExpiresAt: Date;

  @Column({ name: 'login_attempts', default: 0 })
  loginAttempts: number;

  @Column({ name: 'locked_until', type: 'timestamp', nullable: true })
  lockedUntil: Date;

  @Column({ name: 'last_login_at', type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  // Role & permissions
  @Column({
    type: 'enum',
    enum: Role,
    default: Role.VIEWER,
  })
  role: Role;

  @Column({ type: 'json', nullable: true })
  permissions: string[];

  // Employment
  @Column({ length: 100, nullable: true })
  position: string;

  @Column({ length: 100, nullable: true })
  department: string;

  @Column({ name: 'hire_date', type: 'date', nullable: true })
  hireDate: Date;

  // Settings
  @Column({ name: 'preferred_language', length: 10, default: 'en' })
  preferredLanguage: string;

  @Column({ length: 50, default: 'UTC' })
  timezone: string;

  @Column({ name: 'email_notifications', default: true })
  emailNotifications: boolean;

  @Column({ name: 'sms_notifications', default: true })
  smsNotifications: boolean;

  // Status
  @Column({
    type: 'enum',
    enum: TeamMemberStatus,
    default: TeamMemberStatus.ACTIVE,
  })
  status: TeamMemberStatus;

  @Column({ name: 'refresh_token', type: 'text', nullable: true })
  @Exclude()
  refreshToken: string;

  // Relationships
  @ManyToOne(() => Agency, (agency) => agency.teamMembers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'agency_id' })
  agency: Agency;
}
