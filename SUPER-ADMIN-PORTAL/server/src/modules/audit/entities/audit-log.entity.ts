import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { AuditAction } from '../../../common/types/admin-role.enum';
import { AdminUser } from '../../auth/entities/admin-user.entity';

@Entity('admin_audit_logs')
@Index(['adminUserId'])
@Index(['action', 'timestamp'])
@Index(['resource', 'resourceId'])
@Index(['timestamp'])
export class AuditLog extends BaseEntity {
  @Column({ type: 'uuid' })
  adminUserId: string;

  @ManyToOne(() => AdminUser, (admin) => admin.auditLogs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'adminUserId' })
  admin: AdminUser;

  @Column({
    type: 'enum',
    enum: AuditAction,
  })
  action: AuditAction;

  @Column({ length: 100 })
  resource: string;

  @Column({ length: 255, nullable: true })
  resourceId: string;

  @Column({ type: 'json', nullable: true })
  details: any;

  @Column({ length: 45, nullable: true })
  ipAddress: string;

  @Column({ type: 'text', nullable: true })
  userAgent: string;

  @Column({ length: 20, default: 'success' })
  status: string;

  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  timestamp: Date;
}
