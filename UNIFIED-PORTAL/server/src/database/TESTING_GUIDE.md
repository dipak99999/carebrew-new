# Database Seeding Testing Guide

This guide provides comprehensive testing procedures for the database seeding system.

---

## Pre-Testing Checklist

Before testing the seeders:

- [ ] MySQL server is running
- [ ] Database `carebrew_hospital_admin` exists
- [ ] `.env` file is configured with correct credentials
- [ ] Dependencies are installed (`npm install`)
- [ ] Database migrations have been run (if any)

---

## Test Suite

### Test 1: Fresh Database Seeding

**Objective**: Verify seeders work on a completely empty database.

**Steps:**

```bash
# 1. Clear all tables (if any data exists)
npm run seed:refresh

# 2. Verify output shows all records created
# Expected output should show:
# ✓ Created role: Super Administrator
# ✓ Created role: Administrator
# ... (all 6 roles)
# ✓ Created permission: patients.create
# ... (all 60+ permissions)
# ✓ Created hospital: CareBrew Medical Center
# ✓ Created admin user: admin@carebrew.com
```

**Expected Results:**
- ✓ 6 roles created
- ✓ 60+ permissions created
- ✓ 200+ role-permission mappings created
- ✓ 1 hospital created
- ✓ 1 admin user created
- ✓ Default credentials displayed
- ✓ No errors in console

**Verification Queries:**

```sql
-- Check roles
SELECT COUNT(*) FROM roles;
-- Expected: 6

-- Check permissions
SELECT COUNT(*) FROM permissions;
-- Expected: 60+

-- Check role-permissions
SELECT COUNT(*) FROM role_permissions;
-- Expected: 200+ (varies by exact permission count)

-- Check hospital
SELECT COUNT(*) FROM hospitals;
-- Expected: 1

-- Check users
SELECT COUNT(*) FROM users;
-- Expected: 1
```

---

### Test 2: Idempotent Seeding

**Objective**: Verify seeders don't create duplicates when run multiple times.

**Steps:**

```bash
# 1. Run seeder first time
npm run seed

# 2. Run seeder second time
npm run seed

# 3. Verify output shows records already exist
# Expected output should show:
# → Role already exists: Super Administrator
# → Role already exists: Administrator
# ... (all existing records)
```

**Expected Results:**
- ✓ No new records created
- ✓ All messages show "already exists"
- ✓ No duplicate key errors
- ✓ Record counts remain the same

**Verification Queries:**

```sql
-- Run after first seed
SELECT COUNT(*) as count1 FROM roles;

-- Run after second seed
SELECT COUNT(*) as count2 FROM roles;

-- Both counts should be identical: 6
```

---

### Test 3: Refresh Mode

**Objective**: Verify refresh mode clears and reseeds data.

**Steps:**

```bash
# 1. Run normal seeder
npm run seed

# 2. Manually modify some data
# Example: Update a role name or add a test user

# 3. Run refresh seeder
npm run seed:refresh

# 4. Verify all data is fresh
```

**Expected Results:**
- ✓ All tables cleared successfully
- ✓ Fresh data created
- ✓ Manual modifications removed
- ✓ Back to default state

**Verification Queries:**

```sql
-- Check that modified data is gone
SELECT * FROM roles WHERE name = 'your_modified_role';
-- Expected: 0 rows

-- Check default data exists
SELECT * FROM users WHERE email = 'admin@carebrew.com';
-- Expected: 1 row
```

---

### Test 4: Role Creation

**Objective**: Verify all 6 roles are created correctly.

**Verification Queries:**

```sql
-- Check all roles exist
SELECT name, displayName, level, isSystemRole
FROM roles
ORDER BY level;
```

**Expected Results:**

| name | displayName | level | isSystemRole |
|------|-------------|-------|--------------|
| super_admin | Super Administrator | 1 | 1 |
| admin | Administrator | 2 | 1 |
| doctor | Doctor | 3 | 1 |
| finance | Finance Manager | 3 | 1 |
| nurse | Nurse | 4 | 1 |
| receptionist | Receptionist | 5 | 1 |

