# Database Seeding Quick Reference

## Quick Start

```bash
# Install dependencies (if not already installed)
npm install

# Run seeder (safe, idempotent)
npm run seed

# Run seeder with fresh data (clears existing data)
npm run seed:refresh
```

## Default Login Credentials

After seeding, use these credentials to log in:

```
Email:    admin@carebrew.com
Password: Admin@123
```

**⚠️ IMPORTANT:** Change this password immediately after first login!

## What Gets Created

### Roles (6)
1. **super_admin** - Full system access
2. **admin** - Administrative access
3. **doctor** - Medical professional
4. **finance** - Financial operations
5. **nurse** - Nursing staff
6. **receptionist** - Front desk

### Permissions (60+)

#### Clinical (15 permissions)
- patients: create, read, update, delete, manage
- treatments: create, read, update, delete, approve, manage
- records: create, read, update, delete, manage

#### Administrative (20 permissions)
- doctors: create, read, update, delete, manage
- users: create, read, update, delete, manage
- roles: create, read, update, delete, manage
- analytics: read, manage
- settings: read, update, manage

#### Financial (15 permissions)
- billing: create, read, update, delete, payments, manage
- claims: create, read, update, delete, manage

#### Compliance (5 permissions)
- compliance: read, verify, manage
- audit: read, manage

### Hospital Record (1)
- **CareBrew Medical Center** - Multi-specialty hospital with complete setup

### Admin User (1)
- **System Administrator** - Super admin with all permissions

## Permission Matrix

| Role | Clinical | Administrative | Financial | Compliance |
|------|----------|---------------|-----------|------------|
| super_admin | ✓ All | ✓ All | ✓ All | ✓ All |
| admin | ✓ All | ✓ Most* | ✓ All | ✓ Read |
| doctor | ✓ Most | ✗ Limited | ✗ Read only | ✗ Read only |
| finance | ✗ Read only | ✗ None | ✓ All | ✗ None |
| nurse | ✗ Limited | ✗ None | ✗ None | ✗ Read only |
| receptionist | ✗ Basic | ✗ None | ✗ Read only | ✗ None |

*Admin cannot manage critical system settings

## Seeder Execution Order

The seeders run in this specific order:

```
1. Roles (1-roles.seed.ts)
   ↓
2. Permissions (2-permissions.seed.ts)
   ↓
3. Role-Permissions (3-role-permissions.seed.ts)
   ↓
4. Hospital (4-hospital.seed.ts)
   ↓
5. Admin User (5-admin-user.seed.ts)
```

## Common Commands

```bash
# Normal seeding (adds if missing)
npm run seed

# Fresh seeding (deletes and recreates)
npm run seed:refresh

# View package.json scripts
npm run
```

## Environment Variables Required

Ensure your `.env` file contains:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=carebrew_hospital_admin
DB_SYNCHRONIZE=false
DB_LOGGING=false
```

## Expected Output

### Successful Seeding

```
🌱 CareBrew Hospital Admin Portal - Database Seeder

ℹ Connecting to database...
✓ Database connected

1/5 Seeding Roles...
  ✓ Created role: Super Administrator
  ✓ Created role: Administrator
  ...
✓ Roles seeded successfully

2/5 Seeding Permissions...
  ✓ Created permission: patients.create
  ✓ Created permission: patients.read
  ...
✓ Permissions seeded successfully

3/5 Seeding Role-Permission Mappings...
  ✓ Role "Super Administrator": 60 permissions assigned
  ...
✓ Role-Permission mappings seeded successfully

4/5 Seeding Hospital...
  ✓ Created hospital: CareBrew Medical Center
✓ Hospital seeded successfully

5/5 Seeding Admin User...
  ✓ Created admin user: admin@carebrew.com
  ℹ Default credentials:
    Email: admin@carebrew.com
    Password: Admin@123
✓ Admin user seeded successfully

✓ Seeding completed successfully!

📊 Summary:
  • 6 default roles created
  • 60+ permissions created
  • Role-permission mappings configured
  • 1 hospital record created
  • 1 super admin user created

🔐 Default Login Credentials:
  Email: admin@carebrew.com
  Password: Admin@123

⚠ Remember to change the default password after first login!

ℹ Database connection closed
```

### Already Seeded Output

```
1/5 Seeding Roles...
  → Role already exists: Super Administrator
  → Role already exists: Administrator
  ...
```

## Troubleshooting

### Problem: Database connection failed

**Solution:**
1. Check if MySQL is running
2. Verify `.env` credentials
3. Ensure database exists

```bash
# Create database if needed
mysql -u root -p
CREATE DATABASE carebrew_hospital_admin;
```

### Problem: Tables don't exist

**Solution:** Run migrations first
```bash
npm run migration:run
```

### Problem: Duplicate key error

**Solution:** Use refresh mode
```bash
npm run seed:refresh
```

### Problem: Foreign key constraint error

**Solution:**
1. Run seeders in order (they do this automatically)
2. Or refresh to clear all data
```bash
npm run seed:refresh
```

## Safety Features

✓ **Idempotent** - Safe to run multiple times
✓ **Checks existing data** - Won't duplicate records
✓ **Colored output** - Easy to read results
✓ **Error handling** - Graceful failures
✓ **Connection cleanup** - Auto-closes connections

## For Developers

### Adding New Seed Data

1. Create new seed file: `seeds/6-your-data.seed.ts`
2. Follow the pattern from existing seeders
3. Add to `seed.ts` in correct order
4. Test with `npm run seed:refresh`

### Testing Seeders

```bash
# Test fresh seeding
npm run seed:refresh

# Test idempotent seeding
npm run seed
npm run seed  # Run again to verify no duplicates
```

## Production Deployment

```bash
# Step 1: Backup database
mysqldump -u root -p carebrew_hospital_admin > backup.sql

# Step 2: Run migrations
npm run migration:run

# Step 3: Run seeder (idempotent - safe)
npm run seed

# DO NOT use seed:refresh in production!
```

## Security Checklist

- [ ] Change default admin password
- [ ] Update hospital information
- [ ] Review role permissions
- [ ] Set up proper email notifications
- [ ] Enable two-factor authentication
- [ ] Configure password policies
- [ ] Review audit logging

## Next Steps After Seeding

1. Log in with default credentials
2. Change admin password
3. Update hospital information
4. Create additional users
5. Configure system settings
6. Set up email notifications
7. Review and adjust permissions
8. Test all features

## Support

For questions or issues:
- Check the main README.md
- Review entity definitions
- Contact development team
