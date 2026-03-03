import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum DoctorInvitationStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  EXPIRED = 'expired',
  REVOKED = 'revoked',
}

@Entity('doctor_invitations')
@Index(['email', 'hospitalId'])
@Index(['status'])
export class DoctorInvitation extends BaseEntity {
  @Column({ length: 255 })
  email: string;

  @Column({ length: 100 })
  firstName: string;

  @Column({ length: 100 })
  lastName: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  specialization: string | null;

  @Column({ type: 'varchar', length: 36, unique: true })
  inviteToken: string;

  @Column({
    type: 'enum',
    enum: DoctorInvitationStatus,
    default: DoctorInvitationStatus.PENDING
  })
  status: DoctorInvitationStatus;

  // Hospital ID from Super Admin - no FK constraint since hospital data is in Super Admin DB
  @Column({ type: 'varchar', length: 36 })
  hospitalId: string;

  // User ID from Super Admin - no FK constraint since user data is in Super Admin DB
  @Column({ type: 'varchar', length: 36 })
  invitedBy: string;

  @Column({ type: 'timestamp' })
  expiresAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  acceptedAt: Date;
}
