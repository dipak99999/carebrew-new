# Unified Healthcare Portal — Database Schema Plan

## Problem
Currently 3 portals have overlapping entities mapping to the same tables with different columns:
- `notifications` — 3 portals
- `users`, `treatment_plans`, `messages`, `invoices`, `insurance_claims`, `doctors`, `credentials`, `conversations`, `appointments` — 2 portals each

## Solution: Single DB with Role-Based Access

### Core Principle
- **ONE entity per table** — no duplicates
- **Role column** on users determines access (doctor, hospital_admin, patient)
- **API controllers** filter data by user role
- Super Admin manages users via `carebrew_super_admin.master_user` table (separate DB)

---

## Unified Table Design (29 tables)

### 1. CORE TABLES (shared across all roles)

| Table | Used By | Source |
|-------|---------|--------|
| `users` | All roles | Merge Patient + Hospital Admin User entities |
| `notifications` | All roles | Merge all 3 notification entities |
| `messages` | Doctor + Patient | Merge Doctor + Patient Message entities |
| `conversations` | Doctor + Patient | Merge Doctor + Patient Conversation entities |
| `appointments` | Doctor + Patient | Merge Doctor + Patient Appointment entities |

### 2. DOCTOR TABLES

| Table | Source |
|-------|--------|
| `doctors` | Doctor Portal (full entity with 50+ fields) |
| `credentials` | Doctor Portal (full entity with all verification fields) |
| `doctor_availability` | Doctor Portal |
| `clinical_notes` | Doctor Portal |
| `patient_cases` | Doctor Portal |
| `patient_records` | Doctor Portal |
| `timeline_events` | Doctor Portal |

### 3. HOSPITAL ADMIN TABLES

| Table | Source |
|-------|--------|
| `hospitals` | Hospital Admin Portal |
| `patients` | Hospital Admin Portal |
| `roles` | Hospital Admin Portal |
| `permissions` | Hospital Admin Portal |
| `role_permissions` | Hospital Admin Portal |
| `audit_logs` | Hospital Admin Portal |
| `doctor_invitations` | Hospital Admin Portal |
| `documents` | Hospital Admin Portal |
| `medical_histories` | Hospital Admin Portal |
| `patient_journey_stages` | Hospital Admin Portal |

### 4. TREATMENT & BILLING TABLES (shared)

| Table | Used By | Source |
|-------|---------|--------|
| `treatments` | Hospital Admin | Hospital Admin Portal |
| `treatment_plans` | Doctor + Patient | Merge (Doctor has richer schema) |
| `treatment_proposals` | Hospital Admin | Hospital Admin Portal |
| `invoices` | Hospital Admin + Patient | Merge |
| `insurance_claims` | Hospital Admin + Patient | Merge |

### 5. PATIENT-SPECIFIC TABLES

| Table | Source |
|-------|--------|
| `medical_records` | Patient Portal |
| `record_shares` | Patient Portal |
| `consent_logs` | Patient Portal |
| `medications` | Patient Portal |
| `medication_logs` | Patient Portal |
| `reminders` | Patient Portal |
| `providers` | Patient Portal |
| `video_consultations` | Patient Portal |

---

## Merge Strategy for Overlapping Tables

### `users` table
- Base: Patient Portal User (has medical fields: bloodType, allergies, etc.)
- Add: Hospital Admin fields (roleId, department, designation, employeeId, status)
- Add: role enum column ('doctor', 'hospital_admin', 'patient', 'nurse', etc.)

### `notifications` table
- Base: Doctor Portal (has most fields)
- Add: Patient Portal fields (actionUrl, priority)
- Add: Hospital Admin fields (if any unique ones)

### `doctors` table
- Use: Doctor Portal entity ONLY (most complete with 50+ fields)
- Hospital Admin's Doctor entity was a subset — no longer needed

### `credentials` table
- Use: Doctor Portal entity ONLY (has blockchain, verification, all statuses)
- Hospital Admin's compliance credential was a subset — no longer needed

### `messages` + `conversations` tables
- Use: Doctor Portal entities (richer schema)
- Patient Portal entities are compatible

### `appointments` table
- Merge: Doctor Portal (has doctorId, patientCaseId) + Patient Portal (has providerId, treatmentPlanId)

### `treatment_plans` table
- Use: Doctor Portal entity (richer schema with phases, items, medications)
- Patient Portal entity was simpler — absorbed

### `invoices` + `insurance_claims` tables
- Merge: Hospital Admin (billing-focused) + Patient Portal (patient-facing)

---

## API Design: Role-Based Controllers

```
POST   /auth/register          — unified registration (inviteToken determines type)
POST   /auth/login             — unified login (returns user with role)
GET    /auth/me                — returns user profile + role

# Doctor endpoints (require role=doctor)
GET    /doctor/cases           — doctor's patient cases
GET    /doctor/appointments    — doctor's appointments
GET    /doctor/credentials     — doctor's credentials

# Hospital Admin endpoints (require role=hospital_admin)
GET    /hospital/patients      — hospital's patients
GET    /hospital/doctors       — hospital's doctors
GET    /hospital/billing       — hospital billing

# Patient endpoints (require role=patient)
GET    /patient/health-wallet  — patient's medical records
GET    /patient/treatments     — patient's treatments
GET    /patient/billing        — patient's invoices

# Shared endpoints (all roles)
GET    /notifications          — filtered by userId
GET    /messages               — filtered by userId
GET    /appointments           — filtered by role + userId
```
