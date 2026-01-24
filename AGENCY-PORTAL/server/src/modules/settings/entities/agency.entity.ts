import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { TeamMember } from '../../team-members/entities/team-member.entity';

export enum SubscriptionPlan {
  BASIC = 'basic',
  PROFESSIONAL = 'professional',
  ENTERPRISE = 'enterprise',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  TRIAL = 'trial',
}

export enum AgencyStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification',
}

@Entity('agencies')
export class Agency extends BaseEntity {
  @Column({ length: 255 })
  name: string;

  @Column({ length: 255, unique: true })
  email: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ type: 'text', nullable: true })
  logo: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ length: 255, nullable: true })
  website: string;

  @Column({ name: 'license_number', length: 100, nullable: true })
  licenseNumber: string;

  // Address
  @Column({ name: 'address_street', length: 255, nullable: true })
  addressStreet: string;

  @Column({ name: 'address_city', length: 100, nullable: true })
  addressCity: string;

  @Column({ name: 'address_state', length: 100, nullable: true })
  addressState: string;

  @Column({ name: 'address_country', length: 100, nullable: true })
  addressCountry: string;

  @Column({ name: 'address_zip', length: 20, nullable: true })
  addressZip: string;

  // Business info
  @Column({ name: 'regions_served', type: 'json', nullable: true })
  regionsServed: string[];

  @Column({ name: 'languages_supported', type: 'json', nullable: true })
  languagesSupported: string[];

  @Column({ type: 'json', nullable: true })
  specialties: string[];

  // Subscription
  @Column({
    name: 'subscription_plan',
    type: 'enum',
    enum: SubscriptionPlan,
    default: SubscriptionPlan.BASIC,
  })
  subscriptionPlan: SubscriptionPlan;

  @Column({
    name: 'subscription_status',
    type: 'enum',
    enum: SubscriptionStatus,
    default: SubscriptionStatus.TRIAL,
  })
  subscriptionStatus: SubscriptionStatus;

  @Column({ name: 'subscription_expires_at', type: 'timestamp', nullable: true })
  subscriptionExpiresAt: Date;

  // Settings
  @Column({ name: 'default_currency', length: 10, default: 'USD' })
  defaultCurrency: string;

  @Column({ length: 50, default: 'UTC' })
  timezone: string;

  // Status
  @Column({
    type: 'enum',
    enum: AgencyStatus,
    default: AgencyStatus.PENDING_VERIFICATION,
  })
  status: AgencyStatus;

  @Column({ default: false })
  verified: boolean;

  @Column({ name: 'verified_at', type: 'timestamp', nullable: true })
  verifiedAt: Date;

  // Relationships
  @OneToMany(() => TeamMember, (teamMember) => teamMember.agency)
  teamMembers: TeamMember[];
}
