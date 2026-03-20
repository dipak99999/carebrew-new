# Database Seeding Flow

This document visualizes the complete flow of the database seeding process.

---

## Execution Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    npm run seed                             │
│                         OR                                  │
│                 npm run seed:refresh                        │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              Execute: src/database/seed.ts                  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                Load Environment Variables                   │
│                    (from .env file)                         │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              Initialize Database Connection                 │
│                  (TypeORM DataSource)                       │
└─────────────────────────────────────────────────────────────┘
                            ↓
                    [--refresh flag?]
                            ↓
                ┌───────────┴───────────┐
                │                       │
               Yes                     No
                │                       │
                ↓                       ↓
    ┌───────────────────────┐   ┌──────────────────┐
    │   Clear Existing Data │   │  Skip Clearing   │
    │  (Truncate Tables)    │   │                  │
    └───────────────────────┘   └──────────────────┘
                │                       │
                └───────────┬───────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                   Run Seeders in Order                      │
└─────────────────────────────────────────────────────────────┘
```

---

## Seeder Execution Sequence

```
┌──────────────────────────────────────────────────────────────┐
│  STEP 1: Seed Roles (1-roles.seed.ts)                       │
├──────────────────────────────────────────────────────────────┤
│  Creates:                                                    │
│    • super_admin (Level 1)                                   │
│    • admin (Level 2)                                         │
│    • doctor (Level 3)                                        │
│    • finance (Level 3)                                       │
│    • nurse (Level 4)                                         │
│    • receptionist (Level 5)                                  │
│                                                              │
│  Check: If role exists → skip, else → create                │
└──────────────────────────────────────────────────────────────┘
                            ↓
┌──────────────────────────────────────────────────────────────┐
│  STEP 2: Seed Permissions (2-permissions.seed.ts)            │
├──────────────────────────────────────────────────────────────┤
│  Creates 60+ permissions across categories:                  │
│    • Clinical (15 permissions)                               │
│      - patients.*, treatments.*, records.*                   │
│    • Administrative (25 permissions)                         │
│      - doctors.*, users.*, roles.*, analytics.*, settings.*  │
│    • Financial (15 permissions)                              │
│      - billing.*, claims.*                                   │
│    • Compliance (5 permissions)                              │
│      - compliance.*, audit.*                                 │
│                                                              │
│  Check: If permission exists → skip, else → create          │
└──────────────────────────────────────────────────────────────┘
                            ↓
┌──────────────────────────────────────────────────────────────┐
│  STEP 3: Map Role-Permissions (3-role-permissions.seed.ts)   │
├──────────────────────────────────────────────────────────────┤
│  Assigns permissions to roles:                               │
│    • super_admin → All 60 permissions                        │
│    • admin → 59 permissions (all except settings.manage)     │
│    • doctor → 14 clinical permissions                        │
│    • finance → 11 financial permissions                      │
│    • nurse → 7 basic clinical permissions                    │
│    • receptionist → 6 front-desk permissions                 │
│                                                              │
│  Check: If mapping exists → skip, else → create             │
└──────────────────────────────────────────────────────────────┘
                            ↓
┌──────────────────────────────────────────────────────────────┐
│  STEP 4: Seed Hospital (4-hospital.seed.ts)                  │
├──────────────────────────────────────────────────────────────┤
│  Creates:                                                    │
│    • Hospital Name: CareBrew Medical Center                  │
│    • Type: Multi-Specialty                                   │
│    • Contact: admin@carebrew.com, +1-234-567-8900           │
│    • Facilities: 500 beds, 50 ICU, 10 OTs                   │
│    • Departments: 20 medical departments                     │
│    • Specializations: 14 medical specialties                 │
│    • Accreditations: JCI, NABH                              │
│    • Working Hours: 24/7                                     │
│                                                              │
│  Check: If hospital exists → skip, else → create            │
└──────────────────────────────────────────────────────────────┘
                            ↓
┌──────────────────────────────────────────────────────────────┐
│  STEP 5: Seed Admin User (5-admin-user.seed.ts)              │
├──────────────────────────────────────────────────────────────┤
│  Creates:                                                    │
│    • Name: System Administrator                             │
│    • Email: admin@carebrew.com                              │
│    • Password: Admin@123 (hashed with bcrypt)               │
│    • Employee ID: EMP-2026-000001                           │
│    • Role: Super Administrator                              │
│    • Status: Active                                          │
│    • Email Verified: Yes                                     │
│                                                              │
│  Check: If user exists → skip, else → create                │
└──────────────────────────────────────────────────────────────┘
                            ↓
┌──────────────────────────────────────────────────────────────┐
│                  Display Summary & Cleanup                   │
├──────────────────────────────────────────────────────────────┤
│  • Show seeding statistics                                   │
│  • Display default credentials                               │
│  • Close database connection                                 │
│  • Exit with success code (0)                                │
└──────────────────────────────────────────────────────────────┘
```

---

## Data Dependencies

```
                    ┌──────────┐
                    │  Roles   │  (Independent)
                    └────┬─────┘
                         │
                         ├──────────────────────┐
                         │                      │
                    ┌────▼────────┐       ┌────▼────┐
                    │ Permissions │       │  Users  │
                    └────┬────────┘       └─────────┘
                         │
                    ┌────▼──────────────┐
                    │ Role-Permissions  │
                    └───────────────────┘

                    ┌──────────┐
                    │ Hospital │  (Independent)
                    └──────────┘
