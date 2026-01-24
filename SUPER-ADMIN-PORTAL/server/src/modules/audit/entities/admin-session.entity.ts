import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { AdminUser } from '../../auth/entities/admin-user.entity';

@Entity('admin_sessions')
@Index(['sessionToken'], { unique: true })
@Index(['adminUserId', 'isActive'])
export class AdminSession extends BaseEntity {
  @Column({ type: 'uuid' })
  adminUserId: string;

  @ManyToOne(() => AdminUser, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'adminUserId' })
  admin: AdminUser;

  @Column({ unique: true, length: 255 })
  sessionToken: string;

  @Column({ length: 45, nullable: true })
  ipAddress: string;

  @Column({ type: 'text', nullable: true })
  userAgent: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  loginAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  logoutAt: Date;

  @Column({ type: 'timestamp' })
  expiresAt: Date;

  @Column({ default: true })
  isActive: boolean;
}
