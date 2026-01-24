# Patients Module - Quick Start Guide

## Getting Started in 5 Minutes

### Step 1: Import the Module

Add the PatientsModule to your AppModule:

```typescript
// src/app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PatientsModule } from './modules/patients';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      // ... your database config
    }),
    PatientsModule, // Add this
    // ... other modules
  ],
})
export class AppModule {}
```

### Step 2: Run Database Migrations

The module uses two entities that need to be in your database:

```bash
# Generate migration
npm run typeorm migration:generate -- -n AddPatientsModule

# Review the generated migration file, then run it
npm run typeorm migration:run
```

Or manually create the tables using the SQL in `migrations/MIGRATION_EXAMPLE.sql`.

### Step 3: Set Up Permissions

Ensure your permissions system includes these permissions:

```typescript
const patientPermissions = [
  'patients.create',
  'patients.read',
  'patients.update',
  'patients.delete',
];
```

### Step 4: Test the API

Start your server and test the endpoints:

```bash
npm run start:dev
```

#### Create a Patient

```bash
curl -X POST http://localhost:3000/api/patients \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phone": "+1234567890",
    "dateOfBirth": "1990-01-15",
    "gender": "male",
    "bloodGroup": "O+",
    "source": "referral",
    "channel": "website"
  }'
```

Response:
```json
{
  "id": "uuid-here",
  "patientNumber": "PAT-2024-000001",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "currentStage": "inquiry",
  "status": "active",
  "priority": "medium",
  "createdAt": "2024-01-15T10:00:00Z"
}
```

#### List Patients

```bash
curl -X GET "http://localhost:3000/api/patients?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Search Patients

```bash
curl -X GET "http://localhost:3000/api/patients/search?q=John&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Get Patient Details

```bash
curl -X GET "http://localhost:3000/api/patients/PATIENT_ID" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Update Journey Stage

```bash
curl -X PATCH "http://localhost:3000/api/patients/PATIENT_ID/stage" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "stage": "consultation_scheduled",
    "notes": "Scheduled for Monday 10 AM",
    "metadata": {
      "appointmentId": "appt-123",
      "scheduledFor": "2024-01-22T10:00:00Z"
    }
  }'
```

#### Assign Doctor

```bash
curl -X PATCH "http://localhost:3000/api/patients/PATIENT_ID/assign-doctor" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "doctorId": "DOCTOR_UUID",
    "notes": "Assigned to Dr. Smith for cardiology"
  }'
```

#### Get Journey Timeline

```bash
curl -X GET "http://localhost:3000/api/patients/PATIENT_ID/journey" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### Get Statistics

```bash
curl -X GET "http://localhost:3000/api/patients/stats" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Response:
```json
{
  "total": 150,
  "byStage": {
    "inquiry": 20,
    "consultation_scheduled": 30,
    "treatment_in_progress": 50,
    "discharged": 50
  },
  "byStatus": {
    "active": 120,
    "inactive": 20,
    "discharged": 10
  },
  "bySource": {
    "referral": 80,
    "walk-in": 40,
    "online": 30
  },
  "byPriority": {
    "low": 50,
    "medium": 80,
    "high": 15,
    "critical": 5
  },
  "vipCount": 10,
  "averageAge": 42,
  "genderDistribution": {
    "male": 75,
    "female": 70,
    "other": 5
  }
}
```

### Step 5: View API Documentation

Open Swagger UI in your browser:

```
http://localhost:3000/api/docs
```

Navigate to the "Patients" section to see all endpoints with interactive testing.

## Common Use Cases

### Use Case 1: Patient Onboarding Flow

```typescript
// 1. Create patient
const patient = await patientsService.create({
  firstName: 'Jane',
  lastName: 'Smith',
  email: 'jane.smith@example.com',
  // ... other fields
}, userId);

// Patient is created with:
// - patientNumber: PAT-2024-000002
// - currentStage: inquiry
// - Initial journey stage created

// 2. Assign doctor
await patientsService.assignDoctor(
  patient.id,
  { doctorId: 'doctor-uuid', notes: 'Best match for specialty' },
  userId
);

// 3. Schedule consultation
await patientsService.updateStage(
  patient.id,
  {
    stage: 'consultation_scheduled',
    notes: 'Consultation scheduled for Jan 25',
    metadata: { appointmentId: 'appt-123' }
  },
  userId
);

// 4. Complete consultation
await patientsService.updateStage(
  patient.id,
  {
    stage: 'consultation_completed',
    notes: 'Consultation completed successfully'
  },
  userId
);
```

### Use Case 2: Finding Patients

```typescript
// Find all active patients in treatment
const result = await patientsService.findAll({
  status: 'active',
  currentStage: 'treatment_in_progress',
  page: 1,
  limit: 20
});

