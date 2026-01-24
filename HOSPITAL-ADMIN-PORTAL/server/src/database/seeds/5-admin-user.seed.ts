import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserStatus } from '../../modules/users/entities/user.entity';
import { Role } from '../../modules/roles/entities/role.entity';

export const adminUserSeed = async (dataSource: DataSource): Promise<User> => {
  const userRepository = dataSource.getRepository(User);
  const roleRepository = dataSource.getRepository(Role);

  // Get super_admin role
  const superAdminRole = await roleRepository.findOne({
    where: { name: 'super_admin' },
  });

  if (!superAdminRole) {
    throw new Error('Super admin role not found. Please run roles seeder first.');
  }

  // Check if admin user already exists
  let adminUser = await userRepository.findOne({
    where: { email: 'admin@carebrew.com' },
  });

  if (adminUser) {
    console.log('  → Admin user already exists: admin@carebrew.com');
    return adminUser;
  }

  // Hash password
  const hashedPassword = await bcrypt.hash('Admin@123', 10);

  // Create admin user
  adminUser = userRepository.create({
    firstName: 'System',
    lastName: 'Administrator',
    email: 'admin@carebrew.com',
    phone: '+1-234-567-8900',
    password: hashedPassword,
    employeeId: 'EMP-2026-000001',
    department: 'Administration',
    designation: 'System Administrator',
    roleId: superAdminRole.id,
    dateOfJoining: new Date('2026-01-01'),
    experienceYears: 10,
    qualifications: [
      'Master of Hospital Administration (MHA)',
      'Bachelor of Medicine, Bachelor of Surgery (MBBS)',
      'Healthcare Management Certification',
    ],
    status: UserStatus.ACTIVE,
    emailVerified: true,
    phoneVerified: true,
    twoFactorEnabled: false,
    emailNotifications: true,
    smsNotifications: true,
    preferredLanguage: 'en',
    timezone: 'America/New_York',
  });

  adminUser = await userRepository.save(adminUser);

  console.log('  ✓ Created admin user: admin@carebrew.com');
  console.log('  ℹ Default credentials:');
  console.log('    Email: admin@carebrew.com');
  console.log('    Password: Admin@123');

  return adminUser;
};
