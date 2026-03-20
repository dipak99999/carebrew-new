# Patients Module

Complete patient management module for the Hospital Admin Portal with journey tracking, advanced filtering, and comprehensive patient lifecycle management.

## Features

### Core Functionality
- **Patient Registration**: Create patients with auto-generated patient numbers (PAT-YYYY-NNNNNN)
- **Journey Tracking**: Track patient journey through various stages with automatic timestamping
- **Advanced Filtering**: Filter patients by stage, status, priority, source, channel, demographics
- **Full-Text Search**: Search across patient number, name, email, and phone
- **Doctor/Nurse Assignment**: Assign healthcare providers to patients with journey tracking
- **Statistics Dashboard**: Comprehensive analytics on patient distribution and demographics
- **Soft Delete**: Safe patient record deletion with recovery capability

### Auto-Generated Fields
- **Patient Number**: Unique identifier (PAT-YYYY-NNNNNN format)
- **Age**: Calculated from date of birth (stored as generated column)
- **BMI**: Calculated from height and weight (stored as generated column)
- **First/Last Contact Dates**: Automatically tracked

## Module Structure

```
patients/
├── dto/
│   ├── assign-doctor.dto.ts          # Assign doctor/nurse to patient
│   ├── create-patient.dto.ts         # Patient creation with full validation
│   ├── patient-filter.dto.ts         # Advanced filtering options
│   ├── update-journey-stage.dto.ts   # Journey stage updates
│   ├── update-patient.dto.ts         # Patient updates (partial)
│   └── index.ts                      # DTO exports
├── entities/
│   ├── patient.entity.ts             # Main patient entity
│   └── patient-journey-stage.entity.ts # Journey tracking entity
├── patients.controller.ts            # REST API endpoints
├── patients.service.ts               # Patient business logic
├── journey.service.ts                # Journey management service
├── patients.module.ts                # NestJS module definition
└── index.ts                          # Module exports
```

## Entities

### Patient Entity

**Enums:**
- `Gender`: male, female, other, prefer_not_to_say
- `BloodGroup`: A+, A-, B+, B-, AB+, AB-, O+, O-
- `PatientStatus`: active, inactive, discharged, deceased, transferred
- `PatientPriority`: low, medium, high, critical
- `PatientJourneyStage`: inquiry, consultation_scheduled, consultation_completed, diagnosis, treatment_proposal_sent, treatment_proposal_approved, pre_treatment_preparation, treatment_in_progress, treatment_completed, recovery, follow_up, discharged

**Fields:**
- Patient Identification: patientNumber, firstName, lastName, email, phone
- Demographics: dateOfBirth, age (computed), gender, bloodGroup, nationality
- Address: JSON object with street, city, state, country, postalCode
- Emergency Contact: name, phone, relation
- Medical Profile: allergies, chronic conditions, medications, past surgeries, family history
- Vitals: height, weight, BMI (computed)
- Journey: currentStage, assignedDoctor, assignedNurse
- Source & Channel: acquisition tracking
- Status: status, isVip, priority
- Communication: preferredLanguage, emailNotifications, smsNotifications
- Notes: internalNotes, patientNotes
- Timestamps: firstContactDate, lastContactDate

### PatientJourneyStage Entity

Tracks patient movement through different stages of care.

**Enums:**
- `JourneyStage`: Same as PatientJourneyStage
- `TriggerType`: manual, automatic, system
- `AssociatedEntityType`: appointment, treatment, invoice, proposal, diagnosis, other

**Fields:**
- patientId (relation to Patient)
- stage: Current journey stage
- enteredAt: When stage started
- exitedAt: When stage ended (nullable)
- durationMinutes: Computed from enteredAt/exitedAt
- triggeredBy: User who triggered the change
- triggerType: How the change was triggered
- associatedEntityType/Id: Related entity (polymorphic)
- notes: Stage transition notes
- metadata: Additional contextual data

## Services

### PatientsService

**Methods:**

- `create(dto, userId)` - Create patient with auto-generated number and initial journey stage
- `findAll(filterDto)` - List patients with pagination and advanced filters
- `findOne(id)` - Get patient with relations (doctor, nurse)
- `findByPatientNumber(number)` - Find by patient number
- `update(id, dto)` - Update patient details
- `remove(id)` - Soft delete patient
- `assignDoctor(id, dto, userId)` - Assign doctor and create journey record
- `assignNurse(id, nurseId, notes, userId)` - Assign nurse and create journey record
- `updateStage(id, dto, userId)` - Update journey stage with automatic tracking
- `getTimeline(id, options)` - Get complete patient journey with statistics
- `getStatistics(filters)` - Get patient statistics dashboard
- `updateContactDate(id)` - Update last contact timestamp
- `search(query, limit)` - Quick search patients

### JourneyService

**Methods:**

- `createStage(patientId, stage, ...)` - Create new journey stage record
- `getPatientJourney(patientId, options)` - Get all stages for patient
- `updateStage(stageId, updates)` - Update stage details
- `getCurrentStage(patientId)` - Get active stage
- `getPatientJourneyStats(patientId)` - Get journey statistics
- `deletePatientJourney(patientId)` - Delete all stages

## API Endpoints

### Patient Management

#### Create Patient
```http
POST /patients
Permissions: patients.create
Body: CreatePatientDto
Response: Patient with auto-generated patientNumber
```

#### List Patients
```http
GET /patients
Permissions: patients.read
Query: PatientFilterDto (stage, status, priority, search, etc.)
Response: Paginated list with total count
```

#### Get Patient
```http
GET /patients/:id
Permissions: patients.read
Response: Patient with assigned doctor/nurse
```

#### Update Patient
```http
PUT /patients/:id
Permissions: patients.update
Body: UpdatePatientDto
Response: Updated patient
```

