/**
 * Seed file for initializing default roles and permissions
 *
 * This file contains default roles and permissions for the Hospital Admin Portal.
 * Use this to populate the database with initial RBAC configuration.
 *
 * Usage:
 * 1. Import this in your seeding logic
 * 2. Call the seed functions with the appropriate services
 */

import { CreateRoleDto } from '../dto/create-role.dto';
import { CreatePermissionDto } from '../dto/create-permission.dto';

/**
 * Default system roles
 */
export const defaultRoles: CreateRoleDto[] = [
  {
    name: 'super_admin',
    displayName: 'Super Administrator',
    description: 'Full system access with all permissions',
    level: 1,
  },
  {
    name: 'admin',
    displayName: 'Administrator',
    description: 'Administrative access for hospital operations',
    level: 2,
  },
  {
    name: 'doctor',
    displayName: 'Doctor',
    description: 'Medical professional with clinical access',
    level: 3,
  },
  {
    name: 'nurse',
    displayName: 'Nurse',
    description: 'Healthcare professional responsible for patient care',
    level: 4,
  },
  {
    name: 'receptionist',
    displayName: 'Receptionist',
    description: 'Front desk staff managing appointments and patient registration',
    level: 5,
  },
  {
    name: 'billing_staff',
    displayName: 'Billing Staff',
    description: 'Financial staff managing billing and payments',
    level: 5,
  },
  {
    name: 'pharmacist',
    displayName: 'Pharmacist',
    description: 'Pharmacy professional managing medications',
    level: 4,
  },
  {
    name: 'lab_technician',
    displayName: 'Lab Technician',
    description: 'Laboratory staff managing tests and results',
    level: 5,
  },
];

/**
 * Default permissions organized by category
 */
