import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { AdminUser } from './admin-user.entity';

export enum InvitationType {
  HOSPITAL = 'hospital',
  DOCTOR = 'doctor',
  AGENCY = 'agency',
  INSURANCE = 'insurance',
}

export enum InvitationStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  EXPIRED = 'expired',
  REVOKED = 'revoked',
}

@Entity('invitations')
@Index(['email', 'type'])
@Index(['status'])
export class Invitation extends BaseEntity {
  @Column({ length: 255 })
  email: string;

  @Column({ length: 100 })
  firstName: string;

  @Column({ length: 100 })
  lastName: string;

  @Column({ length: 255, nullable: true })
  hospitalName: string;

  @Column({ length: 255, nullable: true })
  agencyName: string;

  @Column({ type: 'enum', enum: InvitationType })
  type: InvitationType;

  @Column({ type: 'varchar', length: 36, unique: true })
  inviteToken: string;

  @Column({ type: 'enum', enum: InvitationStatus, default: InvitationStatus.PENDING })
  status: InvitationStatus;

  @Column({ type: 'varchar', length: 36 })
  invitedBy: string;

  @ManyToOne(() => AdminUser, { nullable: false })
  @JoinColumn({ name: 'invitedBy' })
  inviter: AdminUser;

  @Column({ type: 'timestamp' })
  expiresAt: Date;
}
