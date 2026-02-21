import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions } from 'typeorm';

// Import entities (will be added as we create them)
import { AdminUser } from '../modules/auth/entities/admin-user.entity';
import { AuditLog } from '../modules/audit/entities/audit-log.entity';
import { AdminSession } from '../modules/audit/entities/admin-session.entity';
import { Specialty } from '../modules/content/entities/specialty.entity';
import { Accreditation } from '../modules/content/entities/accreditation.entity';
import { SystemSetting } from '../modules/settings/entities/system-setting.entity';
import { EmailTemplate } from '../modules/settings/entities/email-template.entity';
import { RolePermission } from '../modules/roles/entities/role-permission.entity';
import { Menu } from '../modules/menus/entities/menu.entity';
import { MenuPath } from '../modules/menus/entities/menu-path.entity';
import { Invitation } from '../modules/auth/entities/invitation.entity';

// Super Admin Database Configuration
export const typeOrmConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'mysql',
  host: configService.get('DB_HOST'),
  port: configService.get('DB_PORT'),
  username: configService.get('DB_USERNAME'),
  password: configService.get('DB_PASSWORD'),
  database: configService.get('DB_DATABASE'),
  entities: [
    AdminUser,
    Invitation,
    AuditLog,
    AdminSession,
    Specialty,
    Accreditation,
    SystemSetting,
    EmailTemplate,
    RolePermission,
    Menu,
    MenuPath,
  ],
  synchronize: configService.get('DB_SYNCHRONIZE') === 'true',
  logging: configService.get('DB_LOGGING') === 'true',
  timezone: 'Z',
  charset: 'utf8mb4',
  extra: {
    connectionLimit: 10,
  },
});

// Patient Portal Database Configuration (Read-only)
export const patientPortalDbConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  name: 'patientPortal', // Named connection
  type: 'mysql',
  host: configService.get('PATIENT_DB_HOST'),
  port: configService.get('PATIENT_DB_PORT'),
  username: configService.get('PATIENT_DB_USERNAME'),
  password: configService.get('PATIENT_DB_PASSWORD'),
  database: configService.get('PATIENT_DB_DATABASE'),
  entities: [], // Will use raw queries instead
  synchronize: false, // Never sync patient portal DB
  logging: false,
  timezone: 'Z',
  charset: 'utf8mb4',
});

// For TypeORM CLI migrations
export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'carebrew_super_admin',
  entities: [
    AdminUser,
    Invitation,
    AuditLog,
    AdminSession,
    Specialty,
    Accreditation,
    SystemSetting,
    EmailTemplate,
    RolePermission,
    Menu,
    MenuPath,
  ],
  migrations: ['src/migrations/*.ts'],
  synchronize: true,
  logging: true,
} as DataSourceOptions);
