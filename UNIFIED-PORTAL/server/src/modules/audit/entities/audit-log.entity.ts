import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum AuditAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  LOGIN = 'login',
  LOGOUT = 'logout',
  EXPORT = 'export',
  IMPORT = 'import',
  APPROVE = 'approve',
  REJECT = 'reject',
  SUBMIT = 'submit',
  CANCEL = 'cancel',
  ARCHIVE = 'archive',
  RESTORE = 'restore',
  SHARE = 'share',
  DOWNLOAD = 'download',
  UPLOAD = 'upload',
  OTHER = 'other',
}

export enum AuditStatus {
  SUCCESS = 'success',
  FAILURE = 'failure',
  ERROR = 'error',
}

export enum EntityType {
  USER = 'user',
  PATIENT = 'patient',
  DOCTOR = 'doctor',
  TREATMENT = 'treatment',
  INVOICE = 'invoice',
  CLAIM = 'claim',
  PROPOSAL = 'proposal',
  DOCUMENT = 'document',
  HOSPITAL = 'hospital',
  CREDENTIAL = 'credential',
  MEDICAL_HISTORY = 'medical_history',
  ROLE = 'role',
  PERMISSION = 'permission',
  OTHER = 'other',
}

export enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
}

@Entity('audit_logs')
@Index(['userId'])
@Index(['action'])
@Index(['entityType', 'entityId'])
@Index(['createdAt'])
@Index(['status'])
export class AuditLog extends BaseEntity {
  // User Information
  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId: string | null;

  @Column({ name: 'user_email', type: 'varchar', length: 255, nullable: true })
  userEmail: string | null;

  @Column({ name: 'user_role', type: 'varchar', length: 100, nullable: true })
  userRole: string | null;

  // Action Details
  @Column({ type: 'enum', enum: AuditAction })
  action: AuditAction;

  @Column({ name: 'entity_type', type: 'enum', enum: EntityType })
  entityType: EntityType;

  @Column({ name: 'entity_id', type: 'uuid', nullable: true })
  entityId: string | null;

  // Request Information
  @Column({ name: 'http_method', type: 'enum', enum: HttpMethod, nullable: true })
  httpMethod: HttpMethod | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  endpoint: string | null;

  @Column({ name: 'ip_address', type: 'varchar', length: 45, nullable: true })
  ipAddress: string | null; // IPv4 or IPv6

  @Column({ name: 'user_agent', type: 'text', nullable: true })
  userAgent: string | null;

  // Data Changes
  @Column({ name: 'old_values', type: 'json', nullable: true })
  oldValues: {
    [key: string]: any;
  } | null;

  @Column({ name: 'new_values', type: 'json', nullable: true })
  newValues: {
    [key: string]: any;
  } | null;

  @Column({ type: 'json', nullable: true })
  changes: Array<{
    field: string;
    oldValue: any;
    newValue: any;
  }> | null;

  // Context
  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'json', nullable: true })
  metadata: {
    [key: string]: any;
  } | null;

  // Result
  @Column({ type: 'enum', enum: AuditStatus, default: AuditStatus.SUCCESS })
  status: AuditStatus;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string | null;

  // Compliance
  @Column({ name: 'is_hipaa_relevant', type: 'boolean', default: false })
  isHipaaRelevant: boolean;

  @Column({ name: 'data_access_reason', type: 'text', nullable: true })
  dataAccessReason: string | null;
}