**Assertions:**
- ✓ All roles have unique names
- ✓ All roles are system roles
- ✓ Levels are correct
- ✓ Display names are human-readable

---

### Test 5: Permission Creation

**Objective**: Verify all permissions are created with correct categories.

**Verification Queries:**

```sql
-- Count permissions by category
SELECT category, COUNT(*) as count
FROM permissions
GROUP BY category;
```

**Expected Results:**

| category | count |
|----------|-------|
| clinical | 15 |
| administrative | 25 |
| financial | 15 |
| compliance | 5 |

**Additional Checks:**

```sql
-- Check permission code format
SELECT code FROM permissions WHERE code NOT LIKE '%.%';
-- Expected: 0 rows (all should have resource.action format)

-- Check for specific important permissions
SELECT * FROM permissions WHERE code IN (
  'patients.create',
  'billing.payments',
  'settings.manage',
  'audit.read'
);
-- Expected: 4 rows
```

---

### Test 6: Role-Permission Mappings

**Objective**: Verify permissions are correctly assigned to roles.

**Verification Queries:**

```sql
-- Count permissions per role
SELECT
  r.name,
  r.displayName,
  COUNT(rp.id) as permission_count
FROM roles r
LEFT JOIN role_permissions rp ON r.id = rp.role_id
GROUP BY r.id, r.name, r.displayName
ORDER BY permission_count DESC;
```

**Expected Results:**

| name | displayName | permission_count |
|------|-------------|------------------|
| super_admin | Super Administrator | 60 |
| admin | Administrator | 59 |
| doctor | Doctor | 14 |
| finance | Finance Manager | 11 |
| nurse | Nurse | 7 |
| receptionist | Receptionist | 6 |

**Specific Permission Checks:**

```sql
-- Super admin should have settings.manage
SELECT COUNT(*) FROM role_permissions rp
JOIN roles r ON rp.role_id = r.id
JOIN permissions p ON rp.permission_id = p.id
WHERE r.name = 'super_admin' AND p.code = 'settings.manage';
-- Expected: 1

-- Admin should NOT have settings.manage
SELECT COUNT(*) FROM role_permissions rp
JOIN roles r ON rp.role_id = r.id
JOIN permissions p ON rp.permission_id = p.id
WHERE r.name = 'admin' AND p.code = 'settings.manage';
-- Expected: 0

-- Doctor should have treatments.approve
SELECT COUNT(*) FROM role_permissions rp
JOIN roles r ON rp.role_id = r.id
JOIN permissions p ON rp.permission_id = p.id
WHERE r.name = 'doctor' AND p.code = 'treatments.approve';
-- Expected: 1
```

---

### Test 7: Hospital Creation

**Objective**: Verify hospital record is created with all required fields.

**Verification Queries:**

```sql
-- Check hospital data
SELECT
  name,
  type,
  email,
  phone,
  totalBeds,
  icuBeds,
  operationTheaters,
  emergencyServices,
  ambulanceService
FROM hospitals;
```

**Expected Results:**
- ✓ Name: "CareBrew Medical Center"
- ✓ Type: "multi_specialty"
- ✓ Email: "admin@carebrew.com"
- ✓ Phone: "+1-234-567-8900"
- ✓ Total Beds: 500
- ✓ ICU Beds: 50
- ✓ Operation Theaters: 10
- ✓ Emergency Services: true
- ✓ Ambulance Service: true

**JSON Field Checks:**

```sql
-- Check departments array
SELECT JSON_LENGTH(departments) as dept_count FROM hospitals;
-- Expected: 20

-- Check specializations array
SELECT JSON_LENGTH(specializations) as spec_count FROM hospitals;
-- Expected: 14

-- Check facilities array
SELECT JSON_LENGTH(facilities) as facilities_count FROM hospitals;
-- Expected: 14+
```

---

### Test 8: Admin User Creation

**Objective**: Verify admin user is created correctly with proper password hash.

**Verification Queries:**

```sql
-- Check admin user
SELECT
  firstName,
  lastName,
  email,
  employeeId,
  department,
  designation,
  status,
  emailVerified,
  phoneVerified
FROM users
WHERE email = 'admin@carebrew.com';
```

