import { DataSource } from 'typeorm';
import { Role } from '../../modules/roles/entities/role.entity';

export const rolesSeed = async (dataSource: DataSource): Promise<Role[]> => {
  const roleRepository = dataSource.getRepository(Role);

  const roles = [
    {
      name: 'super_admin',
      displayName: 'Super Administrator',
      description: 'Full system access with all permissions including system settings',
      isSystemRole: true,
      level: 1,
    },
    {
      name: 'admin',
      displayName: 'Administrator',
      description: 'Administrative access with most permissions except critical system settings',
      isSystemRole: true,
      level: 2,
    },
    {
      name: 'doctor',
      displayName: 'Doctor',
      description: 'Medical professional with access to patient care, treatments, and medical records',
      isSystemRole: true,
      level: 3,
    },
    {
      name: 'finance',
      displayName: 'Finance Manager',
      description: 'Financial operations including billing, invoices, and insurance claims',
      isSystemRole: true,
      level: 3,
    },
    {
      name: 'nurse',
      displayName: 'Nurse',
      description: 'Nursing staff with access to patient care and basic medical records',
      isSystemRole: true,
      level: 4,
    },
    {
      name: 'receptionist',
      displayName: 'Receptionist',
      description: 'Front desk operations including patient registration and appointments',
      isSystemRole: true,
      level: 5,
    },
  ];

  const savedRoles: Role[] = [];

  for (const roleData of roles) {
    // Check if role already exists
    let role = await roleRepository.findOne({
      where: { name: roleData.name },
    });

    if (!role) {
      role = roleRepository.create(roleData);
      role = await roleRepository.save(role);
      console.log(`  ✓ Created role: ${roleData.displayName}`);
    } else {
      console.log(`  → Role already exists: ${roleData.displayName}`);
    }

    savedRoles.push(role);
  }

  return savedRoles;
};
