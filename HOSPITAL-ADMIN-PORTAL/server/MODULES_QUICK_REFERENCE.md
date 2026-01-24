# Supporting Modules - Quick Reference

## Module Overview

### 1. Audit Module (`/audit`)
**Purpose**: HIPAA-compliant audit logging and access tracking

**Key Features**:
- Automatic logging of all POST/PUT/PATCH/DELETE operations
- PHI access tracking
- CSV export for compliance
- Audit statistics dashboard

**Permissions**:
- `audit.read` - View audit logs
- `audit.export` - Export audit trail

---

### 2. Settings Module (`/settings`)
**Purpose**: Hospital configuration and integrations management

**Key Features**:
- Hospital profile management
- Third-party integrations (Email, SMS, Payment, EHR, Lab, Insurance)
- Notification preferences
- Settings validation and reset

**Permissions**:
- `settings.read` - View settings
- `settings.manage` - Update settings

---

### 3. Notifications Module (`/notifications`)
**Purpose**: Multi-channel notification system

**Key Features**:
- In-app notifications
- Multi-channel delivery (Email, SMS, Push)
- Read/unread tracking
- Notification archiving
- Expiry management

**Permissions**:
- `notifications.create` - Create notifications (admin only)
- Users can view/manage their own notifications without special permissions

---

## File Structure

```
server/src/
├── common/
│   └── interceptors/
│       └── audit-log.interceptor.ts       # Auto-logs all mutations
│
├── modules/
│   ├── audit/
│   │   ├── entities/
│   │   │   └── audit-log.entity.ts        # Already existed
│   │   ├── dto/
│   │   │   └── audit-filters.dto.ts       # NEW
│   │   ├── audit.service.ts               # NEW
│   │   ├── audit.controller.ts            # NEW
│   │   ├── audit.module.ts                # NEW
│   │   └── index.ts                       # NEW
│   │
│   ├── settings/
│   │   ├── entities/
│   │   │   └── hospital.entity.ts         # Already existed
│   │   ├── dto/
│   │   │   ├── update-hospital.dto.ts     # NEW
│   │   │   ├── update-integrations.dto.ts # NEW
│   │   │   └── update-notifications.dto.ts# NEW
│   │   ├── settings.service.ts            # NEW
│   │   ├── settings.controller.ts         # NEW
│   │   ├── settings.module.ts             # NEW
│   │   └── index.ts                       # NEW
│   │
│   └── notifications/
│       ├── entities/
│       │   └── notification.entity.ts     # Already existed
│       ├── dto/
│       │   ├── create-notification.dto.ts # NEW
│       │   └── mark-read.dto.ts           # NEW
│       ├── notifications.service.ts       # NEW
│       ├── notifications.controller.ts    # NEW
│       ├── notifications.module.ts        # NEW
│       └── index.ts                       # NEW
│
└── MODULES_INTEGRATION_GUIDE.md           # NEW - Full documentation
```

---

## Quick Integration Checklist

### Step 1: Install Dependencies
```bash
npm install json2csv @types/json2csv
```

### Step 2: Update `app.module.ts`
```typescript
import { AuditModule } from './modules/audit/audit.module';
import { SettingsModule } from './modules/settings/settings.module';
import { NotificationsModule } from './modules/notifications/notifications.module';

@Module({
  imports: [
    // ... existing imports
    AuditModule,
    SettingsModule,
    NotificationsModule,
  ],
})
export class AppModule {}
```

### Step 3: Register Audit Interceptor in `main.ts`
```typescript
import { AuditLogInterceptor } from './common/interceptors/audit-log.interceptor';
import { AuditService } from './modules/audit/audit.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Register global audit interceptor
  const auditService = app.get(AuditService);
  app.useGlobalInterceptors(new AuditLogInterceptor(auditService));

  // ... rest of bootstrap
}
```

### Step 4: Run Migrations
```bash
npm run migration:run
```

### Step 5: Seed Permissions
Add these permissions to your permission seeder:
- `audit.read`, `audit.export`
- `settings.read`, `settings.manage`
- `notifications.create`

### Step 6: Seed Initial Hospital Data
Create and run a seeder for the Hospital entity with initial configuration.

---

## API Endpoints Summary

