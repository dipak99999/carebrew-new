import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions } from 'typeorm';

// Import all entities - will be added as we create them
// import { User } from '../modules/users/entities/user.entity';
// import { Role } from '../modules/roles/entities/role.entity';
// import { Permission } from '../modules/roles/entities/permission.entity';
// import { RolePermission } from '../modules/roles/entities/role-permission.entity';
// import { Patient } from '../modules/patients/entities/patient.entity';
// import { Doctor } from '../modules/doctors/entities/doctor.entity';
// import { TreatmentProposal } from '../modules/treatments/entities/treatment-proposal.entity';
// import { Treatment } from '../modules/treatments/entities/treatment.entity';
// import { Invoice } from '../modules/billing/entities/invoice.entity';
// import { InsuranceClaim } from '../modules/billing/entities/insurance-claim.entity';
// import { PatientJourneyStage } from '../modules/patients/entities/patient-journey-stage.entity';
// import { MedicalHistory } from '../modules/records/entities/medical-history.entity';
// import { Document } from '../modules/records/entities/document.entity';
// import { Credential } from '../modules/compliance/entities/credential.entity';
// import { Hospital } from '../modules/settings/entities/hospital.entity';
// import { AuditLog } from '../modules/audit/entities/audit-log.entity';
// import { Notification } from '../modules/notifications/entities/notification.entity';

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
    // Entities will be added here as we create them
    // For now, use autoLoadEntities
  ],
  autoLoadEntities: true, // Automatically load entities from modules
  synchronize: true,
  logging: configService.get('DB_LOGGING') === 'true',
  timezone: 'Z',
  charset: 'utf8mb4',
  extra: {
    connectionLimit: 10,
  },
  migrations: ['dist/migrations/*{.ts,.js}'],
  migrationsRun: false, // Run migrations manually
});

// Patient Portal Database Configuration (for syncing providers)
export const patientPortalDbConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  name: 'patientPortal',
  type: 'mysql',
  host: configService.get('PATIENT_DB_HOST') || configService.get('DB_HOST'),
  port: configService.get('PATIENT_DB_PORT') || configService.get('DB_PORT'),
  username: configService.get('PATIENT_DB_USERNAME') || configService.get('DB_USERNAME'),
  password: configService.get('PATIENT_DB_PASSWORD') || configService.get('DB_PASSWORD'),
  database: configService.get('PATIENT_DB_DATABASE') || 'carebrew_patient',
  entities: [],
  synchronize: false,
  logging: false,
  timezone: 'Z',
  charset: 'utf8mb4',
});

// For CLI migrations
export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE || 'carebrew_hospital_admin',
  entities: ['src/**/*.entity{.ts,.js}'],
  synchronize: false,
  logging: process.env.DB_LOGGING === 'true',
  timezone: 'Z',
  charset: 'utf8mb4',
  migrations: ['src/migrations/*{.ts,.js}'],
} as DataSourceOptions);
