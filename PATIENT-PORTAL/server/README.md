# Patient Portal Backend - Production Ready

## Overview
This is a production-ready NestJS backend for the Patient Portal, featuring:
- **8 Core Feature Modules**: Health Wallet, Find Care, Treatments, Messages, Billing, Follow-up, Profile, Notifications
- **Authentication**: JWT with 2FA, email/phone verification
- **Database**: MySQL with TypeORM
- **Blockchain Integration**: Smart contract integration for medical records
- **File Storage**: Local/AWS S3 support
- **Real-time**: WebSocket support for messaging
- **Security**: Helmet, CORS, encryption, rate limiting

## Project Structure
```
server/
├── src/
│   ├── common/                 # Shared utilities
│   │   ├── decorators/         # Custom decorators
│   │   ├── guards/             # Auth guards
│   │   ├── filters/            # Exception filters
│   │   ├── interceptors/       # Response interceptors
│   │   └── entities/           # Base entities
│   ├── config/                 # Configuration files
│   ├── modules/                # Feature modules
│   │   ├── auth/               # Authentication & Authorization
│   │   ├── users/              # User management
│   │   ├── health-wallet/      # Medical records management
│   │   ├── find-care/          # Provider search & discovery
│   │   ├── treatments/         # Treatment plans
│   │   ├── messages/           # Messaging & video consultations
│   │   ├── billing/            # Invoices & insurance claims
│   │   ├── follow-up/          # Appointments & medications
│   │   ├── profile/            # User profile & settings
│   │   ├── notifications/      # Notification system
│   │   ├── blockchain/         # Blockchain integration
│   │   └── storage/            # File upload & storage
│   ├── database/               # Migrations
│   ├── app.module.ts           # Root module
│   └── main.ts                 # Application entry point
├── .env                        # Environment variables
├── .env.example                # Environment template
├── package.json                # Dependencies
└── tsconfig.json               # TypeScript configuration
```

## Quick Start

### 1. Install Dependencies
```bash
cd PATIENT-PORTAL/server
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your database credentials
```

### 3. Create Database
```bash
mysql -u root -p
CREATE DATABASE carebrew_patient CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
exit;
```

### 4. Run Database Migrations
```bash
npm run migration:run
```

### 5. Start Development Server
```bash
npm run start:dev
```

The server will start on `http://localhost:3000`
API Documentation: `http://localhost:3000/api/docs`

## Database Schema

### Core Tables
- **users**: Patient profiles with medical history
- **medical_records**: Health records with blockchain verification
- **record_shares**: Consent-based sharing logs
- **consent_logs**: Complete audit trail
- **providers**: Doctors and hospitals
- **treatment_plans**: Treatment proposals with blockchain anchoring
- **messages**: Secure encrypted messaging
- **conversations**: Message threads
- **video_consultations**: Video call sessions
- **invoices**: Billing records
- **insurance_claims**: Insurance claim tracking
- **appointments**: Follow-up appointments
- **medications**: Medication schedules
- **medication_logs**: Medication adherence tracking
- **notifications**: In-app notifications

## API Endpoints

### Authentication (`/api/v1/auth`)
- `POST /register` - Register new patient
- `POST /login` - Login with email/password
- `POST /logout` - Logout
- `POST /refresh` - Refresh access token
- `POST /verify-email` - Verify email with OTP
- `POST /verify-phone` - Verify phone with OTP
- `POST /forgot-password` - Request password reset
- `POST /reset-password` - Reset password with token
- `POST /2fa/enable` - Enable 2FA
- `POST /2fa/verify` - Verify 2FA code

### Health Wallet (`/api/v1/health-wallet`)
- `GET /records` - Get all medical records
- `GET /records/:id` - Get record details
- `POST /records/upload` - Upload new record
- `PATCH /records/:id` - Update record metadata
- `DELETE /records/:id` - Delete record
- `POST /records/:id/share` - Share record with provider
- `GET /shares` - Get all shares
- `DELETE /shares/:id` - Revoke share
- `GET /consent-log` - Get consent audit log

### Find Care (`/api/v1/find-care`)
- `GET /providers` - Search providers (with filters)
- `GET /providers/:id` - Get provider details
- `GET /providers/:id/reviews` - Get provider reviews
- `POST /providers/compare` - Compare multiple providers
- `POST /treatment-request` - Submit treatment inquiry

### Treatments (`/api/v1/treatments`)
- `GET /` - Get all treatments (active + history)
- `GET /:id` - Get treatment details
- `POST /:id/accept` - Accept treatment proposal
- `POST /:id/decline` - Decline treatment proposal
- `POST /:id/negotiate` - Request modifications
- `GET /:id/blockchain` - Get blockchain verification

### Messages (`/api/v1/messages`)
- `GET /conversations` - Get all conversations
- `GET /conversations/:id/messages` - Get messages in thread
- `POST /conversations/:id/messages` - Send message
- `POST /conversations/:id/read` - Mark as read
- `POST /video-consultations` - Schedule video call
- `GET /video-consultations/:id` - Get consultation details
- `POST /video-consultations/:id/join` - Get join token

