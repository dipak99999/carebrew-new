# Supporting Modules - Architecture Diagram

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Hospital Admin Portal                            │
│                            NestJS Application                             │
└─────────────────────────────────────────────────────────────────────────┘
                                     │
                ┌────────────────────┼────────────────────┐
                │                    │                    │
                ▼                    ▼                    ▼
    ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
    │  Audit Module    │  │ Settings Module  │  │ Notifications    │
    │                  │  │                  │  │     Module       │
    └──────────────────┘  └──────────────────┘  └──────────────────┘
```

---

## Audit Module Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                            Audit Module                                  │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                      Global Audit Interceptor                            │
│  • Intercepts all POST/PUT/PATCH/DELETE requests                        │
│  • Captures user info, request metadata, data changes                   │
│  • Marks PHI-related endpoints as HIPAA-relevant                        │
│  • Logs success/failure status                                          │
└─────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         Audit Controller                                 │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │ GET /audit              → List audit logs (with filters)           │ │
│  │ GET /audit/export       → Export to CSV                            │ │
│  │ GET /audit/access-log   → PHI access logs (HIPAA)                  │ │
│  │ GET /audit/statistics   → Dashboard statistics                     │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          Audit Service                                   │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │ • log()                  → Create audit log entry                  │ │
│  │ • findAll()              → Query with filters & pagination         │ │
│  │ • exportAuditTrail()     → Generate CSV export                     │ │
│  │ • getAccessLog()         → HIPAA-relevant logs only                │ │
│  │ • findByEntity()         → Get logs for specific entity            │ │
│  │ • getUserActivity()      → User's recent activity                  │ │
│  │ • getStatistics()        → Aggregate statistics                    │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    PostgreSQL - audit_logs Table                         │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │ • User Info: userId, userEmail, userRole                           │ │
│  │ • Action: action, entityType, entityId                             │ │
│  │ • Request: httpMethod, endpoint, ipAddress, userAgent              │ │
│  │ • Changes: oldValues, newValues, changes                           │ │
│  │ • Status: status, errorMessage                                     │ │
│  │ • HIPAA: isHipaaRelevant, dataAccessReason                         │ │
│  │ • Timestamps: createdAt, updatedAt                                 │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

### Audit Flow Diagram

```
Client Request
      │
      ▼
┌──────────────┐
│ JWT Auth     │ → Authenticate user
└──────────────┘
      │
      ▼
┌──────────────┐
│ Permissions  │ → Check permissions
└──────────────┘
      │
      ▼
┌──────────────────────────────────┐
│ Audit Log Interceptor            │
│ • Before Handler:                │
│   - Capture user info            │
│   - Capture request metadata     │
│   - Capture request body         │
│ • After Handler (Success):       │
│   - Log with response data       │
│   - Mark as SUCCESS              │
│ • Catch Error:                   │
│   - Log with error details       │
│   - Mark as ERROR/FAILURE        │
└──────────────────────────────────┘
      │
      ▼
┌──────────────┐
│ Route Handler│ → Execute business logic
└──────────────┘
      │
      ▼
┌──────────────────────────────────┐
│ Audit Service                    │
│ • Save audit log to database     │
│ • Async operation (non-blocking) │
└──────────────────────────────────┘
      │
      ▼
