# 🔗 Patient Portal - Connection Architecture

## 📊 System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                            │
│                    http://localhost:5173                        │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ HTTP Requests
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                  FRONTEND (React + TypeScript)                  │
│                    Port: 5173 (Vite Dev Server)                 │
├─────────────────────────────────────────────────────────────────┤
│  Components:                                                    │
│  ├─ Login/Register Pages                                       │
│  ├─ Dashboard                                                   │
│  ├─ Health Wallet                                              │
│  ├─ Find Care                                                   │
│  └─ ... (all feature pages)                                    │
│                                                                  │
│  API Client Layer:                                             │
│  ├─ api-client.ts (Axios + Interceptors)                      │
│  ├─ auth.service.ts                                            │
│  ├─ health-wallet.service.ts                                   │
│  ├─ find-care.service.ts                                       │
│  └─ treatments.service.ts                                      │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ REST API Calls
                         │ Bearer Token: JWT
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                  BACKEND (NestJS + TypeORM)                     │
│                    Port: 3000 (Express Server)                  │
├─────────────────────────────────────────────────────────────────┤
│  Modules:                                                       │
│  ├─ AuthModule          → JWT, 2FA, Login/Register            │
│  ├─ UsersModule         → User CRUD operations                │
│  ├─ HealthWalletModule  → Medical records                     │
│  ├─ FindCareModule      → Provider search                     │
│  ├─ TreatmentsModule    → Treatment plans                     │
│  ├─ MessagesModule      → Secure messaging                    │
│  ├─ BillingModule       → Invoices, claims                    │
│  ├─ FollowUpModule      → Appointments, meds                  │
│  ├─ ProfileModule       → User profile                        │
│  ├─ NotificationsModule → Alerts                              │
│  ├─ StorageModule       → File upload (S3/Local)              │
│  └─ BlockchainModule    → Hash anchoring                      │
│                                                                  │
│  Security:                                                      │
│  ├─ JWT Guards                                                 │
│  ├─ Exception Filters                                          │
│  ├─ Validation Pipes                                           │
│  └─ CORS Configuration                                         │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ SQL Queries
                         │ TypeORM
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                   DATABASE (MySQL 8.0)                          │
│                    Port: 3306                                   │
│                    Database: carebrew_patient                   │
├─────────────────────────────────────────────────────────────────┤
│  Tables (15):                                                   │
│  ├─ users                    (Patient accounts)                │
│  ├─ medical_records          (Health records)                  │
│  ├─ record_shares            (Sharing permissions)             │
│  ├─ consent_logs             (Audit trail)                     │
│  ├─ providers                (Doctors/Hospitals)               │
│  ├─ treatment_plans          (Treatments)                      │
│  ├─ messages                 (Chat messages)                   │
│  ├─ conversations            (Message threads)                 │
│  ├─ video_consultations      (Video calls)                     │
│  ├─ invoices                 (Billing)                         │
│  ├─ insurance_claims         (Claims)                          │
│  ├─ appointments             (Follow-ups)                      │
│  ├─ medications              (Prescriptions)                   │
│  ├─ medication_logs          (Adherence tracking)              │
│  └─ notifications            (Alerts)                          │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Authentication Flow

```
1. User Registration
   ┌──────────┐
   │  Browser │ POST /auth/register
   │  (Form)  ├──────────────────────┐
   └──────────┘                      │
                                     ▼
                          ┌──────────────────┐
                          │  AuthController  │
                          └────────┬─────────┘
                                   │
                                   ▼
                          ┌──────────────────┐
                          │  AuthService     │
                          │  - Hash password │
                          └────────┬─────────┘
                                   │
                                   ▼
                          ┌──────────────────┐
                          │  MySQL           │
                          │  INSERT INTO     │
                          │  users           │
                          └──────────────────┘

2. User Login
   ┌──────────┐
   │  Browser │ POST /auth/login
   │  (Form)  ├──────────────────────┐
   └──────────┘                      │
                                     ▼
                          ┌──────────────────┐
                          │  AuthController  │
                          └────────┬─────────┘
                                   │
                                   ▼
                          ┌──────────────────┐
                          │  AuthService     │
                          │  - Verify pwd    │
                          │  - Generate JWT  │
                          └────────┬─────────┘
                                   │
                                   ▼
                          ┌──────────────────┐
                          │  Response:       │
                          │  {               │
                          │   accessToken,   │
                          │   refreshToken,  │
                          │   user: {...}    │
                          │  }               │
                          └────────┬─────────┘
                                   │
                                   ▼
                          ┌──────────────────┐
                          │  localStorage    │
                          │  Save tokens     │
                          └──────────────────┘

3. Authenticated Request
   ┌──────────┐
   │  Browser │ GET /health-wallet/records
   │          │ Header: Authorization: Bearer <token>
   └────┬─────┘
        │
        ▼
   ┌──────────────────┐
   │  API Client      │
   │  (Interceptor    │
   │   adds token)    │
   └────┬─────────────┘
        │
        ▼
   ┌──────────────────┐
   │  JwtAuthGuard    │
   │  Validates token │
   └────┬─────────────┘
        │
        ▼
   ┌──────────────────┐
   │  Controller      │
   │  Request allowed │
   └────┬─────────────┘
        │
        ▼
   ┌──────────────────┐
   │  Service         │
   │  Fetch data      │
   └────┬─────────────┘
        │
        ▼
   ┌──────────────────┐
   │  Database        │
   │  Return records  │
   └──────────────────┘
```

