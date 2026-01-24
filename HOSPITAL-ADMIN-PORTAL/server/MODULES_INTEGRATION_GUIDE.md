# Supporting Modules Integration Guide

This guide explains how to integrate and use the three supporting modules: Audit, Settings, and Notifications.

## Table of Contents
1. [Module Registration](#module-registration)
2. [Audit Module](#audit-module)
3. [Settings Module](#settings-module)
4. [Notifications Module](#notifications-module)
5. [Required Dependencies](#required-dependencies)

---

## Module Registration

### Step 1: Update `app.module.ts`

Add the three modules to your `app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { typeOrmConfig } from './config/typeorm.config';

// Import the new modules
import { AuditModule } from './modules/audit/audit.module';
import { SettingsModule } from './modules/settings/settings.module';
import { NotificationsModule } from './modules/notifications/notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: typeOrmConfig,
      inject: [ConfigService],
    }),

    // Add the supporting modules
    AuditModule,
    SettingsModule,
    NotificationsModule,

    // Other feature modules...
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

### Step 2: Register Global Audit Interceptor

To automatically log all mutations (POST, PUT, PATCH, DELETE), register the `AuditLogInterceptor` globally in `main.ts`:

```typescript
import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { AuditLogInterceptor } from './common/interceptors/audit-log.interceptor';
import { AuditService } from './modules/audit/audit.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Register global audit interceptor
  const auditService = app.get(AuditService);
  app.useGlobalInterceptors(new AuditLogInterceptor(auditService));

  // Enable CORS if needed
  app.enableCors();

  await app.listen(3000);
}
bootstrap();
```

---

## Audit Module

### Overview
The Audit module provides comprehensive audit logging for HIPAA compliance and security monitoring.

### Features
- Automatic logging of all POST, PUT, PATCH, DELETE requests
- Track user actions, data changes, and access patterns
- PHI access logging for HIPAA compliance
- Export audit trail to CSV
- Audit statistics and reporting

### Endpoints

#### 1. List Audit Logs
```http
GET /audit?userId=xxx&entityType=patient&startDate=2024-01-01&page=1&limit=50
```

**Required Permission**: `audit.read`

**Query Parameters**:
- `userId` (optional): Filter by user ID
- `entityType` (optional): Filter by entity type (patient, treatment, invoice, etc.)
- `action` (optional): Filter by action (create, update, delete, etc.)
- `status` (optional): Filter by status (success, failure, error)
- `isHipaaRelevant` (optional): Filter HIPAA-relevant logs only
- `startDate` (optional): Start date for range filter
- `endDate` (optional): End date for range filter
- `page` (default: 1): Page number
- `limit` (default: 50, max: 100): Items per page

**Response**:
```json
{
  "data": [
    {
      "id": "uuid",
      "userId": "uuid",
      "userEmail": "user@example.com",
      "userRole": "doctor",
      "action": "update",
      "entityType": "patient",
      "entityId": "uuid",
      "httpMethod": "PUT",
      "endpoint": "PUT /patients/:id",
      "ipAddress": "192.168.1.1",
      "status": "success",
      "isHipaaRelevant": true,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "total": 150,
  "page": 1,
  "limit": 50,
  "totalPages": 3
}
```

#### 2. Export Audit Trail
```http
GET /audit/export?startDate=2024-01-01&endDate=2024-01-31
```

**Required Permission**: `audit.export`

**Response**: CSV file download

#### 3. Get PHI Access Logs
```http
GET /audit/access-log?startDate=2024-01-01&limit=100
```

**Required Permission**: `audit.read`

**Description**: Returns only HIPAA-relevant audit logs (PHI access)

#### 4. Get Audit Statistics
```http
GET /audit/statistics?startDate=2024-01-01&endDate=2024-01-31
```

**Required Permission**: `audit.read`

**Response**:
```json
{
  "totalLogs": 5000,
  "hipaaLogs": 1200,
  "failedActions": 15,
  "successRate": 99.7,
  "actionBreakdown": [
    { "action": "create", "count": 1500 },
    { "action": "update", "count": 2000 },
    { "action": "delete", "count": 500 }
  ]
}
```

### Manual Audit Logging

If you need to manually create audit logs (for example, for login/logout events):

```typescript
import { AuditService } from './modules/audit/audit.service';
import { AuditAction, AuditStatus, EntityType } from './modules/audit/entities/audit-log.entity';

@Injectable()
export class AuthService {
  constructor(private readonly auditService: AuditService) {}

  async login(email: string, password: string, ipAddress: string) {
    // Your login logic...

    // Log successful login
    await this.auditService.log({
      userEmail: email,
      action: AuditAction.LOGIN,
      entityType: EntityType.USER,
      ipAddress,
      status: AuditStatus.SUCCESS,
      description: 'User logged in successfully',
    });
  }
}
```

### HIPAA Compliance

The audit interceptor automatically marks certain endpoints as HIPAA-relevant:
- `/patients/*`
- `/medical-history/*`
- `/treatments/*`
- `/documents/*`
- `/claims/*`
- `/invoices/*`

These logs are flagged with `isHipaaRelevant: true` for compliance reporting.

---

## Settings Module

### Overview
The Settings module manages hospital configuration, integrations, and notification preferences.

### Features
- Hospital profile management
- Third-party integrations (Email, SMS, Payment, EHR, Lab, Insurance)
- Notification preferences
- Settings validation and reset

### Endpoints

#### 1. Get Hospital Profile
```http
GET /settings/hospital
```

**Required Permission**: `settings.read`

**Response**:
```json
{
  "id": "uuid",
  "name": "General Hospital",
  "registrationNumber": "HOSP-12345",
  "type": "multi_specialty",
  "email": "info@hospital.com",
  "phone": "+1-555-0123",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "postalCode": "10001"
  },
  "totalBeds": 200,
  "icuBeds": 20,
  "departments": ["Cardiology", "Neurology"],
  "facilities": ["Pharmacy", "Laboratory"],
  "workingHours": {
    "monday": { "open": "08:00", "close": "18:00" }
  },
  "timezone": "America/New_York",
  "currency": "USD",
  "settings": {}
}
```

#### 2. Update Hospital Profile
```http
PUT /settings/hospital
```

**Required Permission**: `settings.manage`

**Request Body**:
```json
{
  "name": "General Hospital",
  "email": "info@hospital.com",
  "phone": "+1-555-0123",
  "totalBeds": 250,
  "departments": ["Cardiology", "Neurology", "Orthopedics"],
  "settings": {
    "allowOnlineBooking": true,
    "enableTelemedicine": true
  }
}
```

#### 3. Get Integration Settings
```http
GET /settings/integrations
```

**Required Permission**: `settings.read`

#### 4. Update Integration Settings
```http
PUT /settings/integrations
```

**Required Permission**: `settings.manage`

**Request Body**:
```json
{
  "email": {
    "enabled": true,
    "provider": "sendgrid",
    "apiKey": "SG.xxx",
    "fromEmail": "noreply@hospital.com",
    "fromName": "General Hospital"
  },
  "paymentGateway": {
    "enabled": true,
    "provider": "stripe",
    "publishableKey": "pk_test_xxx",
    "secretKey": "sk_test_xxx"
  }
}
```

#### 5. Validate Integration
```http
GET /settings/integrations/validate?type=email
```

**Required Permission**: `settings.manage`

#### 6. Get Notification Preferences
```http
GET /settings/notifications
```

**Required Permission**: `settings.read`

#### 7. Update Notification Preferences
```http
PUT /settings/notifications
```

**Required Permission**: `settings.manage`

**Request Body**:
```json
{
  "enabled": true,
  "preferences": {
    "patientAdmission": {
      "inApp": true,
      "email": true,
      "sms": false,
      "push": true
    },
    "treatmentProposal": {
      "inApp": true,
      "email": true,
      "sms": false,
      "push": true
    }
  },
  "quietHours": {
    "enabled": true,
    "start": "22:00",
    "end": "08:00"
  },
  "minimumPriority": "medium"
}
```

#### 8. Get All Settings
```http
GET /settings/all
```

**Required Permission**: `settings.read`

#### 9. Reset Settings
```http
PUT /settings/reset?section=integrations
```

**Required Permission**: `settings.manage`

**Query Parameters**:
- `section`: `integrations`, `notifications`, or `all`

---

## Notifications Module

### Overview
The Notifications module handles in-app notifications and multi-channel delivery (email, SMS, push).

### Features
- In-app notifications
- Multi-channel delivery (Email, SMS, Push)
- Mark as read/unread
- Archive notifications
- Real-time unread count
- Notification expiry

### Endpoints

#### 1. Create Notification (Admin/System)
```http
POST /notifications
```

**Required Permission**: `notifications.create`

**Request Body**:
```json
{
  "userId": "uuid",
  "type": "treatment_proposal",
  "title": "New Treatment Proposal",
  "message": "A new treatment proposal has been created for patient John Doe",
  "priority": "high",
  "category": "clinical",
  "actionUrl": "/treatments/123",
  "actionLabel": "View Treatment",
  "entityType": "treatment",
  "entityId": "uuid",
  "channels": ["in_app", "email"],
  "expiresAt": "2024-12-31T23:59:59Z"
}
```

#### 2. Get User Notifications
```http
GET /notifications?isRead=false&limit=50&offset=0
```

**Authentication**: Required (gets current user's notifications)

**Query Parameters**:
- `isRead` (optional): Filter by read status
- `limit` (default: 50): Items per page
- `offset` (default: 0): Pagination offset

**Response**:
```json
{
  "data": [
    {
      "id": "uuid",
      "type": "treatment_proposal",
      "title": "New Treatment Proposal",
      "message": "A new treatment proposal has been created",
      "priority": "high",
      "category": "clinical",
      "actionUrl": "/treatments/123",
      "actionLabel": "View Treatment",
      "isRead": false,
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "total": 25,
  "unreadCount": 12
}
```

#### 3. Get Unread Count
```http
GET /notifications/unread-count
```

**Response**:
```json
{
  "count": 12
}
```

#### 4. Mark Single Notification as Read
```http
POST /notifications/:id/read
```

#### 5. Mark Multiple as Read
```http
POST /notifications/read-multiple
```

**Request Body**:
```json
{
  "notificationIds": ["uuid1", "uuid2", "uuid3"]
}
```

#### 6. Mark All as Read
```http
POST /notifications/read-all
```

#### 7. Delete Notification
```http
DELETE /notifications/:id
```

#### 8. Archive Notification
```http
POST /notifications/:id/archive
```

### Usage Example

#### Creating Notifications in Your Service

```typescript
import { NotificationsService } from './modules/notifications/notifications.service';
import { NotificationType, NotificationPriority, NotificationCategory } from './modules/notifications/entities/notification.entity';

@Injectable()
export class TreatmentService {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  async createTreatment(createDto: CreateTreatmentDto, currentUser: User) {
    // Create treatment...
    const treatment = await this.treatmentRepository.save(newTreatment);

    // Send notification to patient
    await this.notificationsService.create({
      userId: treatment.patientId,
      type: NotificationType.TREATMENT_PROPOSAL,
      title: 'New Treatment Proposal',
      message: `A new treatment proposal has been created by Dr. ${currentUser.name}`,
      priority: NotificationPriority.HIGH,
      category: NotificationCategory.CLINICAL,
      actionUrl: `/treatments/${treatment.id}`,
      actionLabel: 'View Treatment',
      entityType: EntityType.TREATMENT,
      entityId: treatment.id,
      channels: [DeliveryChannel.IN_APP, DeliveryChannel.EMAIL],
    });

    return treatment;
  }
}
```

### Multi-Channel Delivery

The notifications service supports multiple delivery channels:
- **IN_APP**: In-app notification (stored in database)
- **EMAIL**: Email notification (requires email integration)
- **SMS**: SMS notification (requires SMS integration)
- **PUSH**: Push notification (requires push service integration)

To enable email/SMS delivery, configure integrations in the Settings module first.

---

## Required Dependencies

### Install Required NPM Packages

```bash
npm install json2csv @types/json2csv
```

### Database Migrations

Run migrations to create the database tables:

```bash
npm run migration:run
```

Or manually create tables using TypeORM synchronization (development only):

```typescript
// In typeorm.config.ts
synchronize: process.env.NODE_ENV === 'development',
```

---

## Required Permissions

Add these permissions to your permission seeding/setup:

### Audit Module
- `audit.read` - View audit logs
- `audit.export` - Export audit trail

### Settings Module
- `settings.read` - View settings
- `settings.manage` - Update settings

### Notifications Module
- `notifications.create` - Create notifications (admin/system use)

**Note**: Regular users don't need special permissions to view/manage their own notifications.

---

## Environment Variables

No additional environment variables are required for basic functionality. However, for full integration support:

```env
# Email Integration (SendGrid example)
SENDGRID_API_KEY=your_api_key
SENDGRID_FROM_EMAIL=noreply@hospital.com

# SMS Integration (Twilio example)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+15551234567

# Payment Gateway (Stripe example)
STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
```

---

## Testing

### Test Audit Logging

1. Make any POST/PUT/PATCH/DELETE request while authenticated
2. Check audit logs: `GET /audit`
3. Verify the action was logged correctly

### Test Settings

1. Get hospital profile: `GET /settings/hospital`
2. Update settings: `PUT /settings/hospital`
3. Verify changes were saved

### Test Notifications

1. Create a notification: `POST /notifications`
2. Get notifications: `GET /notifications`
3. Mark as read: `POST /notifications/:id/read`
4. Verify unread count: `GET /notifications/unread-count`

---

## Troubleshooting

### Audit logs not being created
- Ensure `AuditLogInterceptor` is registered globally in `main.ts`
- Check if `AuditModule` is imported in `app.module.ts`
- Verify you're authenticated when making requests

### Notifications not sending via email/SMS
- Check integration settings in Settings module
- Verify email/SMS service credentials
- Implement the actual email/SMS sending logic in `notifications.service.ts`

### Permission errors
- Ensure permissions are seeded in the database
- Verify user roles have the required permissions assigned
- Check `PermissionsGuard` is properly configured

---

## Next Steps

1. **Seed Initial Hospital Data**: Create a seeder to populate the initial hospital configuration
2. **Implement Email Service**: Integrate with SendGrid, AWS SES, or your preferred email provider
3. **Implement SMS Service**: Integrate with Twilio, AWS SNS, or your preferred SMS provider
4. **Setup Cron Jobs**: Schedule cleanup of expired notifications
5. **Add Real-time Notifications**: Integrate WebSockets for real-time notification delivery
6. **Dashboard Integration**: Create admin dashboard to visualize audit statistics

---

## Support

For issues or questions, please refer to the module source code or contact the development team.