// Search for a patient
const patients = await patientsService.search('John', 10);

// Find high priority patients
const urgentPatients = await patientsService.findAll({
  priority: 'critical',
  status: 'active'
});

// Find patients by doctor
const doctorPatients = await patientsService.findAll({
  assignedDoctorId: 'doctor-uuid'
});
```

### Use Case 3: Patient Journey Analysis

```typescript
// Get complete journey timeline
const timeline = await patientsService.getTimeline(patientId);

console.log(timeline.patient); // Patient details
console.log(timeline.journey.stages); // All journey stages
console.log(timeline.statistics); // Journey statistics

// Statistics include:
// - totalStages
// - currentStage
// - averageDurationMinutes
// - stageHistory with counts and durations
```

### Use Case 4: Dashboard Analytics

```typescript
// Overall statistics
const stats = await patientsService.getStatistics();

// Statistics for date range
const monthStats = await patientsService.getStatistics({
  dateFrom: '2024-01-01',
  dateTo: '2024-01-31'
});

// Use stats for dashboard:
// - Total patient count
// - Stage distribution pie chart
// - Source distribution bar chart
// - Priority distribution
// - Age and gender demographics
```

## Integration with Other Modules

### With Treatments Module

```typescript
// In treatments.service.ts
import { PatientsService } from '../patients';

@Injectable()
export class TreatmentsService {
  constructor(private patientsService: PatientsService) {}

  async startTreatment(treatmentId: string, patientId: string) {
    // Create treatment record
    const treatment = await this.create(treatmentData);

    // Update patient journey
    await this.patientsService.updateStage(
      patientId,
      {
        stage: 'treatment_in_progress',
        notes: 'Treatment started',
        associatedEntityType: 'treatment',
        associatedEntityId: treatmentId
      },
      userId
    );
  }
}
```

### With Appointments Module

```typescript
// In appointments.service.ts
import { PatientsService } from '../patients';

@Injectable()
export class AppointmentsService {
  constructor(private patientsService: PatientsService) {}

  async scheduleAppointment(appointmentData) {
    const appointment = await this.create(appointmentData);

    // Update patient stage
    await this.patientsService.updateStage(
      appointmentData.patientId,
      {
        stage: 'consultation_scheduled',
        notes: `Appointment scheduled for ${appointment.scheduledFor}`,
        associatedEntityType: 'appointment',
        associatedEntityId: appointment.id,
        metadata: {
          doctorId: appointment.doctorId,
          scheduledFor: appointment.scheduledFor
        }
      }
    );
  }
}
```

## Environment Variables

No specific environment variables required. The module uses:
- Database connection from TypeORM configuration
- Authentication from your auth module
- Permissions from your permissions system

## Troubleshooting

### Issue: Patient number not generating

**Solution:** Ensure the number generator utility is properly imported and the repository is injected.

### Issue: Age/BMI not calculating

**Solution:** Run the database migration to add generated columns. See `migrations/MIGRATION_EXAMPLE.sql`.

### Issue: Journey stages not closing

**Solution:** The JourneyService automatically closes previous stages. Check that the service is properly injected.

### Issue: Search not working

**Solution:** Ensure PostgreSQL ILIKE is supported. For better performance, add the full-text search index from the migration file.

### Issue: Permissions not working

**Solution:** Ensure your permissions guard is properly configured and the required permissions exist in your system.

## Best Practices

1. **Always use DTOs**: Don't send raw objects, use the provided DTOs for validation

2. **Track journey changes**: Always include notes when updating journey stages

3. **Use metadata**: Store contextual information in the metadata field for future reference

4. **Check email uniqueness**: The service handles this, but be aware of potential conflicts

5. **Update contact dates**: Call `updateContactDate()` when interacting with patients outside normal operations

6. **Use pagination**: Don't fetch all patients at once, use pagination for performance

7. **Filter efficiently**: Use specific filters rather than fetching all and filtering in memory

8. **Soft delete**: Use the provided remove method, don't hard delete patients

## Next Steps

1. Review the full documentation in `README.md`
2. Check the implementation details in `IMPLEMENTATION_SUMMARY.md`
3. Review the entity definitions in `entities/`
4. Explore the migration example in `migrations/MIGRATION_EXAMPLE.sql`
5. Run the unit tests: `npm test patients.service`
6. Integrate with your other modules

## Support

For questions or issues:
1. Check the README.md for detailed documentation
2. Review the Swagger documentation at `/api/docs`
3. Look at the test files for usage examples
4. Check the migration file for database setup

## Summary

You now have:
- ✅ Complete patient management
- ✅ Journey tracking with analytics
- ✅ Advanced filtering and search
- ✅ Doctor/nurse assignment
- ✅ Statistics dashboard
- ✅ Full API documentation
- ✅ Production-ready code

Happy coding!
