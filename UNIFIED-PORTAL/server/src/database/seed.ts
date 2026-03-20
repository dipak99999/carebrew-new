import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { rolesSeed } from './seeds/1-roles.seed';
import { permissionsSeed } from './seeds/2-permissions.seed';
import { rolePermissionsSeed } from './seeds/3-role-permissions.seed';
import { hospitalSeed } from './seeds/4-hospital.seed';
import { adminUserSeed } from './seeds/5-admin-user.seed';

// Load environment variables
dotenv.config();

// Create DataSource
const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  username: process.env.DB_USERNAME || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE || 'carebrew_hospital_admin',
  entities: ['src/**/*.entity{.ts,.js}'],
  synchronize: false,
  logging: false,
  timezone: 'Z',
  charset: 'utf8mb4',
});

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

// Helper functions for colored output
const log = {
  info: (message: string) =>
    console.log(`${colors.blue}ℹ${colors.reset} ${message}`),
  success: (message: string) =>
    console.log(`${colors.green}✓${colors.reset} ${message}`),
  warning: (message: string) =>
    console.log(`${colors.yellow}⚠${colors.reset} ${message}`),
  error: (message: string) =>
    console.log(`${colors.red}✗${colors.reset} ${message}`),
  header: (message: string) =>
    console.log(
      `\n${colors.bright}${colors.cyan}${message}${colors.reset}\n`,
    ),
};

async function clearData(dataSource: DataSource) {
  log.header('Clearing existing data...');

  try {
    // Clear in reverse order of dependencies
    await dataSource.query('SET FOREIGN_KEY_CHECKS = 0');

    const tables = [
      'role_permissions',
      'users',
      'permissions',
      'roles',
      'hospitals',
    ];

    for (const table of tables) {
      try {
        await dataSource.query(`TRUNCATE TABLE ${table}`);
        log.success(`Cleared table: ${table}`);
      } catch (error) {
        log.warning(`Could not clear table ${table}: ${error.message}`);
      }
    }

    await dataSource.query('SET FOREIGN_KEY_CHECKS = 1');
    log.success('Data cleared successfully');
  } catch (error) {
    log.error(`Error clearing data: ${error.message}`);
    throw error;
  }
}

async function runSeeders(dataSource: DataSource) {
  try {
    // 1. Seed Roles
    log.header('1/5 Seeding Roles...');
    await rolesSeed(dataSource);
    log.success('Roles seeded successfully\n');

    // 2. Seed Permissions
    log.header('2/5 Seeding Permissions...');
    await permissionsSeed(dataSource);
    log.success('Permissions seeded successfully\n');

    // 3. Seed Role-Permissions Mapping
    log.header('3/5 Seeding Role-Permission Mappings...');
    await rolePermissionsSeed(dataSource);
    log.success('Role-Permission mappings seeded successfully\n');

    // 4. Seed Hospital
    log.header('4/5 Seeding Hospital...');
    await hospitalSeed(dataSource);
    log.success('Hospital seeded successfully\n');

    // 5. Seed Admin User
    log.header('5/5 Seeding Admin User...');
    await adminUserSeed(dataSource);
    log.success('Admin user seeded successfully\n');
  } catch (error) {
    log.error(`Seeding failed: ${error.message}`);
    throw error;
  }
}

async function seed() {
  log.header('🌱 CareBrew Hospital Admin Portal - Database Seeder');

  // Check for refresh flag
  const shouldRefresh = process.argv.includes('--refresh');

  try {
    log.info('Connecting to database...');
    await AppDataSource.initialize();
    log.success('Database connected');

    // Clear data if refresh flag is set
    if (shouldRefresh) {
      log.warning('Refresh mode enabled - clearing existing data');
      await clearData(AppDataSource);
    }

    // Run seeders
    await runSeeders(AppDataSource);

    // Summary
    log.header('✓ Seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log('  • 6 default roles created');
    console.log('  • 60+ permissions created');
    console.log('  • Role-permission mappings configured');
    console.log('  • 1 hospital record created');
    console.log('  • 1 super admin user created');
    console.log('\n🔐 Default Login Credentials:');
    console.log(`  Email: ${colors.bright}admin@carebrew.com${colors.reset}`);
    console.log(`  Password: ${colors.bright}Admin@123${colors.reset}`);
    console.log(
      `\n${colors.yellow}⚠ Remember to change the default password after first login!${colors.reset}\n`,
    );
  } catch (error) {
    log.error(`Seeding failed: ${error.message}`);
    console.error(error);
    process.exit(1);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      log.info('Database connection closed');
    }
  }
}

// Run seeder
seed();