Response to Client
```

---

## Settings Module Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          Settings Module                                 │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                       Settings Controller                                │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │ Hospital Management:                                               │ │
│  │   GET  /settings/hospital      → Get hospital profile             │ │
│  │   PUT  /settings/hospital      → Update hospital                  │ │
│  │                                                                    │ │
│  │ Integrations:                                                      │ │
│  │   GET  /settings/integrations  → Get integration settings         │ │
│  │   PUT  /settings/integrations  → Update integrations              │ │
│  │   GET  /settings/integrations/validate → Validate integration     │ │
│  │                                                                    │ │
│  │ Notifications:                                                     │ │
│  │   GET  /settings/notifications → Get notification preferences     │ │
│  │   PUT  /settings/notifications → Update preferences               │ │
│  │                                                                    │ │
│  │ Combined:                                                          │ │
│  │   GET  /settings/all           → Get all settings                 │ │
│  │   PUT  /settings/reset         → Reset to defaults                │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        Settings Service                                  │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │ Hospital:                                                          │ │
│  │ • getHospitalProfile()         → Fetch hospital config             │ │
│  │ • updateHospitalProfile()      → Update hospital details           │ │
│  │                                                                    │ │
│  │ Integrations:                                                      │ │
│  │ • getIntegrations()            → Fetch integrations                │ │
│  │ • updateIntegrations()         → Update integrations               │ │
│  │ • validateIntegration()        → Test connection                   │ │
│  │                                                                    │ │
│  │ Notifications:                                                     │ │
│  │ • getNotificationPreferences() → Fetch preferences                 │ │
│  │ • updateNotificationPreferences() → Update preferences             │ │
│  │                                                                    │ │
│  │ Combined:                                                          │ │
│  │ • getAllSettings()             → Combined view                     │ │
│  │ • resetSettings()              → Reset to defaults                 │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                   PostgreSQL - hospitals Table                           │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │ Basic Info: name, registrationNumber, type, email, phone           │ │
│  │ Address: address (JSON)                                            │ │
│  │ Facilities: totalBeds, icuBeds, departments, specializations       │ │
│  │ Accreditations: accreditations, certifications (JSON)              │ │
│  │ Working Hours: workingHours (JSON)                                 │ │
│  │ Financial: taxId, bankAccount (JSON)                               │ │
│  │ Branding: logo, timezone, currency, defaultLanguage                │ │
│  │ Settings: settings (JSON) → includes integrations, notifications   │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

### Settings Structure

```
Hospital Entity
└── settings (JSON)
    ├── integrations
    │   ├── email         → SendGrid, AWS SES, etc.
    │   ├── sms           → Twilio, AWS SNS, etc.
    │   ├── paymentGateway → Stripe, PayPal, etc.
    │   ├── ehr           → Epic, Cerner, etc.
    │   ├── lab           → LabCorp, Quest, etc.
    │   ├── insurance     → Availity, etc.
    │   └── custom        → Custom integrations
    │
    ├── notificationPreferences
    │   ├── enabled
    │   ├── preferences   → By notification type
    │   ├── quietHours
    │   ├── digest
    │   ├── minimumPriority
    │   └── mutedCategories
    │
    └── general
        └── Custom settings
```

---

## Notifications Module Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       Notifications Module                               │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                    Notifications Controller                              │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │ POST   /notifications              → Create notification (admin)   │ │
│  │ GET    /notifications              → Get user's notifications      │ │
│  │ GET    /notifications/unread-count → Unread count                  │ │
│  │ POST   /notifications/:id/read     → Mark as read                  │ │
│  │ POST   /notifications/read-multiple → Mark multiple as read        │ │
│  │ POST   /notifications/read-all     → Mark all as read              │ │
│  │ DELETE /notifications/:id          → Delete notification           │ │
│  │ POST   /notifications/:id/archive  → Archive notification          │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                      Notifications Service                               │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │ Core:                                                              │ │
│  │ • create()                     → Create notification               │ │
│  │ • findUserNotifications()      → Get user's notifications          │ │
│  │ • getUnreadCount()             → Count unread                      │ │
│  │                                                                    │ │
│  │ Mark as Read:                                                      │ │
│  │ • markAsRead()                 → Single notification               │ │
│  │ • markMultipleAsRead()         → Multiple notifications            │ │
│  │ • markAllAsRead()              → All user notifications            │ │
│  │                                                                    │ │
│  │ Management:                                                        │ │
│  │ • deleteNotification()         → Soft delete                       │ │
│  │ • archiveNotification()        → Archive                           │ │
│  │ • cleanupExpiredNotifications() → Cleanup job                      │ │
│  │                                                                    │ │
│  │ Delivery:                                                          │ │
│  │ • sendViaChannels()            → Multi-channel delivery            │ │
│  │ • sendEmail()                  → Email delivery (placeholder)      │ │
│  │ • sendSms()                    → SMS delivery (placeholder)        │ │
│  │ • sendPushNotification()       → Push delivery (placeholder)       │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                PostgreSQL - notifications Table                          │
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │ User: userId (foreign key to users)                               │ │
│  │ Content: type, title, message, priority, category                  │ │
│  │ Action: actionUrl, actionLabel                                     │ │
│  │ Entity: entityType, entityId (polymorphic)                         │ │
│  │ Delivery: channels, deliveryStatus (JSON)                          │ │
│  │ Status: isRead, readAt, isArchived                                 │ │
│  │ Metadata: metadata (JSON)                                          │ │
│  │ Expiry: expiresAt                                                  │ │
│  │ Timestamps: createdAt, updatedAt, deletedAt                        │ │
│  └────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

### Notification Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       Notification Creation Flow                         │
└─────────────────────────────────────────────────────────────────────────┘

Business Event
(e.g., Treatment Created)
      │
      ▼
┌──────────────────────────┐
│ Call Notifications       │
│ Service.create()         │
└──────────────────────────┘
      │
      ▼
┌──────────────────────────┐
│ Validate User Exists     │
└──────────────────────────┘
      │
      ▼
┌──────────────────────────┐
│ Create Notification      │
│ Record in Database       │
└──────────────────────────┘
      │
      ▼
┌──────────────────────────────────────────────┐
│ Send via Specified Channels                  │
│  ┌──────────────────────────────────────────┐│
│  │ IN_APP  → Already in database            ││
│  │ EMAIL   → Send via email service         ││
│  │ SMS     → Send via SMS service           ││
│  │ PUSH    → Send via push service          ││
│  └──────────────────────────────────────────┘│
└──────────────────────────────────────────────┘
      │
      ▼
┌──────────────────────────┐
│ Update Delivery Status   │
│ in Database              │
└──────────────────────────┘
      │
      ▼
Return Notification Object
```

