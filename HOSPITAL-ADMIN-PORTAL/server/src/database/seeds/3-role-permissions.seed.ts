import { DataSource } from 'typeorm';
import { Role } from '../../modules/roles/entities/role.entity';
import { Permission } from '../../modules/roles/entities/permission.entity';
import { RolePermission } from '../../modules/roles/entities/role-permission.entity';

interface RolePermissionMapping {
  role: string;
  permissions: string[];
}

export const rolePermissionsSeed = async (
  dataSource: DataSource,
): Promise<void> => {
  const roleRepository = dataSource.getRepository(Role);
  const permissionRepository = dataSource.getRepository(Permission);
  const rolePermissionRepository = dataSource.getRepository(RolePermission);

  // Define role-permission mappings
  const mappings: RolePermissionMapping[] = [
    {
      role: 'super_admin',
      permissions: [
        // All permissions - Super admin has full access
        'patients.create',
        'patients.read',
        'patients.update',
        'patients.delete',
        'patients.manage',
        'doctors.create',
        'doctors.read',
        'doctors.update',
        'doctors.delete',
        'doctors.manage',
        'users.create',
        'users.read',
        'users.update',
        'users.delete',
        'users.manage',
        'roles.create',
        'roles.read',
        'roles.update',
        'roles.delete',
        'roles.manage',
        'treatments.create',
        'treatments.read',
        'treatments.update',
        'treatments.delete',
        'treatments.approve',
        'treatments.manage',
        'billing.create',
        'billing.read',
        'billing.update',
        'billing.delete',
        'billing.payments',
        'billing.manage',
        'claims.create',
        'claims.read',
        'claims.update',
        'claims.delete',
        'claims.manage',
        'records.create',
        'records.read',
        'records.update',
        'records.delete',
        'records.manage',
        'compliance.read',
        'compliance.verify',
        'compliance.manage',
        'analytics.read',
        'analytics.manage',
        'settings.read',
        'settings.update',
        'settings.manage',
        'audit.read',
        'audit.manage',
      ],
    },
    {
      role: 'admin',
      permissions: [
        // All permissions except critical system settings
        'patients.create',
        'patients.read',
        'patients.update',
        'patients.delete',
        'patients.manage',
        'doctors.create',
        'doctors.read',
        'doctors.update',
        'doctors.delete',
        'doctors.manage',
        'users.create',
        'users.read',
        'users.update',
        'users.delete',
        'users.manage',
        'roles.create',
        'roles.read',
        'roles.update',
        'roles.delete',
        'roles.manage',
        'treatments.create',
        'treatments.read',
        'treatments.update',
        'treatments.delete',
        'treatments.approve',
        'treatments.manage',
        'billing.create',
        'billing.read',
        'billing.update',
        'billing.delete',
        'billing.payments',
        'billing.manage',
        'claims.create',
        'claims.read',
        'claims.update',
        'claims.delete',
        'claims.manage',
        'records.create',
        'records.read',
        'records.update',
        'records.delete',
        'records.manage',
        'compliance.read',
        'compliance.verify',
        'compliance.manage',
        'analytics.read',
        'analytics.manage',
        'settings.read',
        'settings.update',
        // Note: No settings.manage - cannot change critical system settings
        'audit.read',
      ],
    },
    {
      role: 'doctor',
      permissions: [
        // Clinical permissions
        'patients.create',
        'patients.read',
        'patients.update',
        'doctors.read',
        'treatments.create',
        'treatments.read',
        'treatments.update',
        'treatments.approve',
        'billing.read',
        'records.create',
        'records.read',
        'records.update',
        'compliance.read',
        'analytics.read',
      ],
    },
    {
      role: 'finance',
      permissions: [
        // Financial permissions
        'patients.read',
        'doctors.read',
        'billing.create',
        'billing.read',
        'billing.update',
        'billing.payments',
        'billing.manage',
        'claims.create',
        'claims.read',
        'claims.update',
        'claims.manage',
        'analytics.read',
      ],
    },
    {
      role: 'nurse',
      permissions: [
        // Nursing permissions - read and basic updates
        'patients.read',
        'patients.update',
        'doctors.read',
        'treatments.read',
        'records.read',
        'records.create',
        'compliance.read',
      ],
    },
    {
      role: 'receptionist',
      permissions: [
        // Front desk permissions - patient registration and basic access
        'patients.create',
        'patients.read',
        'patients.update',
        'doctors.read',
        'treatments.read',
        'billing.read',
      ],
    },
  ];

  // Process each role-permission mapping
  for (const mapping of mappings) {
    const role = await roleRepository.findOne({
      where: { name: mapping.role },
    });

    if (!role) {
      console.log(`  ✗ Role not found: ${mapping.role}`);
      continue;
    }

    let assignedCount = 0;
    let existingCount = 0;

    for (const permCode of mapping.permissions) {
      const permission = await permissionRepository.findOne({
        where: { code: permCode },
      });

      if (!permission) {
        console.log(`  ✗ Permission not found: ${permCode}`);
        continue;
      }

      // Check if role-permission mapping already exists
      const existing = await rolePermissionRepository.findOne({
        where: {
          roleId: role.id,
          permissionId: permission.id,
        },
      });

      if (!existing) {
        const rolePermission = rolePermissionRepository.create({
          roleId: role.id,
          permissionId: permission.id,
        });
        await rolePermissionRepository.save(rolePermission);
        assignedCount++;
      } else {
        existingCount++;
      }
    }

    console.log(
      `  ✓ Role "${role.displayName}": ${assignedCount} permissions assigned, ${existingCount} already existed`,
    );
  }
};
