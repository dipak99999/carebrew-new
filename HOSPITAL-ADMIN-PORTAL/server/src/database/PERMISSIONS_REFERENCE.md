# Permissions Reference Guide

## Complete Permissions List

This document provides a comprehensive reference of all permissions in the Hospital Admin Portal system.

---

## Permission Structure

Each permission follows the format: `resource.action`

- **Resource**: The entity or feature being accessed (e.g., patients, billing)
- **Action**: The operation being performed (e.g., create, read, update)

---

## Permissions by Category

### Clinical Permissions (15)

#### Patients Management
| Code | Description | Category |
|------|-------------|----------|
| `patients.create` | Create new patient records | clinical |
| `patients.read` | View patient information | clinical |
| `patients.update` | Update patient information | clinical |
| `patients.delete` | Delete patient records | clinical |
| `patients.manage` | Full patient management access | clinical |

#### Treatments Management
| Code | Description | Category |
|------|-------------|----------|
| `treatments.create` | Create treatment proposals and plans | clinical |
| `treatments.read` | View treatment information | clinical |
| `treatments.update` | Update treatment details | clinical |
| `treatments.delete` | Delete treatment records | clinical |
| `treatments.approve` | Approve treatment proposals | clinical |
| `treatments.manage` | Full treatment management access | clinical |

#### Medical Records Management
| Code | Description | Category |
|------|-------------|----------|
| `records.create` | Create medical records and documents | clinical |
| `records.read` | View medical records | clinical |
| `records.update` | Update medical records | clinical |
| `records.delete` | Delete medical records | clinical |
| `records.manage` | Full medical records access | clinical |

---

### Administrative Permissions (25)

#### Doctor Management
| Code | Description | Category |
|------|-------------|----------|
| `doctors.create` | Register new doctors | administrative |
| `doctors.read` | View doctor information | administrative |
| `doctors.update` | Update doctor information | administrative |
| `doctors.delete` | Remove doctor records | administrative |
| `doctors.manage` | Full doctor management access | administrative |

#### User Management
| Code | Description | Category |
|------|-------------|----------|
| `users.create` | Create new user accounts | administrative |
| `users.read` | View user information | administrative |
| `users.update` | Update user information | administrative |
| `users.delete` | Delete user accounts | administrative |
| `users.manage` | Full user management access | administrative |

#### Role Management
| Code | Description | Category |
|------|-------------|----------|
| `roles.create` | Create new roles | administrative |
| `roles.read` | View roles and permissions | administrative |
| `roles.update` | Update role permissions | administrative |
| `roles.delete` | Delete custom roles | administrative |
| `roles.manage` | Full role management access | administrative |

#### Analytics
| Code | Description | Category |
|------|-------------|----------|
| `analytics.read` | View analytics and reports | administrative |
| `analytics.manage` | Full analytics access including exports | administrative |

#### System Settings
| Code | Description | Category |
|------|-------------|----------|
| `settings.read` | View system settings | administrative |
| `settings.update` | Update system settings | administrative |
| `settings.manage` | Full system settings management | administrative |

---

### Financial Permissions (15)

#### Billing Management
| Code | Description | Category |
|------|-------------|----------|
| `billing.create` | Create invoices and bills | financial |
| `billing.read` | View billing information | financial |
| `billing.update` | Update billing details | financial |
| `billing.delete` | Delete billing records | financial |
| `billing.payments` | Process and manage payments | financial |
| `billing.manage` | Full billing management access | financial |

#### Insurance Claims
| Code | Description | Category |
|------|-------------|----------|
| `claims.create` | Submit insurance claims | financial |
| `claims.read` | View insurance claims | financial |
| `claims.update` | Update claim information | financial |
| `claims.delete` | Delete claim records | financial |
| `claims.manage` | Full claims management access | financial |

---

### Compliance Permissions (5)

#### Compliance Management
| Code | Description | Category |
|------|-------------|----------|
| `compliance.read` | View compliance reports | compliance |
| `compliance.verify` | Verify compliance requirements | compliance |
| `compliance.manage` | Full compliance management access | compliance |

#### Audit Logs
| Code | Description | Category |
|------|-------------|----------|
| `audit.read` | View audit logs and history | compliance |
| `audit.manage` | Full audit log management | compliance |

---

## Permissions by Role

### Super Administrator (60 permissions)
**Level:** 1 (Highest)
**System Role:** Yes

#### Has Access To:
✓ All Clinical Permissions (15)
✓ All Administrative Permissions (25)
✓ All Financial Permissions (15)
✓ All Compliance Permissions (5)

**Total:** All 60 permissions

---

### Administrator (59 permissions)
**Level:** 2
**System Role:** Yes

#### Has Access To:
✓ All Clinical Permissions (15)
✓ Most Administrative Permissions (23)
✓ All Financial Permissions (15)
✓ Limited Compliance Permissions (2)

#### Cannot Access:
✗ `settings.manage` - Critical system settings
✗ `compliance.verify` - Compliance verification
✗ `compliance.manage` - Compliance management
✗ `audit.manage` - Audit log management

**Total:** 59 permissions

---

