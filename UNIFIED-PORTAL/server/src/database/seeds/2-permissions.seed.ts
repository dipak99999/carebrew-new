import { DataSource } from 'typeorm';
import { Permission } from '../../modules/roles/entities/permission.entity';

interface PermissionData {
  resource: string;
  action: string;
  description: string;
  category: string;
}

export const permissionsSeed = async (
  dataSource: DataSource,
): Promise<Permission[]> => {
  const permissionRepository = dataSource.getRepository(Permission);

  const permissions: PermissionData[] = [
    // Patient Management - Clinical
    {
      resource: 'patients',
      action: 'create',
      description: 'Create new patient records',
      category: 'clinical',
    },
    {
      resource: 'patients',
      action: 'read',
      description: 'View patient information',
      category: 'clinical',
    },
    {
      resource: 'patients',
      action: 'update',
      description: 'Update patient information',
      category: 'clinical',
    },
    {
      resource: 'patients',
      action: 'delete',
      description: 'Delete patient records',
      category: 'clinical',
    },
    {
      resource: 'patients',
      action: 'manage',
      description: 'Full patient management access',
      category: 'clinical',
    },

    // Doctor Management - Administrative
    {
      resource: 'doctors',
      action: 'create',
      description: 'Register new doctors',
      category: 'administrative',
    },
    {
      resource: 'doctors',
      action: 'read',
      description: 'View doctor information',
      category: 'administrative',
    },
    {
      resource: 'doctors',
      action: 'update',
      description: 'Update doctor information',
      category: 'administrative',
    },
    {
      resource: 'doctors',
      action: 'delete',
      description: 'Remove doctor records',
      category: 'administrative',
    },
    {
      resource: 'doctors',
      action: 'manage',
      description: 'Full doctor management access',
      category: 'administrative',
    },

    // User Management - Administrative
    {
      resource: 'users',
      action: 'create',
      description: 'Create new user accounts',
      category: 'administrative',
    },
    {
      resource: 'users',
      action: 'read',
      description: 'View user information',
      category: 'administrative',
    },
    {
      resource: 'users',
      action: 'update',
      description: 'Update user information',
      category: 'administrative',
    },
    {
      resource: 'users',
      action: 'delete',
      description: 'Delete user accounts',
      category: 'administrative',
    },
    {
      resource: 'users',
      action: 'manage',
      description: 'Full user management access',
      category: 'administrative',
    },

    // Role Management - Administrative
    {
      resource: 'roles',
      action: 'create',
      description: 'Create new roles',
      category: 'administrative',
    },
    {
      resource: 'roles',
      action: 'read',
      description: 'View roles and permissions',
      category: 'administrative',
    },
    {
      resource: 'roles',
      action: 'update',
      description: 'Update role permissions',
      category: 'administrative',
    },
    {
      resource: 'roles',
      action: 'delete',
      description: 'Delete custom roles',
      category: 'administrative',
    },
    {
      resource: 'roles',
      action: 'manage',
      description: 'Full role management access',
      category: 'administrative',
    },

    // Treatment Management - Clinical
    {
      resource: 'treatments',
      action: 'create',
      description: 'Create treatment proposals and plans',
      category: 'clinical',
    },
    {
      resource: 'treatments',
      action: 'read',
      description: 'View treatment information',
      category: 'clinical',
    },
    {
      resource: 'treatments',
      action: 'update',
      description: 'Update treatment details',
      category: 'clinical',
    },
    {
      resource: 'treatments',
      action: 'delete',
      description: 'Delete treatment records',
      category: 'clinical',
    },
    {
      resource: 'treatments',
      action: 'approve',
      description: 'Approve treatment proposals',
      category: 'clinical',
    },
    {
      resource: 'treatments',
      action: 'manage',
      description: 'Full treatment management access',
      category: 'clinical',
    },

    // Billing Management - Financial
    {
      resource: 'billing',
      action: 'create',
      description: 'Create invoices and bills',
      category: 'financial',
    },
    {
      resource: 'billing',
      action: 'read',
      description: 'View billing information',
      category: 'financial',
    },
    {
      resource: 'billing',
      action: 'update',
      description: 'Update billing details',
      category: 'financial',
    },
    {
      resource: 'billing',
      action: 'delete',
      description: 'Delete billing records',
      category: 'financial',
    },
    {
      resource: 'billing',
      action: 'payments',
      description: 'Process and manage payments',
      category: 'financial',
    },
    {
      resource: 'billing',
      action: 'manage',
      description: 'Full billing management access',
      category: 'financial',
    },

    // Insurance Claims - Financial
    {
      resource: 'claims',
      action: 'create',
      description: 'Submit insurance claims',
      category: 'financial',
    },
    {
      resource: 'claims',
      action: 'read',
      description: 'View insurance claims',
      category: 'financial',
    },
    {
      resource: 'claims',
      action: 'update',
      description: 'Update claim information',
      category: 'financial',
    },
    {
      resource: 'claims',
      action: 'delete',
      description: 'Delete claim records',
      category: 'financial',
    },
    {
      resource: 'claims',
      action: 'manage',
      description: 'Full claims management access',
      category: 'financial',
    },

    // Medical Records - Clinical
    {
      resource: 'records',
      action: 'create',
      description: 'Create medical records and documents',
      category: 'clinical',
    },
    {
      resource: 'records',
      action: 'read',
      description: 'View medical records',
      category: 'clinical',
    },
    {
      resource: 'records',
      action: 'update',
      description: 'Update medical records',
      category: 'clinical',
    },
    {
      resource: 'records',
      action: 'delete',
      description: 'Delete medical records',
      category: 'clinical',
    },
    {
      resource: 'records',
      action: 'manage',
      description: 'Full medical records access',
      category: 'clinical',
    },

    // Compliance - Compliance
    {
      resource: 'compliance',
      action: 'read',
      description: 'View compliance reports',
      category: 'compliance',
    },
    {
      resource: 'compliance',
      action: 'verify',
      description: 'Verify compliance requirements',
      category: 'compliance',
    },
    {
      resource: 'compliance',
      action: 'manage',
      description: 'Full compliance management access',
      category: 'compliance',
    },

    // Analytics - Administrative
    {
      resource: 'analytics',
      action: 'read',
      description: 'View analytics and reports',
      category: 'administrative',
    },
    {
      resource: 'analytics',
      action: 'manage',
      description: 'Full analytics access including exports',
      category: 'administrative',
    },

    // Settings - Administrative
    {
      resource: 'settings',
      action: 'read',
      description: 'View system settings',
      category: 'administrative',
    },
    {
      resource: 'settings',
      action: 'update',
      description: 'Update system settings',
      category: 'administrative',
    },
    {
      resource: 'settings',
      action: 'manage',
      description: 'Full system settings management',
      category: 'administrative',
    },

    // Audit Logs - Compliance
    {
      resource: 'audit',
      action: 'read',
      description: 'View audit logs and history',
      category: 'compliance',
    },
    {
      resource: 'audit',
      action: 'manage',
      description: 'Full audit log management',
      category: 'compliance',
    },
  ];

  const savedPermissions: Permission[] = [];

  for (const permData of permissions) {
    const code = `${permData.resource}.${permData.action}`;

    // Check if permission already exists
    let permission = await permissionRepository.findOne({
      where: { code },
    });

    if (!permission) {
      permission = permissionRepository.create({
        ...permData,
        code,
      });
      permission = await permissionRepository.save(permission);
      console.log(`  ✓ Created permission: ${code}`);
    } else {
      console.log(`  → Permission already exists: ${code}`);
    }

    savedPermissions.push(permission);
  }

  return savedPermissions;
};
