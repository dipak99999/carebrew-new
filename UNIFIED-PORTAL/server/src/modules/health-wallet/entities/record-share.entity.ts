import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { MedicalRecord } from './medical-record.entity';

export enum ShareStatus {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  REVOKED = 'revoked',
}

export enum RecipientType {
  DOCTOR = 'doctor',
  HOSPITAL = 'hospital',
  AGENCY = 'agency',
  INSURANCE = 'insurance',
  LOCAL_DOCTOR = 'local_doctor',
}

@Entity('record_shares')
@Index(['recordId', 'status'])
@Index(['grantedById', 'grantedToId'])
export class RecordShare extends BaseEntity {
  @Column({ type: 'uuid' })
  recordId: string;

  @ManyToOne(() => MedicalRecord, (record) => record.shares, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'recordId' })
  record: MedicalRecord;

  @Column({ type: 'uuid' })
  grantedById: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'grantedById' })
  grantedBy: User;

  @Column({ type: 'uuid' })
  grantedToId: string;

  @Column({ length: 255 })
  grantedToName: string;

  @Column({
    type: 'enum',
    enum: RecipientType,
  })
  recipientType: RecipientType;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  grantedAt: Date;

  @Column({ type: 'timestamp' })
  expiresAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  revokedAt: Date;

  @Column({
    type: 'enum',
    enum: ShareStatus,
    default: ShareStatus.ACTIVE,
  })
  status: ShareStatus;

  @Column({ length: 50, default: 'read' })
  accessType: string; // read, download, edit

  @Column({ type: 'text', nullable: true })
  purpose: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  // Blockchain consent
  @Column({ type: 'text', nullable: true })
  consentBlockchainHash: string;

  @Column({ type: 'text', nullable: true })
  consentTransactionId: string;

  // Access tracking
  @Column({ type: 'int', default: 0 })
  accessCount: number;

  @Column({ type: 'timestamp', nullable: true })
  lastAccessedAt: Date;

  @Column({ type: 'json', nullable: true })
  accessLog: any[];
}