### Doctor (14 permissions)
**Level:** 3
**System Role:** Yes

#### Clinical Access:
- `patients.create` - Create patient records
- `patients.read` - View patient information
- `patients.update` - Update patient information
- `treatments.create` - Create treatments
- `treatments.read` - View treatments
- `treatments.update` - Update treatments
- `treatments.approve` - Approve treatments
- `records.create` - Create medical records
- `records.read` - View medical records
- `records.update` - Update medical records

#### Administrative Access:
- `doctors.read` - View doctor information
- `analytics.read` - View analytics

#### Financial Access:
- `billing.read` - View billing information

#### Compliance Access:
- `compliance.read` - View compliance reports

**Total:** 14 permissions

---

### Finance Manager (11 permissions)
**Level:** 3
**System Role:** Yes

#### Financial Access:
- `billing.create` - Create invoices
- `billing.read` - View billing
- `billing.update` - Update billing
- `billing.payments` - Process payments
- `billing.manage` - Full billing access
- `claims.create` - Submit claims
- `claims.read` - View claims
- `claims.update` - Update claims
- `claims.manage` - Full claims access

#### Limited Access:
- `patients.read` - View patient information
- `doctors.read` - View doctor information
- `analytics.read` - View analytics

**Total:** 11 permissions

---

### Nurse (7 permissions)
**Level:** 4
**System Role:** Yes

#### Clinical Access:
- `patients.read` - View patient information
- `patients.update` - Update patient information
- `treatments.read` - View treatments
- `records.read` - View medical records
- `records.create` - Create medical records

#### Administrative Access:
- `doctors.read` - View doctor information

#### Compliance Access:
- `compliance.read` - View compliance reports

**Total:** 7 permissions

---

### Receptionist (6 permissions)
**Level:** 5
**System Role:** Yes

#### Front Desk Access:
- `patients.create` - Register new patients
- `patients.read` - View patient information
- `patients.update` - Update patient information
- `doctors.read` - View doctor schedules
- `treatments.read` - View treatment information
- `billing.read` - View billing information

**Total:** 6 permissions

---

## Permission Categories Summary

| Category | Permission Count | Resources |
|----------|-----------------|-----------|
| Clinical | 15 | patients, treatments, records |
| Administrative | 25 | doctors, users, roles, analytics, settings |
| Financial | 15 | billing, claims |
| Compliance | 5 | compliance, audit |
| **Total** | **60** | **11 resources** |

---

## Resource-Action Matrix

| Resource | Actions Available |
|----------|------------------|
| patients | create, read, update, delete, manage |
| doctors | create, read, update, delete, manage |
| users | create, read, update, delete, manage |
| roles | create, read, update, delete, manage |
| treatments | create, read, update, delete, approve, manage |
| billing | create, read, update, delete, payments, manage |
| claims | create, read, update, delete, manage |
| records | create, read, update, delete, manage |
| compliance | read, verify, manage |
| analytics | read, manage |
| settings | read, update, manage |
| audit | read, manage |

---

## Common Action Meanings

- **create**: Add new records
- **read**: View existing records
- **update**: Modify existing records
- **delete**: Remove records (soft delete)
- **manage**: Full access including special operations
- **approve**: Review and approve pending items
- **verify**: Validate and certify compliance
- **payments**: Process financial transactions

---

## Permission Hierarchy

```
Level 1: super_admin (60 permissions)
    ↓
Level 2: admin (59 permissions)
    ↓
Level 3: doctor (14 permissions) | finance (11 permissions)
    ↓
Level 4: nurse (7 permissions)
    ↓
Level 5: receptionist (6 permissions)
```

---

## Using Permissions in Code

### Check Single Permission

```typescript
if (user.hasPermission('patients.create')) {
  // Allow patient creation
}
```

### Check Multiple Permissions

```typescript
if (user.hasAnyPermission(['patients.update', 'patients.manage'])) {
  // Allow patient updates
}
```

### Require All Permissions

```typescript
if (user.hasAllPermissions(['billing.create', 'billing.payments'])) {
  // Allow billing and payment processing
}
```

### Permission Guard (NestJS)

```typescript
@UseGuards(PermissionGuard('patients.create'))
@Post()
createPatient() {
  // Protected endpoint
}
```

---

## Best Practices

1. **Principle of Least Privilege**: Grant only necessary permissions
2. **Role-Based Access**: Assign permissions via roles, not directly to users
3. **Regular Audits**: Review and update permissions periodically
4. **Document Changes**: Keep track of permission modifications
5. **Test Thoroughly**: Verify permission checks work correctly
6. **Use Manage Carefully**: The `.manage` permission grants full access

---

## Security Notes

- System roles cannot be deleted (isSystemRole: true)
- Super admin is the only role with `settings.manage`
- All financial operations require appropriate permissions
- Audit logs track all permission-based actions
- Failed permission checks are logged for security monitoring

---

## Future Expansion

When adding new permissions:

1. Follow the `resource.action` naming convention
2. Assign appropriate category
3. Add to relevant roles
4. Update this documentation
5. Test with all affected roles
6. Deploy with proper migration
