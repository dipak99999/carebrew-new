# Treatments Module

Complete treatment proposal and management system with proper workflow validation for the Hospital Admin Portal.

## Features

### Treatment Proposals
- Create, update, and manage treatment proposals
- Auto-generated proposal numbers (TP-YYYY-NNNNNN)
- Complete workflow state machine
- Cost breakdown and estimation
- Pre-treatment requirements tracking
- Document attachments
- Negotiation support

### Active Treatments
- Create and manage patient admissions
- Auto-generated treatment numbers (TRT-YYYY-NNNNNN)
- Progress notes tracking
- Vital signs recording
- Discharge management
- Treatment status transitions

### Workflow Management
- Validated state transitions
- Permission-based access control
- Stakeholder notifications
- Audit trail

## Proposal Workflow

```
draft → submitted → under_review → approved → pending_patient_response → accepted_by_patient
                         ↓
                     rejected
```

**Status Transitions:**
- `draft` → `submitted`, `cancelled`
- `submitted` → `under_review`, `rejected`, `cancelled`
- `under_review` → `approved`, `rejected`, `negotiation`, `cancelled`
- `approved` → `pending_patient_response`, `cancelled`
- `pending_patient_response` → `accepted_by_patient`, `declined_by_patient`, `negotiation`, `expired`
- `accepted_by_patient` → `cancelled`
- `declined_by_patient` → `negotiation`, `cancelled`
- `negotiation` → `under_review`, `cancelled`
- `expired` → `cancelled`

## Treatment Workflow

```
scheduled → in_progress → completed
                ↓
            on_hold
```

**Status Transitions:**
- `scheduled` → `in_progress`, `cancelled`
- `in_progress` → `on_hold`, `completed`, `transferred`, `cancelled`
- `on_hold` → `in_progress`, `cancelled`

## API Endpoints

### Proposal Endpoints

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| POST | `/treatments/proposals` | `treatments.create` | Create new proposal |
| GET | `/treatments/proposals` | `treatments.read` | List all proposals |
| GET | `/treatments/proposals/:id` | `treatments.read` | Get proposal details |
| PUT | `/treatments/proposals/:id` | `treatments.update` | Update proposal |
| POST | `/treatments/proposals/:id/submit` | `treatments.create` | Submit for review |
| POST | `/treatments/proposals/:id/review` | `treatments.review` | Move to review |
| POST | `/treatments/proposals/:id/approve` | `treatments.approve` | Approve proposal |
| POST | `/treatments/proposals/:id/reject` | `treatments.approve` | Reject proposal |
| POST | `/treatments/proposals/:id/send` | `treatments.send` | Send to patient |
| DELETE | `/treatments/proposals/:id` | `treatments.delete` | Delete proposal |

### Treatment Endpoints

| Method | Endpoint | Permission | Description |
|--------|----------|------------|-------------|
| POST | `/treatments` | `treatments.create` | Create new treatment |
| GET | `/treatments` | `treatments.read` | List all treatments |
| GET | `/treatments/statistics` | `treatments.read` | Get statistics |
| GET | `/treatments/:id` | `treatments.read` | Get treatment details |
| PUT | `/treatments/:id` | `treatments.update` | Update treatment |
| POST | `/treatments/:id/start` | `treatments.update` | Start treatment |
| POST | `/treatments/:id/progress` | `treatments.update` | Add progress note |
| POST | `/treatments/:id/vitals` | `treatments.update` | Record vital signs |
| POST | `/treatments/:id/discharge` | `treatments.discharge` | Discharge patient |
| POST | `/treatments/:id/hold` | `treatments.update` | Put on hold |
| POST | `/treatments/:id/resume` | `treatments.update` | Resume treatment |
| POST | `/treatments/:id/cancel` | `treatments.delete` | Cancel treatment |

## DTOs

### Create Proposal DTO
```typescript
{
  patientId: string;
  doctorId: string;
  title: string;
  procedure: string;
  diagnosis: string;
  description: string;
  estimatedCost: number;
  costBreakdown?: CostBreakdownItem[];
  estimatedDuration?: number;
  proposedStartDate?: string;
  validUntil?: string;
  // ... additional fields
}
```

### Create Treatment DTO
```typescript
{
  patientId: string;
  doctorId: string;
  proposalId?: string;
  treatmentType: string;
  diagnosis: string;
  treatmentPlan: string;
  admissionDate: string;
  roomNumber?: string;
  bedNumber?: string;
  ward?: string;
  // ... additional fields
}
```

### Discharge Patient DTO
```typescript
{
  dischargeSummary: string;
  dischargeMedications?: DischargeMedication[];
  dischargeInstructions: string;
  actualDischargeDate?: string;
  followUpInstructions?: string;
}
```

## Services

