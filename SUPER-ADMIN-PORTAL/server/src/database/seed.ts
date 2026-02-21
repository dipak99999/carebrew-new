import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { AdminUser } from '../modules/auth/entities/admin-user.entity';
import { Specialty } from '../modules/content/entities/specialty.entity';
import { Accreditation } from '../modules/content/entities/accreditation.entity';
import { SystemSetting } from '../modules/settings/entities/system-setting.entity';
import { EmailTemplate } from '../modules/settings/entities/email-template.entity';
import { AuditLog } from '../modules/audit/entities/audit-log.entity';
import { AdminSession } from '../modules/audit/entities/admin-session.entity';
import { RolePermission } from '../modules/roles/entities/role-permission.entity';

const dataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || 'Nidhi@12389',
  database: process.env.DB_DATABASE || 'carebrew_super_admin',
  entities: [AdminUser, Specialty, Accreditation, SystemSetting, EmailTemplate, AuditLog, AdminSession, RolePermission],
  synchronize: true,
  logging: true,
  charset: 'utf8mb4',
});

async function seed() {
  console.log('Connecting to database...');
  await dataSource.initialize();
  console.log('Database connected.');

  // 1. Seed Super Admin User
  const adminRepo = dataSource.getRepository(AdminUser);
  const existingAdmin = await adminRepo.findOne({ where: { email: 'superadmin@carebrew.com' } });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('SuperAdmin@123', 12);
    const admin = adminRepo.create({
      types: ['super_admin'],
      firstName: 'Super',
      lastName: 'Admin',
      email: 'superadmin@carebrew.com',
      password: hashedPassword,
      phone: '+1000000000',
      role: 'super_admin' as any,
      status: 'active' as any,
      emailVerified: true,
      mustChangePassword: false,
    });
    await adminRepo.save(admin);
    console.log('Super Admin user created: superadmin@carebrew.com / SuperAdmin@123');
  } else {
    console.log('Super Admin already exists, skipping.');
  }

  // 2. Seed Specialties
  const specialtyRepo = dataSource.getRepository(Specialty);
  const specialties = [
    { name: 'Cardiology', slug: 'cardiology', description: 'Heart and cardiovascular system', icon: 'heart', displayOrder: 1 },
    { name: 'Neurology', slug: 'neurology', description: 'Brain and nervous system', icon: 'brain', displayOrder: 2 },
    { name: 'Orthopedics', slug: 'orthopedics', description: 'Bones, joints and muscles', icon: 'bone', displayOrder: 3 },
    { name: 'Oncology', slug: 'oncology', description: 'Cancer treatment and management', icon: 'ribbon', displayOrder: 4 },
    { name: 'Dermatology', slug: 'dermatology', description: 'Skin, hair and nail conditions', icon: 'sparkles', displayOrder: 5 },
    { name: 'Ophthalmology', slug: 'ophthalmology', description: 'Eye and vision care', icon: 'eye', displayOrder: 6 },
    { name: 'Pediatrics', slug: 'pediatrics', description: 'Children and adolescent healthcare', icon: 'baby', displayOrder: 7 },
    { name: 'Gastroenterology', slug: 'gastroenterology', description: 'Digestive system disorders', icon: 'stethoscope', displayOrder: 8 },
    { name: 'Pulmonology', slug: 'pulmonology', description: 'Lung and respiratory system', icon: 'wind', displayOrder: 9 },
    { name: 'Endocrinology', slug: 'endocrinology', description: 'Hormonal and metabolic disorders', icon: 'pill', displayOrder: 10 },
    { name: 'Urology', slug: 'urology', description: 'Urinary tract and male reproductive system', icon: 'stethoscope', displayOrder: 11 },
    { name: 'Nephrology', slug: 'nephrology', description: 'Kidney diseases and disorders', icon: 'droplet', displayOrder: 12 },
    { name: 'Dentistry', slug: 'dentistry', description: 'Dental and oral health', icon: 'smile', displayOrder: 13 },
    { name: 'Psychiatry', slug: 'psychiatry', description: 'Mental health and behavioral disorders', icon: 'brain', displayOrder: 14 },
    { name: 'General Surgery', slug: 'general-surgery', description: 'Surgical procedures and operations', icon: 'scissors', displayOrder: 15 },
  ];

  for (const spec of specialties) {
    const exists = await specialtyRepo.findOne({ where: { slug: spec.slug } });
    if (!exists) {
      await specialtyRepo.save(specialtyRepo.create({ ...spec, isActive: true }));
      console.log(`Specialty created: ${spec.name}`);
    }
  }

  // 3. Seed Accreditations
  const accreditationRepo = dataSource.getRepository(Accreditation);
  const accreditations = [
    { name: 'Joint Commission International', code: 'JCI', description: 'Global healthcare quality and patient safety accreditation', issuingOrganization: 'Joint Commission International', displayOrder: 1 },
    { name: 'National Accreditation Board for Hospitals', code: 'NABH', description: 'Indian healthcare facility quality certification', issuingOrganization: 'Quality Council of India', displayOrder: 2 },
    { name: 'ISO 9001:2015', code: 'ISO-9001', description: 'Quality management system international standard', issuingOrganization: 'International Organization for Standardization', displayOrder: 3 },
    { name: 'ISO 15189', code: 'ISO-15189', description: 'Medical laboratories quality and competence standard', issuingOrganization: 'International Organization for Standardization', displayOrder: 4 },
    { name: 'ACHSI', code: 'ACHSI', description: 'Australian Council on Healthcare Standards International', issuingOrganization: 'ACHSI', displayOrder: 5 },
    { name: 'TEMOS', code: 'TEMOS', description: 'Quality in International Patient Care certification', issuingOrganization: 'TEMOS International', displayOrder: 6 },
    { name: 'GHA', code: 'GHA', description: 'Global Healthcare Accreditation for medical travel', issuingOrganization: 'Global Healthcare Accreditation', displayOrder: 7 },
  ];

  for (const acc of accreditations) {
    const exists = await accreditationRepo.findOne({ where: { code: acc.code } });
    if (!exists) {
      await accreditationRepo.save(accreditationRepo.create({ ...acc, isActive: true }));
      console.log(`Accreditation created: ${acc.name}`);
    }
  }

  // 4. Seed System Settings
  const settingRepo = dataSource.getRepository(SystemSetting);
  const settings = [
    { key: 'MAX_LOGIN_ATTEMPTS', value: '5', description: 'Maximum failed login attempts before lockout', dataType: 'number' },
    { key: 'LOCKOUT_DURATION', value: '900', description: 'Account lockout duration in seconds', dataType: 'number' },
    { key: 'OTP_EXPIRY', value: '600', description: 'OTP expiration time in seconds', dataType: 'number' },
    { key: 'SESSION_TIMEOUT', value: '3600', description: 'Session timeout in seconds', dataType: 'number' },
    { key: 'PASSWORD_MIN_LENGTH', value: '8', description: 'Minimum password length', dataType: 'number' },
    { key: 'REQUIRE_2FA', value: 'false', description: 'Require two-factor authentication for all admins', dataType: 'boolean' },
    { key: 'MAINTENANCE_MODE', value: 'false', description: 'Enable maintenance mode across all portals', dataType: 'boolean' },
    { key: 'ALLOW_REGISTRATION', value: 'true', description: 'Allow new user registrations', dataType: 'boolean' },
    { key: 'DEFAULT_LANGUAGE', value: 'en', description: 'Default system language', dataType: 'string' },
    { key: 'PLATFORM_NAME', value: 'CareBrew', description: 'Platform display name', dataType: 'string' },
    { key: 'SUPPORT_EMAIL', value: 'support@carebrew.com', description: 'Platform support email address', dataType: 'string' },
  ];

  for (const setting of settings) {
    const exists = await settingRepo.findOne({ where: { key: setting.key } });
    if (!exists) {
      await settingRepo.save(settingRepo.create({ ...setting, isPublic: false }));
      console.log(`Setting created: ${setting.key}`);
    }
  }

  // 5. Seed Email Templates
  const templateRepo = dataSource.getRepository(EmailTemplate);
  const templates = [
    {
      code: 'WELCOME',
      name: 'Welcome Email',
      subject: 'Welcome to {{platformName}}!',
      body: '<h1>Welcome, {{firstName}}!</h1><p>Your account has been created on {{portalName}}.</p><p>You can now login at <a href="{{loginUrl}}">{{loginUrl}}</a></p><p>Best regards,<br/>The {{platformName}} Team</p>',
      category: 'onboarding',
      variables: ['firstName', 'platformName', 'portalName', 'loginUrl'],
    },
    {
      code: 'OTP_LOGIN',
      name: 'OTP Login Code',
      subject: 'Your Login OTP - {{platformName}}',
      body: '<h1>Hello, {{firstName}}</h1><p>Your one-time login code is:</p><h2 style="text-align:center;font-size:32px;letter-spacing:8px;">{{otp}}</h2><p>This code expires in {{expiryMinutes}} minutes.</p><p>If you did not request this, please ignore this email.</p>',
      category: 'authentication',
      variables: ['firstName', 'otp', 'expiryMinutes', 'platformName'],
    },
    {
      code: 'PASSWORD_RESET',
      name: 'Password Reset',
      subject: 'Reset Your Password - {{platformName}}',
      body: '<h1>Password Reset Request</h1><p>Hello {{firstName}},</p><p>Click below to reset your password:</p><p><a href="{{resetUrl}}">Reset Password</a></p><p>This link expires in {{expiryMinutes}} minutes.</p>',
      category: 'authentication',
      variables: ['firstName', 'resetUrl', 'expiryMinutes', 'platformName'],
    },
    {
      code: 'PROVIDER_APPROVED',
      name: 'Provider Approved',
      subject: 'Your Registration Has Been Approved - {{platformName}}',
      body: '<h1>Congratulations, {{firstName}}!</h1><p>Your registration as a {{providerType}} has been approved.</p><p>You can now access all platform features at <a href="{{portalUrl}}">{{portalUrl}}</a></p>',
      category: 'provider',
      variables: ['firstName', 'providerType', 'portalUrl', 'platformName'],
    },
    {
      code: 'PROVIDER_REJECTED',
      name: 'Provider Rejected',
      subject: 'Registration Update - {{platformName}}',
      body: '<h1>Hello, {{firstName}}</h1><p>Unfortunately, your registration as a {{providerType}} was not approved.</p><p><strong>Reason:</strong> {{reason}}</p><p>You may reapply after addressing the concerns.</p>',
      category: 'provider',
      variables: ['firstName', 'providerType', 'reason', 'platformName'],
    },
  ];

  for (const tpl of templates) {
    const exists = await templateRepo.findOne({ where: { code: tpl.code } });
    if (!exists) {
      await templateRepo.save(templateRepo.create({ ...tpl, isActive: true }));
      console.log(`Email template created: ${tpl.name}`);
    }
  }

  console.log('\nSeed completed successfully!');
  await dataSource.destroy();
  process.exit(0);
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