#### Delete Patient
```http
DELETE /patients/:id
Permissions: patients.delete
Response: 204 No Content
```

### Journey Management

#### Update Journey Stage
```http
PATCH /patients/:id/stage
Permissions: patients.update
Body: UpdateJourneyStageDto
Response: Updated patient with new stage
```

#### Get Journey Timeline
```http
GET /patients/:id/journey
Permissions: patients.read
Query: limit, offset
Response: Patient, journey stages, and statistics
```

### Assignment

#### Assign Doctor
```http
PATCH /patients/:id/assign-doctor
Permissions: patients.update
Body: AssignDoctorDto
Response: Updated patient
```

#### Assign Nurse
```http
PATCH /patients/:id/assign-nurse
Permissions: patients.update
Body: AssignNurseDto
Response: Updated patient
```

### Analytics

#### Get Statistics
```http
GET /patients/stats
Permissions: patients.read
Query: dateFrom, dateTo
Response: Statistics by stage, status, source, priority, demographics
```

#### Search Patients
```http
GET /patients/search
Permissions: patients.read
Query: q (query), limit
Response: Array of matching patients
```

### Related Data

#### Get Patient Treatments
```http
GET /patients/:id/treatments
Permissions: patients.read, treatments.read
Response: List of patient treatments
```

#### Get Patient Invoices
```http
GET /patients/:id/invoices
Permissions: patients.read, billing.read
Response: List of patient invoices
```

## Validation Rules

### CreatePatientDto
- `firstName`: 1-100 characters, required
- `lastName`: 1-100 characters, required
- `email`: Valid email format, required, unique
- `phone`: 10-20 characters, required
- `dateOfBirth`: ISO date string, required
- `gender`: Valid Gender enum, required
- `bloodGroup`: Valid BloodGroup enum, optional
- `nationality`: Max 100 characters, optional
- `height`: 50-300 cm, optional
- `weight`: 2-500 kg, optional
- `allergies`: Array of AllergyDto, optional
- `currentMedications`: Array of MedicationDto, optional
- `pastSurgeries`: Array of SurgeryDto, optional

### PatientFilterDto
- `currentStage`: Valid PatientJourneyStage enum
- `status`: Valid PatientStatus enum
- `priority`: Valid PatientPriority enum
- `assignedDoctorId`: Valid UUID
- `search`: String (searches name, email, phone, patientNumber)
- `dateFrom/dateTo`: ISO date strings
- `ageMin/ageMax`: 0-150
- `page`: Min 1, default 1
- `limit`: 1-100, default 10
- `sortBy`: createdAt, firstName, lastName, patientNumber, etc.
- `sortOrder`: ASC or DESC

## Business Logic

### Patient Number Generation
- Format: `PAT-YYYY-NNNNNN`
- Example: `PAT-2024-000001`
- Auto-incremented per year
- Generated using `generateFormattedNumber` utility

### Journey Stage Management
1. When updating stage:
   - Previous stage is closed (exitedAt set)
   - New stage is created (enteredAt set)
   - Patient's currentStage is updated
   - Journey record is created with triggeredBy
   - Last contact date is updated

2. Stage duration is automatically calculated as generated column

### Contact Date Tracking
- `firstContactDate`: Set on patient creation
- `lastContactDate`: Updated on:
  - Patient update
  - Doctor/nurse assignment
  - Stage update
  - Manual contact date update

### Search Functionality
Full-text search (case-insensitive) across:
- Patient number
- First name
- Last name
- Email
- Phone number

## Error Handling

- `NotFoundException`: Patient not found (404)
- `ConflictException`: Duplicate email (409)
- `BadRequestException`: Invalid input data (400)

## Dependencies

- `@nestjs/common`
- `@nestjs/swagger`
- `@nestjs/typeorm`
- `typeorm`
- `class-validator`
- `class-transformer`

## Exports

The module exports:
- `PatientsModule`: NestJS module
- `PatientsService`: For use in other modules
- `JourneyService`: For use in other modules
- All entities and DTOs

## Usage Example

```typescript
import { PatientsModule } from './modules/patients';

@Module({
  imports: [PatientsModule],
})
export class AppModule {}
```

## Integration Points

### With Users Module
- Assigns doctors (User with doctor role)
- Assigns nurses (User with nurse role)
- Tracks who triggered journey changes

### With Treatments Module
- Links treatments to patients
- Triggers journey stage updates

### With Billing Module
- Links invoices to patients
- Patient financial history

### With Appointments Module
- Schedule consultations
- Trigger journey stage changes

## Permissions Required

- `patients.create` - Create patients
- `patients.read` - View patients
- `patients.update` - Update patients and assignments
- `patients.delete` - Delete patients
- `treatments.read` - View patient treatments
- `billing.read` - View patient invoices

## Future Enhancements

- [ ] Patient portal integration
- [ ] Document management (upload medical records)
- [ ] Appointment scheduling integration
- [ ] Email/SMS notifications on stage changes
- [ ] Patient consent management
- [ ] Insurance integration
- [ ] Telemedicine session tracking
- [ ] Family member management
- [ ] Prescription history
- [ ] Lab results integration

## Database Indexes

Patient entity indexed on:
- `patientNumber` (unique)
- `email` (unique)
- `phone`
- `currentStage`
- `status`
- `assignedDoctorId`

PatientJourneyStage indexed on:
- `patientId`
- `stage`
- `enteredAt`

## Notes

- BMI and age are stored as generated columns in the database
- All date/time fields use PostgreSQL timestamp type
- Soft delete is implemented via BaseEntity
- Journey stages automatically close previous stage when new one is created
- Full Swagger/OpenAPI documentation included
