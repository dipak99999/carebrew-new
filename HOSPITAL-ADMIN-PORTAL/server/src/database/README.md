# Database Seeding System

This directory contains the database seeding system for the Hospital Admin Portal. The seeder creates default data including roles, permissions, a hospital record, and an admin user.

## Directory Structure

```
database/
├── seeds/
│   ├── 1-roles.seed.ts              # Default roles
│   ├── 2-permissions.seed.ts        # System permissions
│   ├── 3-role-permissions.seed.ts   # Role-permission mappings
│   ├── 4-hospital.seed.ts           # Default hospital record
│   └── 5-admin-user.seed.ts         # Default admin user
├── seed.ts                          # Main seeder orchestrator
└── README.md                        # This file
```

## Prerequisites

1. Ensure your database is created and accessible
2. Update the `.env` file with correct database credentials
3. Run database migrations (if any) before seeding

## Usage

### Normal Seeding (Idempotent)

Run the seeder without clearing existing data. This is safe to run multiple times as it checks for existing records before inserting.

```bash
npm run seed
```

### Refresh Seeding (Clears Data)

Run the seeder with the `--refresh` flag to clear existing data before seeding. **Warning: This will delete all data in the specified tables.**

```bash
npm run seed:refresh
```

## What Gets Seeded

### 1. Roles (6 system roles)

| Role | Level | Description |
|------|-------|-------------|
| super_admin | 1 | Full system access including critical settings |
| admin | 2 | Administrative access without critical system settings |
| doctor | 3 | Medical professional access to patient care and treatments |
| finance | 3 | Financial operations including billing and claims |
| nurse | 4 | Nursing staff with patient care access |
| receptionist | 5 | Front desk operations and patient registration |

### 2. Permissions (60+ permissions)

Permissions are organized by category:

- **Clinical**: Patient management, treatments, medical records
- **Administrative**: Users, roles, doctors, analytics, settings
- **Financial**: Billing, invoices, insurance claims, payments
- **Compliance**: Compliance verification, audit logs

Permission format: `resource.action` (e.g., `patients.create`, `billing.payments`)

### 3. Role-Permission Mappings

Each role is assigned appropriate permissions based on their responsibilities:

- **super_admin**: All permissions
- **admin**: All except critical system settings
- **doctor**: Clinical permissions (patients, treatments, records)
- **finance**: Financial permissions (billing, claims, payments)
- **nurse**: Basic patient care and record viewing
- **receptionist**: Patient registration and basic viewing

### 4. Hospital Record

Creates a default hospital record for "CareBrew Medical Center" with:
- Contact information
- Address details
- Departments and specializations
- Facilities and accreditations
- Working hours (24/7)
- System settings

### 5. Admin User

Creates a default super admin user with:

**Credentials:**
- Email: `admin@carebrew.com`
- Password: `Admin@123`
- Employee ID: `EMP-2026-000001`
- Role: Super Administrator

**⚠️ Important:** Change this password immediately after first login!

## Seeder Features

### Idempotent Operations

All seeders check if records already exist before creating them, making it safe to run multiple times without duplicating data.

### Colored Output

The seeder provides colorful terminal output for easy reading:
- ✓ Green checkmarks for successful operations
- → Yellow arrows for existing records
- ℹ Blue info messages
- ✗ Red errors for failures

### Error Handling

- Validates dependencies (e.g., roles must exist before creating users)
- Graceful error messages
- Automatic database connection cleanup
- Exit codes for CI/CD integration

### Refresh Mode

Use the `--refresh` flag to:
1. Disable foreign key checks
2. Truncate all seeded tables
3. Re-enable foreign key checks
4. Run all seeders fresh

**Tables cleared in refresh mode:**
- role_permissions
- users
- permissions
- roles
- hospitals

## Adding New Seeders

To add a new seeder:

1. Create a new file in `seeds/` with numbering (e.g., `6-new-seeder.seed.ts`)
2. Export an async function that accepts `DataSource`
3. Implement idempotent logic (check before insert)
4. Add console logs for feedback
5. Import and call in `seed.ts`

Example:

```typescript
import { DataSource } from 'typeorm';
import { YourEntity } from '../../modules/your-module/entities/your.entity';

export const yourSeed = async (dataSource: DataSource): Promise<void> => {
  const repository = dataSource.getRepository(YourEntity);

  // Check if exists
  let entity = await repository.findOne({ where: { name: 'default' } });

  if (!entity) {
    entity = repository.create({ name: 'default' });
    await repository.save(entity);
    console.log('  ✓ Created entity');
  } else {
    console.log('  → Entity already exists');
  }
};
```

## Troubleshooting

### Connection Issues

If you encounter database connection errors:

1. Verify `.env` file exists and has correct values
2. Ensure database server is running
3. Check database name, username, and password
4. Verify MySQL port (default: 3306)

### Permission Errors

If seeding fails due to permission errors:

1. Ensure database user has sufficient privileges
2. Check foreign key constraints
3. Verify table existence (run migrations first)

### Duplicate Errors

If you see duplicate key errors:

1. Use `npm run seed:refresh` to clear and reseed
2. Or manually clean up specific tables
3. Check for unique constraint violations

## Security Notes

1. **Change default password**: The admin password `Admin@123` should be changed immediately
2. **Protect credentials**: Keep `.env` file secure and never commit it
3. **Production seeding**: Be cautious when seeding in production environments
4. **Backup first**: Always backup production data before running `--refresh`

## Database Schema

The seeder expects the following tables to exist:

- `roles` - User roles
- `permissions` - System permissions
- `role_permissions` - Role-permission mappings
- `users` - System users
- `hospitals` - Hospital information

Ensure migrations have been run before seeding.

## CI/CD Integration

The seeder can be integrated into CI/CD pipelines:

```bash
# In your deployment script
npm install
npm run seed  # Safe for production (idempotent)
```

For development/staging environments:

```bash
npm run seed:refresh  # Clears and reseeds
```

## Support

For issues or questions about the seeding system, please contact the development team or create an issue in the project repository.
