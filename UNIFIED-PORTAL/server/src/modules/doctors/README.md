# Doctors Module

Complete production-ready doctor management system for the Hospital Admin Portal.

## Overview

The Doctors module provides comprehensive functionality for managing doctor profiles, credentials verification, availability scheduling, patient assignments, and performance tracking.

## Module Structure

```
doctors/
├── dto/
│   ├── create-doctor.dto.ts       # Create doctor validation
│   ├── update-doctor.dto.ts       # Update doctor (partial)
│   ├── verify-doctor.dto.ts       # Verification workflow
│   ├── doctor-filter.dto.ts       # Search and filter options
│   └── update-availability.dto.ts # Availability management
├── entities/
│   └── doctor.entity.ts           # Doctor entity (pre-existing)
├── doctors.controller.ts          # REST API endpoints
├── doctors.service.ts             # Business logic
├── doctors.module.ts              # Module configuration
└── index.ts                       # Barrel exports
```

## Features

### Core Functionality

1. **Doctor Profile Management**
   - Create doctor profiles linked to user accounts
   - Update professional information
   - Soft delete with cascade to user
   - Unique license number validation
   - Future date validation for license expiry

2. **Credentials Verification**
   - Verify/reject doctor credentials
   - Track verifiedBy and verifiedAt
   - Automatic expiry detection
   - Verification notes for audit trail
   - Status cascading (verified → active, rejected → suspended)

3. **Availability Management**
   - Configure working days
   - Set time slots per day
   - Maximum patients per day
   - Consultation duration
   - Toggle accepting patients

4. **Patient Management**
   - List patients assigned to doctor
   - Paginated patient queries
   - Prevent deletion with active patients

5. **Performance Statistics**
   - Total patients treated
   - Total surgeries performed
   - Success rate tracking
   - Patient satisfaction scores (rolling average)
   - Average treatment duration
   - Patient distribution by stage

6. **Search & Filtering**
   - Search by specialization
   - Filter by verification status
   - Filter by doctor status
   - Filter by accepting patients
   - Full-text search (name, email, license)
   - Pagination and sorting

## API Endpoints

### Doctor CRUD

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| POST | `/doctors` | `doctors.create` | Create new doctor |
| GET | `/doctors` | `doctors.read` | List all doctors (filtered) |
| GET | `/doctors/:id` | `doctors.read` | Get doctor details |
| PUT | `/doctors/:id` | `doctors.update` | Update doctor profile |
| DELETE | `/doctors/:id` | `doctors.delete` | Soft delete doctor |

### Doctor Operations

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| POST | `/doctors/:id/verify` | `doctors.verify` | Verify doctor credentials |
| PATCH | `/doctors/:id/availability` | `doctors.update` | Update availability |
| GET | `/doctors/:id/patients` | `doctors.read`, `patients.read` | Get doctor's patients |
| GET | `/doctors/:id/stats` | `doctors.read` | Get performance statistics |
| GET | `/doctors/specializations` | `doctors.read` | Get unique specializations |

## DTOs

### CreateDoctorDto

Required fields:
- `userId` - UUID of linked user account
- `hospitalId` - UUID of hospital
- `specialization` - Primary specialty
- `licenseNumber` - Unique license (5-100 chars)
- `licenseExpiryDate` - Must be future date
- `medicalDegree` - Degree information
- `yearsOfExperience` - 0-60 years
- `consultationFee` - Must be positive

Optional fields:
- `subSpecialization`
- `licenseIssuingAuthority`
- `additionalCertifications[]` - Array of certifications
- `boardCertifications[]` - Array of board certs
- `currency` - Default: USD
- `consultationDuration` - Default: 30 minutes
- `availableDays[]` - Days of week
- `availableTimeSlots{}` - Time slots per day
- `maxPatientsPerDay` - Default: 20
- `department`
- `designation`
- `bio`
- `languagesSpoken[]`
- `awards[]`
- `publications[]`
- `profileImage`
- `status` - Default: ACTIVE
- `isAcceptingPatients` - Default: true

### VerifyDoctorDto

- `verificationStatus` - PENDING | VERIFIED | REJECTED | EXPIRED
- `verificationNotes` - Required when rejecting

### DoctorFilterDto

All optional:
- `specialization` - Filter by specialty
- `verificationStatus` - Filter by verification
- `status` - Filter by status
- `isAcceptingPatients` - Boolean filter
- `search` - Full-text search
- `hospitalId` - Filter by hospital
- `department` - Filter by department
- `page` - Default: 1
- `limit` - Default: 10
- `sortBy` - Default: createdAt
- `sortOrder` - ASC | DESC (Default: DESC)

### UpdateAvailabilityDto

All optional:
- `availableDays[]`
- `availableTimeSlots{}`
- `maxPatientsPerDay`
- `isAcceptingPatients`
- `consultationDuration`

## Validation Rules

### License Number
- Must be unique across all doctors
- Length: 5-100 characters
- Cannot be changed to existing number

### License Expiry Date
- Must be future date
- Format: ISO date string
- Auto-marks as EXPIRED if past

### Consultation Fee
- Must be positive number
- No upper limit

### Available Days
- Valid values: monday, tuesday, wednesday, thursday, friday, saturday, sunday
- Case-insensitive
- At least 1 day required

### Time Slots
- Format: HH:mm (24-hour)
- End time must be after start time
- Validated per day

### Years of Experience
- Range: 0-60 years

## Business Logic