---

## Module Interactions

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       Cross-Module Integration                           │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐
│  Any Module      │
│  (Patients,      │
│   Treatments,    │────┐
│   Claims, etc.)  │    │
└──────────────────┘    │
                        │
                        │ User performs action
                        │ (Create, Update, Delete)
                        │
                        ▼
              ┌──────────────────────┐
              │ Audit Log Interceptor│
              │ (Automatically logs) │
              └──────────────────────┘
                        │
                        ▼
              ┌──────────────────────┐
              │   Audit Service      │
              │   Creates log entry  │
              └──────────────────────┘

┌──────────────────┐
│  Business Logic  │
│  (e.g., Create   │────┐
│   Treatment)     │    │
└──────────────────┘    │
                        │ Notify user
                        │
                        ▼
              ┌──────────────────────┐
              │ Notifications Service│
              │ Creates notification │
              └──────────────────────┘
                        │
                        │ Check preferences
                        ▼
              ┌──────────────────────┐
              │  Settings Service    │
              │  Get notification    │
              │  preferences         │
              └──────────────────────┘
                        │
                        │ Delivery channels
                        ▼
              ┌──────────────────────┐
              │ Email/SMS/Push       │
              │ Services             │
              └──────────────────────┘
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          Complete Data Flow                              │
└─────────────────────────────────────────────────────────────────────────┘

  Client Application
         │
         │ HTTP Request
         │ (Authorization: Bearer <token>)
         │
         ▼
  ┌──────────────┐
  │ API Gateway  │
  │ (NestJS)     │
  └──────────────┘
         │
         ├─────────────────────────────────────┐
         │                                     │
         ▼                                     ▼
  ┌──────────────┐                    ┌──────────────┐
  │ JWT Auth     │                    │ Audit        │
  │ Guard        │                    │ Interceptor  │
  └──────────────┘                    └──────────────┘
         │                                     │
         ▼                                     │
  ┌──────────────┐                            │
  │ Permissions  │                            │
  │ Guard        │                            │
  └──────────────┘                            │
         │                                     │
         ▼                                     │
  ┌──────────────┐                            │
  │ Controller   │◄───────────────────────────┘
  └──────────────┘
         │
         ▼
  ┌──────────────┐
  │ Service      │
  └──────────────┘
         │
         ├──────────────┬──────────────┬──────────────┐
         │              │              │              │
         ▼              ▼              ▼              ▼
  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
  │ Audit DB │  │Settings  │  │ Notifs   │  │ Other    │
  │ (logs)   │  │ DB       │  │ DB       │  │ Services │
  └──────────┘  └──────────┘  └──────────┘  └──────────┘
