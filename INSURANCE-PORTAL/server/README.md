# CareBrew Insurance Portal Backend

Production-ready NestJS backend for insurance claims processing, fraud detection, and provider verification.

## 🎯 Project Status

### ✅ Phase 1: Foundation - COMPLETED

- ✅ NestJS project initialized with TypeScript
- ✅ All dependencies installed (TypeORM, MySQL, JWT, Passport, WebSocket, Blockchain, etc.)
- ✅ TypeORM configured with MySQL database
- ✅ Environment variables configured (.env & .env.example)
- ✅ Base entity with soft deletes (id, createdAt, updatedAt, deletedAt)
- ✅ Common decorators (@CurrentUser, @Public, @Roles)
- ✅ Authentication guards (JwtAuthGuard, RolesGuard)
- ✅ Global interceptors (TransformInterceptor)
- ✅ Global exception filter (AllExceptionsFilter)
- ✅ Swagger documentation configured
- ✅ Main.ts configured with security (Helmet, CORS, Validation)
- ✅ App.module.ts with ConfigModule and TypeORM

### 📋 Pending Implementation (Phases 2-12)

**Next:** Authentication & Users Module (Phase 2)

## 🚀 Quick Start

### 1. Database Setup
```bash
mysql -u root -p
CREATE DATABASE carebrew_insurance CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Install & Run
```bash
npm install
npm run start:dev
```

### 3. Access API
- **Swagger Docs:** http://localhost:3001/api/docs
- **API Base:** http://localhost:3001/api/v1

## 📁 Project Structure

```
src/
├── common/          # Guards, interceptors, filters, decorators
├── config/          # TypeORM, constants
├── modules/         # Feature modules (TO BE IMPLEMENTED)
├── main.ts
└── app.module.ts
```

## 🔧 Next Steps

See full implementation plan at:
`C:\Users\esgca\.claude\plans\quiet-orbiting-simon.md`

**Phase 2 (NEXT):** Implement Auth & Users Module
- User entity with RBAC (5 roles)
- JWT authentication with OTP support
- Registration, login, logout, refresh token

**Reference:** `carebrew/PATIENT-PORTAL/server/src/modules/auth/`

---

For complete documentation, see the full README in this directory.