### Doctor Creation
1. Validate user exists
2. Validate hospital exists
3. Check no existing doctor profile for user
4. Verify license number uniqueness
5. Validate license expiry is future
6. Validate consultation fee is positive
7. Validate days and time slots format
8. Create with PENDING verification status

### Doctor Verification
1. Validate verifier user exists
2. Require notes when rejecting
3. Auto-detect expired licenses
4. Set verifiedBy and verifiedAt
5. Update doctor status:
   - VERIFIED → ACTIVE (if not suspended)
   - REJECTED/EXPIRED → SUSPENDED, not accepting patients

### Doctor Deletion
1. Check for active patients
2. Prevent deletion if patients exist
3. Soft delete doctor
4. Cascade soft delete to user

### Performance Metrics
- Rolling averages for satisfaction scores
- Rolling averages for treatment duration
- Incremental counters for patients/surgeries
- Called by other services (appointments, treatments)

## Integration Points

### Required Entities
- `User` - Doctor user account
- `Hospital` - Hospital affiliation
- `Patient` - Assigned patients

### Service Methods

**Public API:**
- `create(dto)` - Create doctor
- `findAll(filters)` - List doctors
- `findOne(id)` - Get doctor
- `update(id, dto)` - Update doctor
- `remove(id)` - Delete doctor
- `verifyDoctor(id, dto, verifierId)` - Verify credentials
- `updateAvailability(id, dto)` - Update availability
- `getPatients(id, page, limit)` - Get patients
- `getStatistics(id)` - Get stats
- `searchBySpecialization(spec)` - Search by specialty
- `getSpecializations()` - List specializations

**Internal API:**
- `updatePerformanceMetrics(id, metrics)` - Update metrics

### Performance Metrics Update

Other services can update doctor metrics:

```typescript
await doctorsService.updatePerformanceMetrics(doctorId, {
  incrementPatientsTreated: true,
  incrementSurgeries: true,
  satisfactionScore: 4.5,
  treatmentDuration: 30, // days
});
```

## Statistics Response

```json
{
  "doctorInfo": {
    "id": "uuid",
    "name": "Dr. John Doe",
    "specialization": "Cardiology",
    "verificationStatus": "verified",
    "status": "active"
  },
  "performance": {
    "totalPatientsTreated": 150,
    "totalSurgeriesPerformed": 45,
    "successRate": 98.5,
    "patientSatisfactionScore": 4.7,
    "averageTreatmentDuration": 25,
    "yearsOfExperience": 10
  },
  "currentPatients": {
    "totalAssigned": 25,
    "active": 20,
    "discharged": 5,
    "byStage": [...]
  },
  "availability": {
    "isAcceptingPatients": true,
    "maxPatientsPerDay": 20,
    "consultationFee": 150,
    "currency": "USD",
    "consultationDuration": 30,
    "availableDays": ["monday", "tuesday", "wednesday"]
  }
}
```

## Permissions

All endpoints require authentication (`JwtAuthGuard`) and specific permissions:

- `doctors.create` - Create doctors
- `doctors.read` - View doctors
- `doctors.update` - Update doctors
- `doctors.delete` - Delete doctors
- `doctors.verify` - Verify credentials (admin only)
- `patients.read` - View doctor's patients

## Error Handling

### 400 Bad Request
- Invalid data validation
- License expiry not future
- Negative consultation fee
- Invalid days or time slots
- Cannot delete with active patients
- Missing verification notes when rejecting

### 404 Not Found
- Doctor not found
- User not found
- Hospital not found
- Verifier not found

### 409 Conflict
- Doctor profile already exists for user
- License number already exists

## Swagger Documentation

All endpoints include comprehensive Swagger documentation:
- Operation summaries and descriptions
- Parameter descriptions with examples
- Response schemas
- Error responses
- Permission requirements

## Usage Examples

### Create Doctor

```bash
POST /doctors
{
  "userId": "user-uuid",
  "hospitalId": "hospital-uuid",
  "specialization": "Cardiology",
  "subSpecialization": "Interventional Cardiology",
  "licenseNumber": "MD123456",
  "licenseExpiryDate": "2030-12-31",
  "medicalDegree": "MBBS, MD",
  "yearsOfExperience": 10,
  "consultationFee": 150,
  "availableDays": ["monday", "tuesday", "wednesday", "thursday", "friday"],
  "availableTimeSlots": {
    "monday": [
      { "start": "09:00", "end": "12:00" },
      { "start": "14:00", "end": "17:00" }
    ]
  }
}
```

### Verify Doctor

```bash
POST /doctors/:id/verify
{
  "verificationStatus": "verified",
  "verificationNotes": "License verified with medical council"
}
```

### Search Doctors

```bash
GET /doctors?specialization=Cardiology&verificationStatus=verified&status=active&isAcceptingPatients=true&page=1&limit=10
```

### Update Availability

```bash
PATCH /doctors/:id/availability
{
  "availableDays": ["monday", "wednesday", "friday"],
  "isAcceptingPatients": false,
  "maxPatientsPerDay": 15
}
```

## Notes

- Only verified doctors can be assigned to patients
- Doctors cannot be deleted if they have active patients
- License expiry is automatically checked during verification
- All timestamps use UTC
- Soft deletes cascade from doctor to user
- Performance metrics use rolling averages
- Time slots must be in HH:mm format (24-hour)
- All permissions are enforced at controller level
- Full audit trail for verification actions