export const defaultPermissions: CreatePermissionDto[] = [
  // CLINICAL PERMISSIONS
  {
    resource: 'patients',
    action: 'create',
    description: 'Create new patient records',
    category: 'clinical',
  },
  {
    resource: 'patients',
    action: 'read',
    description: 'View patient records',
    category: 'clinical',
  },
  {
    resource: 'patients',
    action: 'update',
    description: 'Update patient records',
    category: 'clinical',
  },
  {
    resource: 'patients',
    action: 'delete',
    description: 'Delete patient records',
    category: 'clinical',
  },
  {
    resource: 'appointments',
    action: 'create',
    description: 'Schedule new appointments',
    category: 'clinical',
  },
  {
    resource: 'appointments',
    action: 'read',
    description: 'View appointments',
    category: 'clinical',
  },
  {
    resource: 'appointments',
    action: 'update',
    description: 'Update appointments',
    category: 'clinical',
  },
  {
    resource: 'appointments',
    action: 'delete',
    description: 'Cancel appointments',
    category: 'clinical',
  },
  {
    resource: 'treatments',
    action: 'create',
    description: 'Create treatment records',
    category: 'clinical',
  },
  {
    resource: 'treatments',
    action: 'read',
    description: 'View treatment records',
    category: 'clinical',
  },
  {
    resource: 'treatments',
    action: 'update',
    description: 'Update treatment records',
    category: 'clinical',
  },
  {
    resource: 'treatments',
    action: 'approve',
    description: 'Approve treatment plans',
    category: 'clinical',
  },
  {
    resource: 'prescriptions',
    action: 'create',
    description: 'Create prescriptions',
    category: 'clinical',
  },
  {
    resource: 'prescriptions',
    action: 'read',
    description: 'View prescriptions',
    category: 'clinical',
  },
  {
    resource: 'prescriptions',
    action: 'update',
    description: 'Update prescriptions',
    category: 'clinical',
  },
  {
    resource: 'prescriptions',
    action: 'dispense',
    description: 'Dispense medications',
    category: 'clinical',
  },
  {
    resource: 'lab_results',
    action: 'create',
    description: 'Create lab results',
    category: 'clinical',
  },
  {
    resource: 'lab_results',
    action: 'read',
    description: 'View lab results',
    category: 'clinical',
  },
  {
    resource: 'lab_results',
    action: 'update',
    description: 'Update lab results',
    category: 'clinical',
  },
  {
    resource: 'lab_results',
    action: 'approve',
    description: 'Approve lab results',
    category: 'clinical',
  },
  {
    resource: 'medical_records',
    action: 'read',
    description: 'View medical records',
    category: 'clinical',
  },
  {
    resource: 'medical_records',
    action: 'update',
    description: 'Update medical records',
    category: 'clinical',
  },

  // ADMINISTRATIVE PERMISSIONS
  {
    resource: 'users',
    action: 'create',
    description: 'Create user accounts',
    category: 'administrative',
  },
  {
    resource: 'users',
    action: 'read',
    description: 'View user accounts',
    category: 'administrative',
  },
  {
    resource: 'users',
    action: 'update',
    description: 'Update user accounts',
    category: 'administrative',
  },
  {
    resource: 'users',
    action: 'delete',
    description: 'Delete user accounts',
    category: 'administrative',
  },
  {
    resource: 'roles',
    action: 'create',
    description: 'Create roles',
    category: 'administrative',
  },
  {
    resource: 'roles',
    action: 'read',
    description: 'View roles',
    category: 'administrative',
  },
  {
    resource: 'roles',
    action: 'update',
    description: 'Update roles',
    category: 'administrative',
  },
  {
    resource: 'roles',
    action: 'delete',
    description: 'Delete roles',
    category: 'administrative',
  },
  {
    resource: 'permissions',
    action: 'create',
    description: 'Create permissions',
    category: 'administrative',
  },
  {
    resource: 'permissions',
    action: 'read',
    description: 'View permissions',
    category: 'administrative',
  },
  {
    resource: 'permissions',
    action: 'delete',
    description: 'Delete permissions',
    category: 'administrative',
  },
  {
    resource: 'departments',
    action: 'create',
    description: 'Create departments',
    category: 'administrative',
  },
  {
    resource: 'departments',
    action: 'read',
    description: 'View departments',
    category: 'administrative',
  },
  {
    resource: 'departments',
    action: 'update',
    description: 'Update departments',
    category: 'administrative',
  },
  {
    resource: 'departments',
    action: 'delete',
    description: 'Delete departments',
    category: 'administrative',
  },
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

  // FINANCIAL PERMISSIONS
  {
    resource: 'invoices',
    action: 'create',
    description: 'Create invoices',
    category: 'financial',
  },
  {
    resource: 'invoices',
    action: 'read',
    description: 'View invoices',
    category: 'financial',
  },
  {
    resource: 'invoices',
    action: 'update',
    description: 'Update invoices',
    category: 'financial',
  },
  {
    resource: 'invoices',
    action: 'delete',
    description: 'Delete invoices',
    category: 'financial',
  },
  {
    resource: 'invoices',
    action: 'approve',
    description: 'Approve invoices',
    category: 'financial',
  },
  {
    resource: 'payments',
    action: 'create',
    description: 'Process payments',
    category: 'financial',
  },
  {
    resource: 'payments',
    action: 'read',
    description: 'View payments',
    category: 'financial',
  },
  {
    resource: 'payments',
    action: 'refund',
    description: 'Process refunds',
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
    description: 'Update billing information',
    category: 'financial',
  },

  // COMPLIANCE PERMISSIONS
  {
    resource: 'reports',
    action: 'read',
    description: 'View reports',
    category: 'compliance',
  },
  {
    resource: 'reports',
    action: 'generate',
    description: 'Generate reports',
    category: 'compliance',
  },
  {
    resource: 'reports',
    action: 'export',
    description: 'Export reports',
    category: 'compliance',
  },
  {
    resource: 'audit_logs',
    action: 'read',
    description: 'View audit logs',
    category: 'compliance',
  },
  {
    resource: 'compliance',
    action: 'read',
    description: 'View compliance data',
    category: 'compliance',
  },
  {
    resource: 'compliance',
    action: 'manage',
    description: 'Manage compliance settings',
    category: 'compliance',
  },
];

/**
 * Role-Permission mapping
 * Maps role names to their permission codes
 */