**Expected Results:**
- ✓ First Name: "System"
- ✓ Last Name: "Administrator"
- ✓ Email: "admin@carebrew.com"
- ✓ Employee ID: "EMP-2026-000001"
- ✓ Department: "Administration"
- ✓ Designation: "System Administrator"
- ✓ Status: "active"
- ✓ Email Verified: true
- ✓ Phone Verified: true

**Password Check:**

```sql
-- Password should be hashed (not plaintext)
SELECT
  LENGTH(password) as password_length,
  password LIKE '$2%' as is_bcrypt_hash
FROM users
WHERE email = 'admin@carebrew.com';
```

**Expected:**
- ✓ Password length: 60 characters
- ✓ Is bcrypt hash: true (starts with $2)

**Role Assignment Check:**

```sql
-- Check user has super_admin role
SELECT u.email, r.name as role
FROM users u
JOIN roles r ON u.role_id = r.id
WHERE u.email = 'admin@carebrew.com';
```

**Expected:**
- ✓ Role: "super_admin"

---

### Test 9: Foreign Key Relationships

**Objective**: Verify all foreign key relationships are properly established.

**Verification Queries:**

```sql
-- Check user-role relationship
SELECT
  u.email,
  u.role_id,
  r.name as role_name
FROM users u
LEFT JOIN roles r ON u.role_id = r.id;
-- All users should have a valid role

-- Check role-permission relationships
SELECT COUNT(*)
FROM role_permissions rp
LEFT JOIN roles r ON rp.role_id = r.id
LEFT JOIN permissions p ON rp.permission_id = p.id
WHERE r.id IS NULL OR p.id IS NULL;
-- Expected: 0 (no orphaned mappings)
```

---

### Test 10: Data Integrity

**Objective**: Verify data integrity and constraints.

**Verification Queries:**

```sql
-- Check for NULL values in required fields
SELECT 'roles' as table_name, COUNT(*) as null_count
FROM roles WHERE name IS NULL OR displayName IS NULL
UNION ALL
SELECT 'permissions', COUNT(*)
FROM permissions WHERE code IS NULL OR resource IS NULL
UNION ALL
SELECT 'users', COUNT(*)
FROM users WHERE email IS NULL OR password IS NULL;
-- Expected: All counts should be 0

-- Check unique constraints
SELECT email, COUNT(*) as count
FROM users
GROUP BY email
HAVING count > 1;
-- Expected: 0 rows (no duplicate emails)

SELECT code, COUNT(*) as count
FROM permissions
GROUP BY code
HAVING count > 1;
-- Expected: 0 rows (no duplicate permission codes)
```

---

## Performance Testing

### Test 11: Seeding Speed

**Objective**: Measure seeding performance.

**Steps:**

```bash
# Windows PowerShell
Measure-Command { npm run seed:refresh }

# Or use time on Unix-like systems
time npm run seed:refresh
```

**Expected Performance:**
- ✓ Total time: < 10 seconds
- ✓ Database connection: < 1 second
- ✓ Role seeding: < 1 second
- ✓ Permission seeding: < 2 seconds
- ✓ Role-permission mapping: < 3 seconds
- ✓ Hospital & user: < 1 second

---

## Error Testing

### Test 12: Database Connection Error

**Objective**: Verify graceful error handling on connection failure.

**Steps:**

```bash
# 1. Stop MySQL server
# 2. Run seeder
npm run seed
```

**Expected Results:**
- ✓ Clear error message about connection failure
- ✓ No stack trace overflow
- ✓ Exit code: 1 (error)
- ✓ Database connection cleanup attempted

---

### Test 13: Missing Dependencies

**Objective**: Test error handling when dependencies are missing.

**Steps:**

```bash
# 1. Clear all tables
TRUNCATE TABLE role_permissions;
TRUNCATE TABLE users;
TRUNCATE TABLE permissions;
TRUNCATE TABLE roles;

# 2. Run only user seeder (will fail due to missing role)
# This is a conceptual test - would require modifying seed.ts
```

**Expected Results:**
- ✓ Clear error message about missing role
- ✓ Seeding stops at the failed step
- ✓ Previous successful steps remain intact

---

## Integration Testing

### Test 14: Authentication Integration

