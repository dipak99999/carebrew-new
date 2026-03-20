import { Entity, Column, Index, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { RolePermission } from './role-permission.entity';

@Entity('permissions')
@Index(['resource', 'action'], { unique: true })
export class Permission extends BaseEntity {
  @Column({ type: 'varchar', length: 100 })
  resource: string; // patients, treatments, invoices, etc.

  @Column({ type: 'varchar', length: 50 })
  action: string; // create, read, update, delete, approve, etc.

  @Column({ type: 'varchar', length: 150, unique: true })
  code: string; // Format: resource.action (e.g., patients.create)

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  category: string; // clinical, administrative, financial, compliance

  // Relations
  @OneToMany(() => RolePermission, (rolePermission) => rolePermission.permission)
  rolePermissions: RolePermission[];
}
