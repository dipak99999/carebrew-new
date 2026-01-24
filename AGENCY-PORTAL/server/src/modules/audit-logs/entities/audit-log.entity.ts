import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { TeamMember } from '../../team-members/entities/team-member.entity';

export enum AuditAction {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LOGIN = 'login',
  LOGOUT = 'logout',
  EXPORT = 'export',
  SHARE = 'share',
  APPROVE = 'approve',
  REJECT = 'reject',
  SUBMIT = 'submit',
  CANCEL = 'cancel',
}

export enum AuditEntityType {
  PATIENT = 'patient',
  HOSPITAL = 'hospital',
  TREATMENT_REQUEST = 'treatment_request',
  PROPOSAL = 'proposal',
  SCHEDULED_TREATMENT = 'scheduled_treatment',
  INVOICE = 'invoice',
  PAYMENT = 'payment',
  COMMISSION = 'commission',
  TEAM_MEMBER = 'team_member',
  NOTIFICATION = 'notification',
  SETTINGS = 'settings',
}

@Entity('audit_logs')
@Index(['agencyId', 'userId'])
@Index(['agencyId', 'entityType', 'entityId'])
@Index(['createdAt'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  agencyId: string;

  @Column('uuid', { nullable: true })
  userId: string;

  @ManyToOne(() => TeamMember, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'userId' })
  user: TeamMember;

  @Column({
    type: 'enum',
    enum: AuditAction,
  })
  action: AuditAction;

  @Column({
    type: 'enum',
    enum: AuditEntityType,
  })
  entityType: AuditEntityType;

  @Column('uuid')
  entityId: string;

  @Column('json', { nullable: true })
  changes: Array<{
    field: string;
    oldValue: any;
    newValue: any;
  }>;

  @Column({ nullable: true })
  ipAddress: string;

  @Column({ nullable: true })
  userAgent: string;

  @Column({ nullable: true })
  requestMethod: string;

  @Column({ nullable: true })
  requestUrl: string;

  @Column({ type: 'int', nullable: true })
  statusCode: number;

  @Column({ type: 'text', nullable: true })
  errorMessage: string;

  @CreateDateColumn()
  createdAt: Date;
}