```

---

## Security Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         Security Layers                                  │
└─────────────────────────────────────────────────────────────────────────┘

Layer 1: Authentication
┌──────────────────────────────────────────────────────────────────────┐
│ JWT Authentication Guard                                             │
│ • Validates JWT token                                                │
│ • Extracts user information                                          │
│ • Attaches user to request object                                    │
└──────────────────────────────────────────────────────────────────────┘

Layer 2: Authorization
┌──────────────────────────────────────────────────────────────────────┐
│ Permission-Based Guard                                               │
│ • Checks user's permissions                                          │
│ • Validates against required permissions                             │
│ • Denies access if insufficient permissions                          │
└──────────────────────────────────────────────────────────────────────┘

Layer 3: Validation
┌──────────────────────────────────────────────────────────────────────┐
│ Input Validation (class-validator)                                   │
│ • Validates request DTOs                                             │
│ • Type checking                                                      │
│ • Format validation                                                  │
│ • Sanitizes input                                                    │
└──────────────────────────────────────────────────────────────────────┘

Layer 4: Business Logic
┌──────────────────────────────────────────────────────────────────────┐
│ Service Layer Security                                               │
│ • User ownership validation                                          │
│ • Additional business rule checks                                    │
│ • Data access control                                                │
└──────────────────────────────────────────────────────────────────────┘

Layer 5: Audit
┌──────────────────────────────────────────────────────────────────────┐
│ Audit Log Interceptor                                                │
│ • Logs all mutations                                                 │
│ • Tracks user actions                                                │
│ • HIPAA compliance logging                                           │
└──────────────────────────────────────────────────────────────────────┘
```

---

## HIPAA Compliance Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    HIPAA Compliance Components                           │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────┐
│ PHI Access Tracking                                                  │
│ • All PHI endpoints marked as HIPAA-relevant                         │
│ • Automatic logging of who, what, when, where                        │
│ • Before/after value tracking                                        │
│ • Access reason field                                                │
└──────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────┐
│ Audit Trail                                                          │
│ • Immutable audit logs                                               │
│ • User identification                                                │
│ • Timestamp tracking                                                 │
│ • Action tracking                                                    │
│ • IP address logging                                                 │
└──────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────┐
│ Compliance Reporting                                                 │
│ • PHI access log endpoint                                            │
│ • CSV export for audits                                              │
│ • Date range filtering                                               │
│ • User-specific reports                                              │
└──────────────────────────────────────────────────────────────────────┘

PHI-Related Endpoints (Auto-logged):
• /patients/*
• /medical-history/*
• /treatments/*
• /documents/*
• /claims/*
• /invoices/*
```

---

## Deployment Considerations

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       Production Deployment                              │
└─────────────────────────────────────────────────────────────────────────┘

Application Layer:
┌──────────────────────────────────────────────────────────────────────┐
│ NestJS Application                                                   │
│ • Audit Module                                                       │
│ • Settings Module                                                    │
│ • Notifications Module                                               │
│ • Global Audit Interceptor                                           │
└──────────────────────────────────────────────────────────────────────┘

Database Layer:
┌──────────────────────────────────────────────────────────────────────┐
│ PostgreSQL                                                           │
│ • audit_logs table (indexed)                                         │
│ • hospitals table                                                    │
│ • notifications table (indexed)                                      │
│ • users table (relation)                                             │
└──────────────────────────────────────────────────────────────────────┘

External Services:
┌──────────────────────────────────────────────────────────────────────┐
│ Email Service (SendGrid, AWS SES)                                    │
│ SMS Service (Twilio, AWS SNS)                                        │
│ Push Notifications (Firebase, OneSignal)                             │
└──────────────────────────────────────────────────────────────────────┘

Monitoring:
┌──────────────────────────────────────────────────────────────────────┐
│ • Audit log growth monitoring                                        │
│ • Failed notification tracking                                       │
│ • Integration health checks                                          │
│ • Performance metrics                                                │
└──────────────────────────────────────────────────────────────────────┘
```

---

This architecture supports:
✅ Scalability
✅ HIPAA Compliance
✅ Security
✅ Modularity
✅ Maintainability
✅ Extensibility
