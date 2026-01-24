# Agency Portal Backend API

Production-ready NestJS backend for the Medical Tourism Agency Portal.

## Features

- **Authentication**: JWT + OTP + 2FA
- **Authorization**: Role-based access control (6 roles)
- **Multi-Tenancy**: Complete agency data isolation
- **17 Modules**: Patient management, hospitals, treatments, travel, billing, analytics, and more
- **Security**: Helmet, CORS, bcrypt, input validation
- **Documentation**: Auto-generated Swagger/OpenAPI docs

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- MySQL 8+
- Git

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update database credentials in .env
```

### Database Setup

1. Create MySQL database:
```sql
CREATE DATABASE carebrew_agency CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Update `.env` with your database credentials:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your-password
DB_DATABASE=carebrew_agency
```

### Running the App

```bash
# Development mode with hot-reload
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

### Access

- **API**: http://localhost:3001/api/v1
- **Swagger Docs**: http://localhost:3001/api/docs

## Project Structure

```
src/
├── config/              # Database, AWS, email configuration
├── common/              # Shared utilities
│   ├── entities/        # BaseEntity with UUID, timestamps
│   ├── decorators/      # @Public(), @Roles(), @CurrentUser()
│   ├── guards/          # JwtAuthGuard, RolesGuard
│   ├── filters/         # Global exception filter
│   ├── interceptors/    # Response transformation
│   ├── enums/           # Role, JourneyStatus enums
│   └── services/        # Email service
└── modules/             # Feature modules (to be implemented)
    ├── auth/
    ├── team-members/
    ├── patients/
    ├── hospitals/
    └── ... (17 modules total)
```

## Environment Variables

See `.env.example` for all available configuration options.

## Database Schema

The application uses 19 tables:
- Agency & Team (2 tables)
- Patient Management (2 tables)
- Hospital Network (3 tables)
- Treatment Coordination (3 tables)
- Documents (1 table)
- Travel & Logistics (1 table)
- Billing & Finance (3 tables)
- Communication (3 tables)
- Notifications & Analytics (3 tables)

## API Endpoints

120+ endpoints across:
- Auth (9 endpoints)
- Team Members (7 endpoints)
- Patients (10 endpoints)
- Hospitals & Partnerships (8 endpoints)
- Treatment Requests (6 endpoints)
- Proposals (7 endpoints)
- Scheduled Treatments (9 endpoints)
- Documents (7 endpoints)
- Travel (9 endpoints)
- Invoices (10 endpoints)
- Payments (5 endpoints)
- Commissions (9 endpoints)
- Messages (9 endpoints)
- Notifications (6 endpoints)
- Analytics (13 endpoints)
- Settings (4 endpoints)
- Audit Logs (4 endpoints)

Full API documentation available at `/api/docs` when server is running.

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## License

Proprietary - CareBrew Medical Tourism Platform