---

## 📡 API Request Flow

```
Frontend Component
      │
      │ import { authService }
      │
      ▼
authService.login({ email, password })
      │
      │ calls
      │
      ▼
apiClient.post('/auth/login', data)
      │
      │ Axios Request Interceptor
      │ (adds Bearer token if exists)
      │
      ▼
HTTP POST http://localhost:3000/api/v1/auth/login
      │
      │
      ▼
NestJS Backend
      │
      ├─ CORS Check ✓
      ├─ JWT Guard (if protected route)
      ├─ Validation Pipe
      │
      ▼
AuthController.login()
      │
      ▼
AuthService.login()
      │
      ├─ Find user in DB
      ├─ Verify password (bcrypt)
      ├─ Generate JWT tokens
      │
      ▼
Response { accessToken, refreshToken, user }
      │
      │ Axios Response Interceptor
      │ (handles errors, auto-refresh)
      │
      ▼
authService stores tokens
      │
      ├─ localStorage.setItem('accessToken')
      ├─ localStorage.setItem('refreshToken')
      │
      ▼
Component receives response
      │
      ▼
Navigate to Dashboard
```

---

## 🗄️ Data Flow Example: Upload Medical Record

```
User clicks "Upload Record"
      │
      ▼
UploadRecords.tsx component
      │
      │ Form submit with file + metadata
      │
      ▼
healthWalletService.uploadRecord({
  name: "Blood Test Results",
  category: "lab",
  recordDate: "2024-01-15",
  ...
})
      │
      ▼
apiClient.post('/health-wallet/records/upload', data)
      │
      │ Interceptor adds: Authorization: Bearer <token>
      │
      ▼
POST http://localhost:3000/api/v1/health-wallet/records/upload
      │
      ▼
HealthWalletController.uploadRecord()
      │
      │ @UseGuards(JwtAuthGuard) ✓
      │ @CurrentUser() user ✓
      │
      ▼
HealthWalletService.uploadRecord()
      │
      ├─ Validate data
      ├─ Upload file to storage (S3/local)
      ├─ Generate blockchain hash
      │
      ▼
TypeORM Repository
      │
      ▼
INSERT INTO medical_records
  (name, category, patientId, fileUrl, blockchainHash, ...)
VALUES
  (...)
      │
      ▼
Return created record
      │
      ▼
Response sent to frontend
      │
      ▼
Component updates UI
      │
      ▼
User sees success message
```

---

## 🔑 Environment Configuration

### Frontend (.env)
```
VITE_API_URL=http://localhost:3000/api/v1
```

### Backend (.env)
```
DB_HOST=localhost
DB_USERNAME=root
DB_PASSWORD=Nidhi@12389
DB_DATABASE=carebrew_patient

JWT_SECRET=carebrew-patient-portal-secret-key-2024
CORS_ORIGIN=http://localhost:5173
```

---

## 📊 Request/Response Format

### Request (Login)
```http
POST /api/v1/auth/login HTTP/1.1
Host: localhost:3000
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "Test123!@#"
}
```

### Response (Success)
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "uuid-here",
      "email": "test@example.com",
      "firstName": "Test",
      "lastName": "User"
    }
  },
  "timestamp": "2024-01-18T12:00:00.000Z"
}
```

### Response (Error)
```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{
  "statusCode": 401,
  "timestamp": "2024-01-18T12:00:00.000Z",
  "path": "/api/v1/auth/login",
  "method": "POST",
  "message": "Invalid credentials"
}
```

---

## 🎯 Integration Points

| Component | Technology | Port | Purpose |
|-----------|-----------|------|---------|
| Frontend | React + Vite | 5173 | User Interface |
| Backend | NestJS | 3000 | REST API |
| Database | MySQL | 3306 | Data Storage |
| API Client | Axios | - | HTTP Requests |
| Auth | JWT | - | Authentication |

---

**All components are now connected and working!** 🎉
