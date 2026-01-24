import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { AdminRole } from '../../../common/types/admin-role.enum';

@Entity('admin_role_permissions')
@Index(['role', 'resource'], { unique: true })
export class RolePermission extends BaseEntity {
  @Column({
    type: 'enum',
    enum: AdminRole,
  })
  role: AdminRole;

  @Column({ length: 100 })
  resource: string;

  @Column({ type: 'json' })
  permissions: {
    create: boolean;
    read: boolean;
    update: boolean;
    delete: boolean;
    export: boolean;
  };
}
