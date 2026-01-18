import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

export enum ConsentAction {
  GRANTED = 'granted',
  REVOKED = 'revoked',
  ACCESSED = 'accessed',
  DOWNLOADED = 'downloaded',
  MODIFIED = 'modified',
}

@Entity('consent_logs')
@Index(['userId', 'action', 'createdAt'])
export class ConsentLog extends BaseEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({
    type: 'enum',
    enum: ConsentAction,
  })
  action: ConsentAction;

  @Column({ type: 'uuid', nullable: true })
  recordId: string;

  @Column({ length: 255, nullable: true })
  recordName: string;

  @Column({ type: 'uuid', nullable: true })
  accessorId: string;

  @Column({ length: 255, nullable: true })
  accessorName: string;

  @Column({ length: 50, nullable: true })
  accessorType: string;

  @Column({ type: 'text', nullable: true })
  ipAddress: string;

  @Column({ type: 'text', nullable: true })
  userAgent: string;

  @Column({ type: 'text', nullable: true })
  location: string;

  @Column({ type: 'text', nullable: true })
  purpose: string;

  @Column({ type: 'json', nullable: true })
  metadata: any;

  @Column({ type: 'text', nullable: true })
  blockchainHash: string;

  @Column({ type: 'text', nullable: true })
  transactionId: string;
}
