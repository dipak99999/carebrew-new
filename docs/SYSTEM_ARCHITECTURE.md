# System Architecture

This document outlines the technical architecture of the MediBridge platform.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
├──────────────┬──────────────┬──────────────┬──────────────┬────────────────┤
│ Patient App  │ Doctor Portal│ Hospital     │ Agency Portal│ Insurance      │
│ (Flutter)    │ (Next.js)    │ Admin Portal │ (Next.js)    │ Portal         │
│              │              │ (Next.js)    │              │ (Next.js)      │
└──────────────┴──────────────┴──────────────┴──────────────┴────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              API GATEWAY (Kong)                              │
│         Rate Limiting │ Authentication │ Routing │ Logging                  │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           IDENTITY SERVICE                                   │
│              OAuth 2.0 │ JWT │ 2FA │ Biometric │ DID (future)              │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            CORE SERVICES                                     │
├────────────┬────────────┬────────────┬────────────┬────────────────────────┤
│ Patient    │ Provider   │ Treatment  │ Appointment│ Messaging              │
│ Service    │ Service    │ Service    │ Service    │ Service                │
├────────────┼────────────┼────────────┼────────────┼────────────────────────┤
│ Billing    │ Claims     │ Consent    │ Notification│ Analytics             │
│ Service    │ Service    │ Service    │ Service    │ Service                │
└────────────┴────────────┴────────────┴────────────┴────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        INTEROPERABILITY LAYER                                │
│         FHIR Adapter │ HL7 Adapter │ DICOM Handler │ PDF Parser            │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          BLOCKCHAIN LAYER                                    │
│    ProviderRegistry │ ConsentContract │ TreatmentContract │ ClaimContract  │
│                      (Hyperledger Fabric / Quorum)                          │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            DATA LAYER                                        │
├──────────────────┬──────────────────┬──────────────────┬───────────────────┤
│ MongoDB Atlas    │ AWS S3 + KMS     │ Redis            │ Kafka/RabbitMQ    │
│ (Multi-tenant)   │ (File Storage)   │ (Cache)          │ (Message Queue)   │
└──────────────────┴──────────────────┴──────────────────┴───────────────────┘
```

---

## Architecture Layers

| Layer | Components | Technology |
|-------|------------|------------|
| Client Layer | Patient App, Doctor Portal, Hospital Admin, Agency Portal, Insurance Portal | Flutter (Mobile), Next.js (Web) |
| API Gateway | Rate Limiting, Authentication, Routing, Logging | Kong |
| Identity Service | OAuth 2.0, JWT Tokens, 2FA, Biometric, DID (future) | Custom NestJS Service |
| Core Services | Patient, Provider, Treatment, Appointment, Messaging, Notification, Billing, Claims | NestJS Microservices |
| Consent Service | Role-Based Access, Time-Bound Permissions, Audit Log | Custom NestJS Service |
| Interoperability | FHIR Adapter, HL7 Adapter, DICOM Handler, PDF Parser | HAPI FHIR, Custom Adapters |
| Smart Contracts | ProviderRegistry, ConsentContract, TreatmentContract, ClaimContract | Hyperledger Fabric / Quorum |
| Blockchain Ledger | Credential hashes, Consent logs, Treatment hashes, Claim proofs | Hyperledger Fabric |
| Database | Multi-tenant data storage | MongoDB Atlas |
| File Storage | Encrypted medical records, images, documents | AWS S3 + KMS |
| Cache | Session management, caching | Redis |
| Message Queue | Event-driven processing, notifications | Kafka / RabbitMQ |

---

## Microservices Breakdown

### Identity Service
**Responsibility:** Authentication, authorization

| API | Description |
|-----|-------------|
| POST /auth/register | Register new user |
| POST /auth/login | User login |
| POST /auth/verify-token | Verify JWT token |
| POST /auth/refresh-token | Refresh access token |
| POST /auth/2fa/setup | Setup 2FA |
| POST /auth/2fa/verify | Verify 2FA code |
| POST /auth/forgot-password | Initiate password reset |
| POST /auth/reset-password | Complete password reset |

### Patient Service
**Responsibility:** Patient profile, health wallet

| API | Description |
|-----|-------------|
| POST /patients | Create patient profile |
| GET /patients/:id | Get patient details |
| PUT /patients/:id | Update patient profile |
| POST /patients/:id/records | Upload medical record |
| GET /patients/:id/records | Get all records |
| POST /patients/:id/records/share | Share record with provider |
| DELETE /patients/:id/records/:recordId | Delete record |

### Provider Service
**Responsibility:** Doctor/Hospital management

| API | Description |
|-----|-------------|
| POST /providers | Register provider |
| GET /providers | Search providers |
| GET /providers/:id | Get provider details |
| PUT /providers/:id | Update provider profile |
| POST /providers/:id/credentials | Submit credentials |
| GET /providers/:id/credentials | Get credential status |
| POST /providers/:id/verify | Verify credentials (admin) |

### Consent Service
**Responsibility:** Access control management

| API | Description |
|-----|-------------|
| POST /consent/grant | Grant access to records |
| POST /consent/revoke | Revoke access |
| GET /consent/check | Check access permission |
| GET /consent/log/:patientId | Get consent audit log |
| GET /consent/active/:patientId | Get active consents |

### Treatment Service
**Responsibility:** Treatment workflow

| API | Description |
|-----|-------------|
| POST /treatments/request | Create treatment request |
| GET /treatments/:id | Get treatment details |
| POST /treatments/:id/proposal | Send treatment proposal |
| PUT /treatments/:id/proposal | Update proposal |
| POST /treatments/:id/accept | Patient accepts proposal |
| POST /treatments/:id/decline | Patient declines proposal |
| GET /treatments/:id/timeline | Get treatment timeline |
| GET /treatments/:id/history | Get version history |

### Appointment Service
**Responsibility:** Scheduling

| API | Description |
|-----|-------------|
| POST /appointments | Create appointment |
| GET /appointments | List appointments |
| GET /appointments/:id | Get appointment details |
| PUT /appointments/:id | Update appointment |
| DELETE /appointments/:id | Cancel appointment |
| GET /providers/:id/availability | Get provider availability |
| PUT /providers/:id/availability | Set availability |

### Messaging Service
**Responsibility:** Communication

| API | Description |
|-----|-------------|
| POST /messages | Send message |
| GET /messages/threads | Get conversation threads |
| GET /messages/threads/:id | Get thread messages |
| POST /messages/threads/:id/read | Mark as read |
| POST /consultations | Schedule video consultation |
| GET /consultations/:id/token | Get video call token |

### Notification Service
**Responsibility:** Alerts

| API | Description |
|-----|-------------|
| POST /notifications/push | Send push notification |
| POST /notifications/email | Send email |
| POST /notifications/sms | Send SMS |
| GET /notifications/:userId | Get user notifications |
| PUT /notifications/:id/read | Mark notification read |

### Billing Service
**Responsibility:** Payments, invoices

| API | Description |
|-----|-------------|
| POST /invoices | Create invoice |
| GET /invoices/:id | Get invoice details |
| PUT /invoices/:id | Update invoice |
| POST /payments | Process payment |
| GET /payments/history/:userId | Get payment history |
| POST /refunds | Process refund |

### Claims Service
**Responsibility:** Insurance claims

| API | Description |
|-----|-------------|
| POST /claims | Submit claim |
| GET /claims/:id | Get claim details |
| PUT /claims/:id | Update claim |
| POST /claims/:id/verify | Verify claim |
| GET /claims/:id/status | Get claim status |
| GET /claims/:id/proofs | Get blockchain proofs |

### Interoperability Service
**Responsibility:** Data format conversion

| API | Description |
|-----|-------------|
| POST /fhir/import | Import FHIR resource |
| GET /fhir/export/:patientId | Export as FHIR |
| POST /hl7/parse | Parse HL7 message |
| POST /dicom/upload | Upload DICOM images |
| GET /dicom/:id/viewer | Get DICOM viewer URL |
| POST /pdf/parse | Parse medical PDF |

### Analytics Service
**Responsibility:** Reporting

| API | Description |
|-----|-------------|
| GET /analytics/dashboard/:type | Get dashboard data |
| GET /analytics/reports | Generate report |
| POST /analytics/export | Export data |
| GET /analytics/metrics | Get platform metrics |

---

## Security Architecture

### Perimeter Security
| Component | Purpose |
|-----------|---------|
| WAF (Web Application Firewall) | External threat protection |
| DDoS Protection | Volumetric attack mitigation |
| SSL/TLS | Encrypted communication |

### API Gateway Security
| Component | Purpose |
|-----------|---------|
| Rate Limiting | Prevent abuse |
| API Key Validation | Service authentication |
| Request Validation | Input sanitization |
| JWT Verification | Token validation |

### Authentication
| Component | Purpose |
|-----------|---------|
| OAuth 2.0 | Authorization framework |
| JWT Tokens | Stateless authentication |
| 2FA/MFA | Additional security layer |
| Biometric | Mobile app security |

### Authorization
| Component | Purpose |
|-----------|---------|
| RBAC | Role-Based Access Control |
| ABAC | Attribute-Based Access Control |
| Consent-based | Patient-controlled access |

### Data Security
| Component | Purpose |
|-----------|---------|
| AES-256 encryption | Data at rest |
| TLS 1.3 | Data in transit |
| AWS KMS | Key management |
| Zero PHI on-chain | Privacy compliance |

### Audit & Compliance
| Component | Purpose |
|-----------|---------|
| Immutable logs | Tamper-proof audit trail |
| HIPAA compliance | US healthcare regulation |
| GDPR compliance | EU data protection |
| ABDM compliance | India health data standards |

---

## Data Flow Diagrams

### Patient Record Upload Flow
```
Patient App → API Gateway → Identity Service (Auth)
                               ↓
                         Patient Service
                               ↓
                    ┌─────────┴─────────┐
                    ↓                   ↓
              AWS S3 (File)     MongoDB (Metadata)
                    ↓                   ↓
              KMS Encryption    Blockchain Service
                                       ↓
                              Hash Anchoring (TreatmentContract)
