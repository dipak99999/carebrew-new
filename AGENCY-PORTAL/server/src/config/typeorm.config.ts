import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource, DataSourceOptions } from 'typeorm';

// Note: Entities will be added as modules are created
// For now, this is the configuration structure

export const typeOrmConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'mysql',
  host: configService.get('DB_HOST'),
  port: configService.get('DB_PORT'),
  username: configService.get('DB_USERNAME'),
  password: configService.get('DB_PASSWORD'),
  database: configService.get('DB_DATABASE'),
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: configService.get('DB_SYNCHRONIZE') === 'true',
  logging: configService.get('DB_LOGGING') === 'true',
  timezone: 'Z',
  charset: 'utf8mb4',
  extra: {
    connectionLimit: 10,
  },
});

// Patient Portal database configuration for cross-portal sync
export const patientPortalDbConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  name: 'patientPortal',
  type: 'mysql',
  host: configService.get('PATIENT_DB_HOST') || configService.get('DB_HOST'),
  port: parseInt(configService.get('PATIENT_DB_PORT') || configService.get('DB_PORT')),
  username: configService.get('PATIENT_DB_USERNAME') || configService.get('DB_USERNAME'),
  password: configService.get('PATIENT_DB_PASSWORD') || configService.get('DB_PASSWORD'),
  database: configService.get('PATIENT_DB_DATABASE') || 'carebrew_patient',
  entities: [],
  synchronize: false,
  logging: configService.get('DB_LOGGING') === 'true',
  timezone: 'Z',
  charset: 'utf8mb4',
});

// For CLI migrations
export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE || 'carebrew_agency',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: true,
  logging: true,
} as DataSourceOptions);