```

**Key Dependencies:**
- `Users` requires `Roles` (foreign key: roleId)
- `Role-Permissions` requires both `Roles` and `Permissions`
- `Hospital` is independent, no foreign keys
- All entities use UUID as primary key

---

## Idempotent Checks Flow

Each seeder follows this pattern:

```
┌────────────────────────────────────┐
│  For each item to seed:            │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  Query database for existing       │
│  record (by unique identifier)     │
└────────────────────────────────────┘
              ↓
        [Record exists?]
              ↓
    ┌─────────┴─────────┐
    │                   │
   Yes                 No
    │                   │
    ↓                   ↓
┌───────┐         ┌──────────┐
│  Skip │         │  Create  │
│  Log  │         │  Save    │
│   ✓   │         │  Log ✓   │
└───────┘         └──────────┘
```

**Unique Identifiers Used:**
- Roles: `name` field
- Permissions: `code` field (resource.action)
- Role-Permissions: `roleId` + `permissionId`
- Hospital: `email` field
- Users: `email` field

---

## Refresh Mode Flow

When `--refresh` flag is used:

```
┌────────────────────────────────────┐
│  Set FOREIGN_KEY_CHECKS = 0        │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  TRUNCATE TABLE role_permissions   │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  TRUNCATE TABLE users              │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  TRUNCATE TABLE permissions        │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  TRUNCATE TABLE roles              │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  TRUNCATE TABLE hospitals          │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  Set FOREIGN_KEY_CHECKS = 1        │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  Proceed with normal seeding       │
└────────────────────────────────────┘
```

---

## Error Handling Flow

```
┌────────────────────────────────────┐
│  Try to execute seeder             │
└────────────────────────────────────┘
              ↓
        [Error occurs?]
              ↓
    ┌─────────┴─────────┐
    │                   │
   No                  Yes
    │                   │
    ↓                   ↓
┌─────────┐      ┌──────────────┐
│Continue │      │  Catch Error │
│to next  │      │  Log Error   │
│seeder   │      │  Rollback    │
└─────────┘      │  Exit(1)     │
                 └──────────────┘
```

**Error Types Handled:**
- Database connection errors
- Missing dependencies (e.g., role not found)
- Duplicate key violations
- Foreign key constraint violations
- Invalid data format

---

## Output Color Coding

```
ℹ Blue    = Information messages
✓ Green   = Success messages
⚠ Yellow  = Warning messages
✗ Red     = Error messages
Cyan Bold = Section headers
```

---

## Performance Considerations

```
Sequential Processing:
┌─────────┐    ┌─────────┐    ┌─────────┐
│ Seeder  │ →  │ Seeder  │ →  │ Seeder  │
│   1     │    │   2     │    │   3     │
└─────────┘    └─────────┘    └─────────┘

Each seeder completes before the next starts.
Average execution time: 2-5 seconds
```

**Optimization:**
- Uses repository pattern for efficient queries
- Single database connection reused
- Batch checking for existing records
- Minimal logging overhead

---

## Database Transaction Flow

```
┌────────────────────────────────────┐
│  Open Database Connection          │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  Each seeder runs in implicit      │
│  transaction (auto-commit)         │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  If error: Transaction rolls back  │
│  If success: Auto-commits          │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  Close Database Connection         │
└────────────────────────────────────┘
```

---

## Complete System State After Seeding

```
DATABASE: carebrew_hospital_admin
│
├── roles (6 records)
│   ├── super_admin
│   ├── admin
│   ├── doctor
│   ├── finance
│   ├── nurse
│   └── receptionist
│
├── permissions (60+ records)
│   ├── Clinical (15)
│   ├── Administrative (25)
│   ├── Financial (15)
│   └── Compliance (5)
│
├── role_permissions (200+ mappings)
│   ├── super_admin → 60 permissions
│   ├── admin → 59 permissions
│   ├── doctor → 14 permissions
│   ├── finance → 11 permissions
│   ├── nurse → 7 permissions
│   └── receptionist → 6 permissions
│
├── hospitals (1 record)
│   └── CareBrew Medical Center
│
└── users (1 record)
    └── admin@carebrew.com (Super Admin)
```

---

## Integration with Application

```
┌────────────────────────────────────┐
│  Application Startup               │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  Load Database Entities            │
│  (TypeORM auto-load)               │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  Seed data is available            │
│  for immediate use                 │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  Authentication Service            │
│  can use seeded admin user         │
└────────────────────────────────────┘
              ↓
┌────────────────────────────────────┐
│  Authorization Service             │
│  can use seeded roles/permissions  │
└────────────────────────────────────┘
```

---

## Seeding Checklist

Before running seeders:
- [ ] Database created
- [ ] .env file configured
- [ ] Database migrations run
- [ ] Dependencies installed (`npm install`)

After running seeders:
- [ ] Verify all tables populated
- [ ] Test admin login
- [ ] Change default password
- [ ] Review permissions
- [ ] Update hospital info

---

## Common Scenarios

### First Time Setup
```bash
npm install
npm run seed
# Use default credentials to login
# Change password immediately
```

### Development Reset
```bash
npm run seed:refresh
# Fresh data for testing
```

### Production Deployment
```bash
npm run seed
# Only adds missing data
# Safe for existing database
```

### Adding New Role
1. Add to `1-roles.seed.ts`
2. Define permissions in `3-role-permissions.seed.ts`
3. Run `npm run seed`
4. New role available immediately

---

This flow ensures a consistent, repeatable, and safe database initialization process.