### ProposalsService
- `create()` - Create proposal with auto-generated number
- `findAll()` - List with filters
- `findOne()` - Get with relations
- `update()` - Update draft proposals only
- `submitForReview()` - Submit proposal
- `moveToReview()` - Move to review status
- `approve()` - Approve proposal
- `reject()` - Reject with reason
- `sendToPatient()` - Send to patient
- `remove()` - Soft delete

### TreatmentsService
- `create()` - Create treatment with auto-generated number
- `findAll()` - List with filters
- `findOne()` - Get with relations
- `update()` - Update treatment
- `startTreatment()` - Start treatment
- `addProgressNote()` - Add daily progress
- `recordVitals()` - Record vital signs
- `discharge()` - Discharge patient
- `putOnHold()` - Put on hold
- `resumeTreatment()` - Resume from hold
- `cancel()` - Cancel treatment
- `getStatistics()` - Get treatment stats

### WorkflowService
- `validateProposalTransition()` - Validate state changes
- `validateTreatmentTransition()` - Validate state changes
- `canEditProposal()` - Check edit permission
- `canApproveProposal()` - Check approve permission
- `canDischargeTreatment()` - Check discharge permission
- `notifyStakeholders()` - Send notifications

## Usage Example

### Creating a Treatment Proposal

```typescript
POST /treatments/proposals
{
  "patientId": "uuid",
  "doctorId": "uuid",
  "title": "Cardiac Surgery Treatment Plan",
  "procedure": "Coronary Artery Bypass Grafting",
  "diagnosis": "Coronary artery disease",
  "description": "Complete surgical intervention...",
  "estimatedCost": 50000,
  "costBreakdown": [
    { "item": "Surgery", "amount": 30000 },
    { "item": "Hospital Stay", "amount": 15000 },
    { "item": "Medication", "amount": 5000 }
  ],
  "estimatedDuration": 7,
  "proposedStartDate": "2026-02-01",
  "validUntil": "2026-03-01"
}
```

### Workflow Process

```typescript
// 1. Create proposal (draft)
POST /treatments/proposals

// 2. Submit for review
POST /treatments/proposals/:id/submit

// 3. Move to review
POST /treatments/proposals/:id/review

// 4. Approve proposal
POST /treatments/proposals/:id/approve
{
  "approvalNotes": "Treatment plan approved"
}

// 5. Send to patient
POST /treatments/proposals/:id/send

// 6. Create treatment
POST /treatments
{
  "patientId": "uuid",
  "doctorId": "uuid",
  "proposalId": "uuid",
  "treatmentType": "Surgical",
  "diagnosis": "Coronary artery disease",
  "treatmentPlan": "CABG surgery with post-op care",
  "admissionDate": "2026-02-01T08:00:00Z",
  "roomNumber": "301A"
}

// 7. Start treatment
POST /treatments/:id/start

// 8. Add progress notes
POST /treatments/:id/progress
{
  "note": "Patient recovering well"
}

// 9. Record vitals
POST /treatments/:id/vitals
{
  "bloodPressure": "120/80",
  "heartRate": 72,
  "temperature": 37.2
}

// 10. Discharge patient
POST /treatments/:id/discharge
{
  "dischargeSummary": "Patient recovered well",
  "dischargeInstructions": "Rest for 2 weeks",
  "dischargeMedications": [
    {
      "medication": "Aspirin",
      "dosage": "100mg",
      "frequency": "Once daily",
      "duration": "30 days"
    }
  ]
}
```

## Permissions Required

- `treatments.create` - Create proposals and treatments
- `treatments.read` - View proposals and treatments
- `treatments.update` - Update proposals and treatments
- `treatments.approve` - Approve/reject proposals
- `treatments.review` - Move to review status
- `treatments.send` - Send to patient
- `treatments.discharge` - Discharge patients
- `treatments.delete` - Delete/cancel proposals and treatments

## Patient Stage Updates

The module automatically updates patient stages:
- **Proposal Approved** → `treatment_planning`
- **Treatment Created** → `in_treatment`
- **Patient Discharged (with follow-up)** → `post_treatment`
- **Patient Discharged (no follow-up)** → `recovered`

## Integration

Import the module in your app.module.ts:

```typescript
import { TreatmentsModule } from './modules/treatments/treatments.module';

@Module({
  imports: [
    // ... other modules
    TreatmentsModule,
  ],
})
export class AppModule {}
```

## Notes

- All proposal numbers are auto-generated with format: `TP-YYYY-NNNNNN`
- All treatment numbers are auto-generated with format: `TRT-YYYY-NNNNNN`
- State transitions are strictly validated
- Only draft and negotiation proposals can be edited
- Progress notes and vitals are tracked with timestamps
- All operations are audited with user information
- Stakeholders are notified on status changes (placeholder implementation)