### Audit Module
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/audit` | `audit.read` | List audit logs with filters |
| GET | `/audit/export` | `audit.export` | Export audit trail to CSV |
| GET | `/audit/access-log` | `audit.read` | Get PHI access logs (HIPAA) |
| GET | `/audit/statistics` | `audit.read` | Get audit statistics |

### Settings Module
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| GET | `/settings/hospital` | `settings.read` | Get hospital profile |
| PUT | `/settings/hospital` | `settings.manage` | Update hospital profile |
| GET | `/settings/integrations` | `settings.read` | Get integrations |
| PUT | `/settings/integrations` | `settings.manage` | Update integrations |
| GET | `/settings/integrations/validate` | `settings.manage` | Validate integration |
| GET | `/settings/notifications` | `settings.read` | Get notification preferences |
| PUT | `/settings/notifications` | `settings.manage` | Update preferences |
| GET | `/settings/all` | `settings.read` | Get all settings |
| PUT | `/settings/reset` | `settings.manage` | Reset settings |

### Notifications Module
| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| POST | `/notifications` | `notifications.create` | Create notification (admin) |
| GET | `/notifications` | Authenticated | Get user's notifications |
| GET | `/notifications/unread-count` | Authenticated | Get unread count |
| POST | `/notifications/:id/read` | Authenticated | Mark as read |
| POST | `/notifications/read-multiple` | Authenticated | Mark multiple as read |
| POST | `/notifications/read-all` | Authenticated | Mark all as read |
| DELETE | `/notifications/:id` | Authenticated | Delete notification |
| POST | `/notifications/:id/archive` | Authenticated | Archive notification |

---

## Common Use Cases

### 1. View Audit Trail for HIPAA Compliance
```bash
GET /audit/access-log?startDate=2024-01-01&endDate=2024-01-31&isHipaaRelevant=true
```

### 2. Export Audit Logs for Compliance Report
```bash
GET /audit/export?startDate=2024-01-01&endDate=2024-12-31
```

### 3. Update Hospital Configuration
```bash
PUT /settings/hospital
{
  "totalBeds": 300,
  "departments": ["Cardiology", "Neurology", "Orthopedics"]
}
```

### 4. Configure Email Integration
```bash
PUT /settings/integrations
{
  "email": {
    "enabled": true,
    "provider": "sendgrid",
    "apiKey": "SG.xxx",
    "fromEmail": "noreply@hospital.com"
  }
}
```

### 5. Send Notification to User
```typescript
await notificationsService.create({
  userId: patient.id,
  type: NotificationType.TREATMENT_PROPOSAL,
  title: 'New Treatment Proposal',
  message: 'You have a new treatment proposal',
  priority: NotificationPriority.HIGH,
  channels: [DeliveryChannel.IN_APP, DeliveryChannel.EMAIL],
});
```

### 6. Get Unread Notifications
```bash
GET /notifications?isRead=false&limit=20
```

---

## HIPAA Compliance Notes

### Audit Logging
The audit module automatically marks these endpoints as HIPAA-relevant:
- `/patients/*`
- `/medical-history/*`
- `/treatments/*`
- `/documents/*`
- `/claims/*`
- `/invoices/*`

All access to PHI is logged with:
- User ID and email
- Action performed
- Timestamp
- IP address
- Entity accessed
- Data changes (before/after)

### PHI Access Reports
Use the `/audit/access-log` endpoint to generate reports of all PHI access for compliance audits.

### Data Retention
Audit logs should be retained according to HIPAA requirements (typically 6 years). Implement a data retention policy accordingly.

---

## Testing Commands

### Test Audit Logging
```bash
# Create a record (this will be automatically logged)
curl -X POST http://localhost:3000/patients \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", ...}'

# View the audit log
curl http://localhost:3000/audit \
  -H "Authorization: Bearer <token>"
```

### Test Notifications
```bash
# Get notifications
curl http://localhost:3000/notifications \
  -H "Authorization: Bearer <token>"

# Mark as read
curl -X POST http://localhost:3000/notifications/{id}/read \
  -H "Authorization: Bearer <token>"
```

### Test Settings
```bash
# Get hospital profile
curl http://localhost:3000/settings/hospital \
  -H "Authorization: Bearer <token>"

# Update settings
curl -X PUT http://localhost:3000/settings/hospital \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Hospital Name"}'
```

---

## Important Notes

1. **Audit Interceptor**: The `AuditLogInterceptor` must be registered globally to automatically log mutations.

2. **Integration Placeholders**: Email/SMS sending logic in `notifications.service.ts` are placeholders. Implement actual integration with your providers.

3. **Hospital Entity**: The Settings module assumes a single hospital configuration. If supporting multi-hospital, modify the service logic.

4. **Permissions**: Ensure all required permissions are seeded and assigned to appropriate roles.

5. **Database**: Run migrations to create the required tables before using the modules.

6. **Dependencies**: Install `json2csv` package for audit export functionality.

---

## Support Files Created

| File | Purpose |
|------|---------|
| `MODULES_INTEGRATION_GUIDE.md` | Comprehensive integration and usage guide |
| `MODULES_QUICK_REFERENCE.md` | This quick reference document |

---

For detailed documentation, see `MODULES_INTEGRATION_GUIDE.md`.