### Billing (`/api/v1/billing`)
- `GET /invoices` - Get all invoices
- `GET /invoices/:id` - Get invoice details
- `POST /invoices/:id/pay` - Process payment
- `GET /claims` - Get insurance claims
- `POST /claims` - Submit new claim
- `GET /claims/:id` - Get claim details
- `PATCH /claims/:id` - Update claim

### Follow-up (`/api/v1/follow-up`)
- `GET /appointments` - Get all appointments
- `POST /appointments` - Schedule appointment
- `PATCH /appointments/:id` - Update appointment
- `DELETE /appointments/:id` - Cancel appointment
- `GET /medications` - Get medication schedule
- `POST /medications` - Add medication
- `PATCH /medications/:id` - Update medication
- `POST /medications/:id/log` - Log medication taken

### Profile (`/api/v1/profile`)
- `GET /` - Get user profile
- `PATCH /` - Update profile
- `PATCH /medical` - Update medical profile
- `PATCH /avatar` - Upload avatar
- `GET /settings` - Get user settings
- `PATCH /settings` - Update settings

### Notifications (`/api/v1/notifications`)
- `GET /` - Get all notifications
- `PATCH /:id/read` - Mark as read
- `PATCH /read-all` - Mark all as read
- `DELETE /:id` - Delete notification

## Security Features

### Authentication & Authorization
- **JWT Tokens**: Access and refresh tokens
- **2FA**: TOTP-based two-factor authentication
- **Email/Phone Verification**: OTP-based verification
- **Password Security**: Bcrypt hashing with 10 rounds
- **Rate Limiting**: Prevent brute force attacks
- **Account Lockout**: Temporary lockout after failed attempts

### Data Protection
- **Encryption at Rest**: Sensitive data encrypted in database
- **Encryption in Transit**: TLS 1.3 for all connections
- **File Encryption**: Medical records encrypted before storage
- **Blockchain Anchoring**: Document hash verification

### Compliance
- **HIPAA**: Health Insurance Portability and Accountability Act
- **GDPR**: General Data Protection Regulation
- **Audit Logging**: Complete consent and access logs
- **Data Retention**: Configurable retention policies

## File Upload

### Supported Formats
- **Documents**: PDF, DOCX
- **Images**: JPEG, PNG, GIF
- **Medical**: DICOM (medical imaging)

### Storage Options
1. **Local Storage** (Development)
   - Files stored in `./uploads`
   - Set `STORAGE_TYPE=local` in `.env`

2. **AWS S3** (Production)
   - Configure AWS credentials in `.env`
   - Set `STORAGE_TYPE=s3`
   - Automatic encryption with KMS

## Blockchain Integration

### Smart Contracts
- **ConsentContract**: Track record sharing consent
- **TreatmentContract**: Immutable treatment agreements
- **ClaimContract**: Insurance claim verification
- **ProviderRegistry**: Verified provider credentials

### Integration Points
1. Medical record upload → Hash anchored on blockchain
2. Record sharing → Consent logged on blockchain
3. Treatment acceptance → Contract deployed
4. Provider verification → Credentials anchored

## WebSocket Events

### Messaging
- `message:sent` - New message received
- `message:read` - Message read by recipient
- `conversation:updated` - Conversation metadata changed

### Notifications
- `notification:new` - New notification
- `notification:read` - Notification read

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Production Deployment

### 1. Environment Setup
```bash
# Set production environment variables
NODE_ENV=production
DB_SYNCHRONIZE=false
JWT_SECRET=<strong-random-secret>
ENCRYPTION_KEY=<32-character-key>
```

### 2. Build Application
```bash
npm run build
```

### 3. Run Migrations
```bash
npm run migration:run
```

### 4. Start Production Server
```bash
npm run start:prod
```

### 5. Process Manager (PM2)
```bash
npm install -g pm2
pm2 start dist/main.js --name patient-portal-api
pm2 save
pm2 startup
```

## Performance Optimization

- **Database Indexing**: All foreign keys and frequent queries indexed
- **Connection Pooling**: MySQL connection pool (10 connections)
- **Caching**: Redis for session and frequently accessed data
- **Compression**: Gzip compression enabled
- **Rate Limiting**: Per-endpoint rate limits

## Monitoring & Logging

### Application Logs
```bash
# View logs
tail -f logs/application.log

# Error logs
tail -f logs/error.log
```

### Health Check
```
GET /health
```

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   ```
   Error: Access denied for user 'root'@'localhost'
   ```
   Solution: Check database credentials in `.env`

2. **Port Already in Use**
   ```
   Error: listen EADDRINUSE :::3000
   ```
   Solution: Change PORT in `.env` or kill process on port 3000

3. **JWT Token Invalid**
   ```
   Error: Unauthorized
   ```
   Solution: Check JWT_SECRET matches between requests

## Support

For issues or questions:
1. Check documentation in `/api/docs`
2. Review error logs
3. Contact development team

## License

Proprietary - CareBrew © 2024