```

### Consent Grant Flow
```
Patient App → API Gateway → Identity Service (Auth)
                               ↓
                         Consent Service
                               ↓
                    ┌─────────┴─────────┐
                    ↓                   ↓
              MongoDB (Log)    Blockchain Service
                                       ↓
                              ConsentContract.grantAccess()
                                       ↓
                         Notification Service → Provider
```

### Insurance Claim Flow
```
Patient/Hospital → API Gateway → Identity Service (Auth)
                                        ↓
                                  Claims Service
                                        ↓
                    ┌──────────────────┴──────────────────┐
                    ↓                                      ↓
           Get Treatment Data                    Blockchain Service
           (Treatment Service)                          ↓
                    ↓                         Verify Treatment Hash
                    ↓                         Verify Provider Credentials
                    ↓                                      ↓
              Claims Service ←──────────────────── Verification Result
                    ↓
           ClaimContract.submitClaim()
                    ↓
           Notification → Insurance Portal
```

---

## Technology Stack Summary

### Frontend
| Application | Technology |
|-------------|------------|
| Patient Mobile App | Flutter |
| Doctor Portal | Next.js + TypeScript |
| Hospital Admin Portal | Next.js + TypeScript |
| Agency Portal | Next.js + TypeScript |
| Insurance Portal | Next.js + TypeScript |
| Super Admin Portal | Next.js + TypeScript |

### Backend
| Component | Technology |
|-----------|------------|
| API Framework | NestJS |
| API Gateway | Kong |
| Authentication | OAuth 2.0 / JWT |
| Real-time | WebSocket / Socket.io |

### Database & Storage
| Component | Technology |
|-----------|------------|
| Primary Database | MongoDB Atlas |
| Cache | Redis |
| File Storage | AWS S3 |
| Encryption | AWS KMS |

### Blockchain
| Component | Technology |
|-----------|------------|
| Ledger | Hyperledger Fabric / Quorum |
| Smart Contracts | Solidity / Chaincode |

### Infrastructure
| Component | Technology |
|-----------|------------|
| Cloud | AWS / GCP |
| Container | Docker |
| Orchestration | Kubernetes |
| CI/CD | GitHub Actions |
| Monitoring | Prometheus / Grafana |
| Logging | ELK Stack |

### Messaging & Events
| Component | Technology |
|-----------|------------|
| Message Queue | Kafka / RabbitMQ |
| Push Notifications | Firebase Cloud Messaging |
| Email | SendGrid / SES |
| SMS | Twilio |

### Healthcare Standards
| Standard | Usage |
|----------|-------|
| FHIR R4 | Health data interoperability |
| HL7 v2 | Legacy system integration |
| DICOM | Medical imaging |
| ICD-10 | Diagnosis coding |
| CPT | Procedure coding |

---

## Scalability Considerations

### Horizontal Scaling
- Microservices independently scalable
- Kubernetes auto-scaling
- Database sharding for multi-tenancy

### Performance Optimization
- Redis caching for frequent queries
- CDN for static assets
- Database indexing strategies
- Async processing via message queues

### High Availability
- Multi-AZ deployment
- Database replication
- Load balancing
- Failover mechanisms

### Disaster Recovery
- Regular backups
- Cross-region replication
- Recovery time objective (RTO): < 4 hours
- Recovery point objective (RPO): < 1 hour