**Objective**: Verify seeded admin user can authenticate.

**Steps:**

1. Start the application
2. Attempt login with:
   - Email: `admin@carebrew.com`
   - Password: `Admin@123`
3. Verify successful authentication
4. Check user permissions are loaded

**Expected Results:**
- ✓ Authentication succeeds
- ✓ JWT token generated
- ✓ User object includes role information
- ✓ Permissions are accessible

---

### Test 15: Authorization Integration

**Objective**: Verify role-permission system works in the application.

**Steps:**

1. Login as admin user
2. Attempt to access protected endpoints
3. Verify permissions are checked correctly

**Expected Results:**
- ✓ Endpoints with `patients.read` permission are accessible
- ✓ All super_admin permissions work
- ✓ Permission-based guards function correctly

---

## Cleanup and Maintenance

### Post-Testing Cleanup

```bash
# After testing, you may want fresh data
npm run seed:refresh

# Or keep test data for development
# (no cleanup needed)
```

### Automated Testing Script

Create a test script (`test-seeders.sh`):

```bash
#!/bin/bash

echo "Testing Database Seeders..."

# Test 1: Refresh seed
echo "Test 1: Fresh seeding..."
npm run seed:refresh
if [ $? -eq 0 ]; then
  echo "✓ Fresh seeding passed"
else
  echo "✗ Fresh seeding failed"
  exit 1
fi

# Test 2: Idempotent seed
echo "Test 2: Idempotent seeding..."
npm run seed
if [ $? -eq 0 ]; then
  echo "✓ Idempotent seeding passed"
else
  echo "✗ Idempotent seeding failed"
  exit 1
fi

# Add more tests as needed...

echo "All tests passed!"
```

---

## CI/CD Testing

### GitHub Actions Example

```yaml
name: Test Seeders

on: [push, pull_request]

jobs:
  test-seeders:
    runs-on: ubuntu-latest

    services:
      mysql:
        image: mysql:8.0
        env:
          MYSQL_ROOT_PASSWORD: root
          MYSQL_DATABASE: carebrew_hospital_admin
        ports:
          - 3306:3306

    steps:
      - uses: actions/checkout@v2

      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm install

      - name: Run seeders
        run: npm run seed:refresh
        env:
          DB_HOST: 127.0.0.1
          DB_PORT: 3306
          DB_USERNAME: root
          DB_PASSWORD: root
          DB_DATABASE: carebrew_hospital_admin

      - name: Verify seeding
        run: |
          # Add verification queries here
          mysql -h 127.0.0.1 -u root -proot carebrew_hospital_admin \
            -e "SELECT COUNT(*) FROM roles;"
```

---

## Troubleshooting Test Failures

### Common Issues

1. **Connection timeout**
   - Check MySQL is running
   - Verify credentials in `.env`
   - Check firewall settings

2. **Duplicate key errors**
   - Use `seed:refresh` instead of `seed`
   - Check for existing data

3. **Foreign key constraint**
   - Ensure seeders run in correct order
   - Verify relationships are correct

4. **Password hash mismatch**
   - Ensure bcrypt is installed
   - Check bcrypt salt rounds (should be 10)

---

## Test Results Documentation

Document your test results:

```markdown
## Test Results - [Date]

### Environment
- OS: Windows 10
- Node.js: v18.0.0
- MySQL: 8.0
- npm: 9.0.0

### Test Results
| Test | Status | Time | Notes |
|------|--------|------|-------|
| Fresh Seeding | ✓ Pass | 4.2s | All records created |
| Idempotent | ✓ Pass | 2.1s | No duplicates |
| Refresh Mode | ✓ Pass | 5.0s | Clean reset |
| Role Creation | ✓ Pass | - | All 6 roles |
| Permissions | ✓ Pass | - | 60+ permissions |
| Mappings | ✓ Pass | - | Correct assignments |
| Hospital | ✓ Pass | - | Complete data |
| Admin User | ✓ Pass | - | Credentials work |

### Issues Found
None

### Recommendations
- Performance is excellent
- All tests passing
- Ready for production
```

---

This comprehensive testing guide ensures the seeding system works correctly in all scenarios.
