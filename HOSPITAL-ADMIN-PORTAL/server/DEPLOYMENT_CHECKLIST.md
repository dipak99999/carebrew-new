# Deployment Checklist - Supporting Modules

## Pre-Integration Checklist

### 1. Dependencies Installation
- [ ] Install required npm packages:
  ```bash
  npm install json2csv @types/json2csv
  ```

### 2. Code Integration
- [ ] Update `src/app.module.ts` to import the three modules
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
  ```

- [ ] Update `src/main.ts` to register global audit interceptor
  ```typescript
  import { AuditLogInterceptor } from './common/interceptors/audit-log.interceptor';
  import { AuditService } from './modules/audit/audit.service';

  async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    // ... other configurations

    const auditService = app.get(AuditService);
    app.useGlobalInterceptors(new AuditLogInterceptor(auditService));

    await app.listen(3000);
  }
  ```

### 3. Database Setup
- [ ] Generate migration files:
  ```bash
  npm run migration:generate -- -n AddAuditSettingsNotifications
  ```

- [ ] Review generated migrations

- [ ] Run migrations:
  ```bash
  npm run migration:run
  ```

- [ ] Verify tables created:
  - `audit_logs`
  - `hospitals`
  - `notifications`

### 4. Seed Data
- [ ] Create hospital seeder
  ```typescript
  // Create initial hospital configuration
  const hospital = new Hospital();
  hospital.name = 'Your Hospital Name';
  hospital.registrationNumber = 'HOSP-001';
  hospital.type = HospitalType.MULTI_SPECIALTY;
  hospital.email = 'info@hospital.com';
  hospital.phone = '+1-555-0123';
  hospital.address = {
    street: '123 Main St',
    city: 'City',
    state: 'State',
    country: 'Country',
    postalCode: '12345'
  };
  hospital.totalBeds = 100;
  hospital.icuBeds = 10;
  hospital.operationTheaters = 5;
  await hospitalRepository.save(hospital);
  ```

- [ ] Add permissions to permission seeder:
  ```typescript
  const permissions = [
    { name: 'audit.read', description: 'View audit logs' },
    { name: 'audit.export', description: 'Export audit trail' },
    { name: 'settings.read', description: 'View settings' },
    { name: 'settings.manage', description: 'Manage settings' },
    { name: 'notifications.create', description: 'Create notifications' },
  ];
  ```

- [ ] Run seeders:
  ```bash
  npm run seed
  ```

---

## Testing Checklist

### Audit Module Testing

#### Basic Functionality
- [ ] **Create audit log (automatic)**
  - [ ] Create a patient (POST)
  - [ ] Verify audit log created
  - [ ] Check user info captured
  - [ ] Check request metadata captured

- [ ] **Update audit log (automatic)**
  - [ ] Update a patient (PUT)
  - [ ] Verify before/after values captured
  - [ ] Check changes array populated

- [ ] **Delete audit log (automatic)**
  - [ ] Delete a patient (DELETE)
  - [ ] Verify deletion logged

#### Query and Filtering
- [ ] **List all audit logs**
  ```bash
  GET /audit
  ```
  - [ ] Verify pagination works
  - [ ] Check default limit (50)

- [ ] **Filter by user**
  ```bash
  GET /audit?userId=<user-id>
  ```

- [ ] **Filter by entity type**
  ```bash
  GET /audit?entityType=patient
  ```

- [ ] **Filter by date range**
  ```bash
  GET /audit?startDate=2024-01-01&endDate=2024-01-31
  ```

- [ ] **Filter HIPAA-relevant logs**
  ```bash
  GET /audit?isHipaaRelevant=true
  ```

#### Export and Reporting
- [ ] **Export audit trail**
  ```bash
  GET /audit/export?startDate=2024-01-01&endDate=2024-01-31
  ```
  - [ ] Verify CSV format
  - [ ] Check all fields included
  - [ ] Verify filename format

- [ ] **Get PHI access logs**
  ```bash
  GET /audit/access-log
  ```
  - [ ] Verify only HIPAA-relevant logs returned

- [ ] **Get statistics**
  ```bash
  GET /audit/statistics?startDate=2024-01-01&endDate=2024-01-31
  ```
  - [ ] Check totalLogs count
  - [ ] Check hipaaLogs count
  - [ ] Check failedActions count
  - [ ] Verify successRate calculation
  - [ ] Check actionBreakdown

#### HIPAA Compliance
- [ ] **Verify PHI endpoints marked as HIPAA-relevant**
  - [ ] `/patients/*` operations
  - [ ] `/medical-history/*` operations
  - [ ] `/treatments/*` operations
  - [ ] `/documents/*` operations
  - [ ] `/claims/*` operations
  - [ ] `/invoices/*` operations

- [ ] **Verify audit log contains**
  - [ ] User identification (userId, email, role)
  - [ ] Timestamp
  - [ ] IP address
  - [ ] Action performed
  - [ ] Entity accessed
  - [ ] Data changes (before/after)

#### Permissions
- [ ] **Test audit.read permission**
  - [ ] User with permission can access logs
  - [ ] User without permission denied

- [ ] **Test audit.export permission**
  - [ ] User with permission can export
  - [ ] User without permission denied

---

### Settings Module Testing

#### Hospital Profile
- [ ] **Get hospital profile**
  ```bash
  GET /settings/hospital
  ```
  - [ ] Verify all fields returned
  - [ ] Check nested objects (address, accreditations, etc.)

- [ ] **Update hospital profile**
  ```bash
  PUT /settings/hospital
  {
    "name": "Updated Hospital Name",
    "totalBeds": 150,
    "departments": ["Cardiology", "Neurology"]
  }
  ```
  - [ ] Verify update successful
  - [ ] Check validation works
  - [ ] Verify email uniqueness constraint

#### Integrations
- [ ] **Get integrations**
  ```bash
  GET /settings/integrations
  ```

- [ ] **Update email integration**
  ```bash
  PUT /settings/integrations
  {
    "email": {
      "enabled": true,
      "provider": "sendgrid",
      "apiKey": "SG.xxx",
      "fromEmail": "noreply@hospital.com",
      "fromName": "Hospital"
    }
  }
  ```

- [ ] **Update payment gateway**
  ```bash
  PUT /settings/integrations
  {
    "paymentGateway": {
      "enabled": true,
      "provider": "stripe",
      "publishableKey": "pk_test_xxx",
      "secretKey": "sk_test_xxx"
    }
  }
  ```

- [ ] **Validate integration**
  ```bash
  GET /settings/integrations/validate?type=email
  ```

#### Notification Preferences
- [ ] **Get notification preferences**
  ```bash
  GET /settings/notifications
  ```
  - [ ] Verify default preferences returned

- [ ] **Update notification preferences**
  ```bash
  PUT /settings/notifications
  {
    "enabled": true,
    "preferences": {
      "patientAdmission": {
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
    }
  }
  ```

#### Combined Operations
- [ ] **Get all settings**
  ```bash
  GET /settings/all
  ```
  - [ ] Verify hospital, integrations, notifications included

- [ ] **Reset integrations**
  ```bash
  PUT /settings/reset?section=integrations
  ```

- [ ] **Reset notifications**
  ```bash
  PUT /settings/reset?section=notifications
  ```

- [ ] **Reset all settings**
  ```bash
  PUT /settings/reset?section=all
  ```

#### Permissions
- [ ] **Test settings.read permission**
  - [ ] User with permission can read
  - [ ] User without permission denied

- [ ] **Test settings.manage permission**
  - [ ] User with permission can update
  - [ ] User without permission denied

---

### Notifications Module Testing

#### Create Notifications
- [ ] **Create notification (admin)**
  ```bash
  POST /notifications
  {
    "userId": "<user-id>",
    "type": "treatment_proposal",
    "title": "New Treatment Proposal",
    "message": "You have a new treatment proposal",
    "priority": "high",
    "category": "clinical",
    "actionUrl": "/treatments/123",
    "actionLabel": "View Treatment",
    "channels": ["in_app", "email"]
  }
  ```
  - [ ] Verify notification created
  - [ ] Check in-app delivery
  - [ ] Check email delivery (if configured)

#### Read Notifications
- [ ] **Get user notifications**
  ```bash
  GET /notifications
  ```
  - [ ] Verify user sees only their notifications
  - [ ] Check pagination works
  - [ ] Verify unreadCount included

- [ ] **Filter by read status**
  ```bash
  GET /notifications?isRead=false
  ```
  - [ ] Verify only unread returned

- [ ] **Get unread count**
  ```bash
  GET /notifications/unread-count
  ```
  - [ ] Verify accurate count

#### Mark as Read
- [ ] **Mark single as read**
  ```bash
  POST /notifications/<id>/read
  ```
  - [ ] Verify isRead = true
  - [ ] Verify readAt timestamp set
  - [ ] Verify unread count decremented

- [ ] **Mark multiple as read**
  ```bash
  POST /notifications/read-multiple
  {
    "notificationIds": ["id1", "id2", "id3"]
  }
  ```
  - [ ] Verify all marked as read
  - [ ] Verify count returned

- [ ] **Mark all as read**
  ```bash
  POST /notifications/read-all
  ```
  - [ ] Verify all user's notifications marked read
  - [ ] Verify count returned

#### Delete and Archive
- [ ] **Delete notification**
  ```bash
  DELETE /notifications/<id>
  ```
  - [ ] Verify soft delete
  - [ ] Verify user can't see deleted notification

- [ ] **Archive notification**
  ```bash
  POST /notifications/<id>/archive
  ```
  - [ ] Verify isArchived = true
  - [ ] Verify archived notifications excluded from default list

#### Security
- [ ] **Test ownership validation**
  - [ ] User can only access their own notifications
  - [ ] User cannot mark another user's notification as read
  - [ ] User cannot delete another user's notification

#### Multi-Channel Delivery
- [ ] **Test in-app delivery**
  - [ ] Notification saved to database
  - [ ] deliveryStatus updated

- [ ] **Test email delivery** (if configured)
  - [ ] Email sent successfully
  - [ ] deliveryStatus.email updated

- [ ] **Test SMS delivery** (if configured)
  - [ ] SMS sent successfully
  - [ ] deliveryStatus.sms updated

#### Expiry
- [ ] **Test notification expiry**
  - [ ] Create notification with expiresAt
  - [ ] Verify expired notifications excluded from queries
  - [ ] Test cleanup function

---

## Performance Testing

### Audit Module
- [ ] Test with 10,000+ audit logs
- [ ] Verify query performance with filters
- [ ] Check index effectiveness
- [ ] Test export with large datasets

### Notifications Module
- [ ] Test with 1,000+ notifications per user
- [ ] Verify pagination performance
- [ ] Test bulk mark as read with 100+ IDs
- [ ] Check unread count query performance

---

## Security Testing

### Authentication
- [ ] All endpoints require JWT authentication
- [ ] Expired tokens are rejected
- [ ] Invalid tokens are rejected

### Authorization
- [ ] Permission-based access control works
- [ ] Users without required permissions are denied
- [ ] Role-based permissions enforced

### Input Validation
- [ ] Invalid UUIDs rejected
- [ ] Invalid enums rejected
- [ ] Required fields enforced
- [ ] String length limits enforced
- [ ] Email format validation works

### Data Protection
- [ ] User can only access their own notifications
- [ ] Audit logs cannot be modified
- [ ] Settings changes are logged (via audit interceptor)

---

## Error Handling Testing

- [ ] **Not Found errors**
  - [ ] Invalid audit log ID
  - [ ] Invalid notification ID
  - [ ] Hospital configuration not found

- [ ] **Forbidden errors**
  - [ ] Access another user's notification
  - [ ] Insufficient permissions

- [ ] **Bad Request errors**
  - [ ] Invalid DTO validation
  - [ ] Duplicate email in hospital profile

- [ ] **Internal errors**
  - [ ] Database connection failure
  - [ ] External service failure (email, SMS)

---

## Integration Testing

### Audit + Other Modules
- [ ] Create patient → Audit log created
- [ ] Update treatment → Audit log with before/after values
- [ ] Delete claim → Audit log created
- [ ] Access patient data → Marked as HIPAA-relevant

### Notifications + Settings
- [ ] Notification preferences affect delivery channels
- [ ] Quiet hours are respected
- [ ] Minimum priority filter works
- [ ] Muted categories excluded

### Notifications + Integrations
- [ ] Email integration sends emails
- [ ] SMS integration sends SMS
- [ ] Failed delivery updates status

---

## Documentation Review

- [ ] All endpoints documented in Swagger
- [ ] Request/response examples included
- [ ] Permission requirements noted
- [ ] Error responses documented

---

## Pre-Production Checklist

### Environment Variables
- [ ] Email service credentials configured
- [ ] SMS service credentials configured
- [ ] Push notification service configured
- [ ] Database connection string
- [ ] JWT secret configured

### Database
- [ ] Migrations run successfully
- [ ] Indexes created
- [ ] Initial data seeded
- [ ] Backup strategy in place

### Monitoring
- [ ] Logging configured
- [ ] Error tracking enabled
- [ ] Performance monitoring enabled
- [ ] Audit log growth monitoring

### Compliance
- [ ] HIPAA compliance verified
- [ ] Data retention policy defined
- [ ] Backup and recovery tested
- [ ] Security audit completed

### Performance
- [ ] Load testing completed
- [ ] Database query optimization
- [ ] Caching strategy implemented (if needed)
- [ ] Rate limiting configured (if needed)

---

## Production Deployment

### Pre-Deployment
- [ ] Code review completed
- [ ] All tests passing
- [ ] Documentation updated
- [ ] Changelog updated

### Deployment
- [ ] Backup database
- [ ] Run migrations
- [ ] Deploy application
- [ ] Verify deployment successful

### Post-Deployment
- [ ] Smoke tests completed
- [ ] Monitor error logs
- [ ] Monitor performance metrics
- [ ] Monitor audit log growth

### Rollback Plan
- [ ] Database rollback plan ready
- [ ] Code rollback plan ready
- [ ] Communication plan in place

---

## Ongoing Maintenance

### Daily
- [ ] Monitor error logs
- [ ] Check notification delivery success rate
- [ ] Monitor audit log growth

### Weekly
- [ ] Review audit statistics
- [ ] Check integration health
- [ ] Review notification trends

### Monthly
- [ ] Archive old audit logs (per retention policy)
- [ ] Clean up expired notifications
- [ ] Review and update permissions
- [ ] Security audit

---

## Support Contacts

- **Development Team**: [Contact Info]
- **Database Team**: [Contact Info]
- **Security Team**: [Contact Info]
- **HIPAA Compliance Officer**: [Contact Info]

---

## Issue Tracking

| Issue | Priority | Status | Assigned To | Notes |
|-------|----------|--------|-------------|-------|
|       |          |        |             |       |

---

**Checklist Version**: 1.0
**Last Updated**: January 24, 2026
**Next Review**: [Date]