export const rolePermissionMapping: { [roleName: string]: string[] } = {
  super_admin: [
    // Super admin has all permissions
    'patients.*',
    'appointments.*',
    'treatments.*',
    'prescriptions.*',
    'lab_results.*',
    'medical_records.*',
    'users.*',
    'roles.*',
    'permissions.*',
    'departments.*',
    'settings.*',
    'invoices.*',
    'payments.*',
    'billing.*',
    'reports.*',
    'audit_logs.*',
    'compliance.*',
  ],
  admin: [
    // Admin has most permissions except system configuration
    'patients.create',
    'patients.read',
    'patients.update',
    'appointments.create',
    'appointments.read',
    'appointments.update',
    'appointments.delete',
    'treatments.read',
    'treatments.approve',
    'users.create',
    'users.read',
    'users.update',
    'departments.create',
    'departments.read',
    'departments.update',
    'departments.delete',
    'settings.read',
    'invoices.read',
    'invoices.approve',
    'payments.read',
    'billing.read',
    'reports.read',
    'reports.generate',
    'audit_logs.read',
  ],
  doctor: [
    'patients.create',
    'patients.read',
    'patients.update',
    'appointments.read',
    'appointments.update',
    'treatments.create',
    'treatments.read',
    'treatments.update',
    'treatments.approve',
    'prescriptions.create',
    'prescriptions.read',
    'prescriptions.update',
    'lab_results.read',
    'lab_results.approve',
    'medical_records.read',
    'medical_records.update',
    'reports.read',
  ],
  nurse: [
    'patients.read',
    'patients.update',
    'appointments.read',
    'treatments.read',
    'treatments.update',
    'prescriptions.read',
    'lab_results.read',
    'lab_results.create',
    'medical_records.read',
    'medical_records.update',
  ],
  receptionist: [
    'patients.create',
    'patients.read',
    'patients.update',
    'appointments.create',
    'appointments.read',
    'appointments.update',
    'appointments.delete',
    'billing.read',
  ],
  billing_staff: [
    'patients.read',
    'invoices.create',
    'invoices.read',
    'invoices.update',
    'payments.create',
    'payments.read',
    'billing.read',
    'billing.update',
    'reports.read',
  ],
  pharmacist: [
    'patients.read',
    'prescriptions.read',
    'prescriptions.dispense',
    'medical_records.read',
  ],
  lab_technician: [
    'patients.read',
    'lab_results.create',
    'lab_results.read',
    'lab_results.update',
  ],
};

/**
 * Helper function to seed roles
 */
export async function seedRoles(rolesService: any): Promise<void> {
  console.log('Seeding roles...');

  for (const roleDto of defaultRoles) {
    try {
      const role = await rolesService.create(roleDto);
      console.log(`✓ Created role: ${role.displayName}`);

      // Mark system roles
      if (['super_admin', 'admin', 'doctor', 'nurse'].includes(role.name)) {
        role.isSystemRole = true;
        await rolesService.update(role.id, { isSystemRole: true } as any);
      }
    } catch (error) {
      console.log(`⨯ Role already exists: ${roleDto.displayName}`);
    }
  }
}

/**
 * Helper function to seed permissions
 */
export async function seedPermissions(permissionsService: any): Promise<void> {
  console.log('Seeding permissions...');

  const createdPermissions = await permissionsService.createBulk(defaultPermissions);
  console.log(`✓ Created ${createdPermissions.length} permissions`);
}

/**
 * Helper function to assign permissions to roles
 */
export async function assignDefaultPermissions(
  rolesService: any,
  permissionsService: any,
): Promise<void> {
  console.log('Assigning permissions to roles...');

  const allRoles = await rolesService.findAllRoles();
  const allPermissions = await permissionsService.findAllPermissions();

  for (const role of allRoles) {
    const permissionCodes = rolePermissionMapping[role.name] || [];

    const permissionIds: string[] = [];

    for (const code of permissionCodes) {
      if (code.endsWith('.*')) {
        // Wildcard - assign all permissions for this resource
        const resource = code.replace('.*', '');
        const matchingPermissions = allPermissions.filter(
          (p: any) => p.resource === resource,
        );
        permissionIds.push(...matchingPermissions.map((p: any) => p.id));
      } else {
        // Exact match
        const permission = allPermissions.find((p: any) => p.code === code);
        if (permission) {
          permissionIds.push(permission.id);
        }
      }
    }

    if (permissionIds.length > 0) {
      try {
        await rolesService.assignPermissions(role.id, permissionIds);
        console.log(`✓ Assigned ${permissionIds.length} permissions to ${role.displayName}`);
      } catch (error) {
        console.log(`⨯ Error assigning permissions to ${role.displayName}`);
      }
    }
  }
}

/**
 * Main seeding function
 */
export async function seedRolesAndPermissions(
  rolesService: any,
  permissionsService: any,
): Promise<void> {
  console.log('=== Starting RBAC Seed ===');

  await seedRoles(rolesService);
  await seedPermissions(permissionsService);
  await assignDefaultPermissions(rolesService, permissionsService);

  console.log('=== RBAC Seed Complete ===');
}
