# Doctor Portal Documentation

## Overview

| Attribute | Details |
|-----------|---------|
| **Portal Name** | Doctor Portal |
| **User Type** | Surgeons, Specialists |
| **Platform** | Web + Tablet |
| **Purpose** | Review patient cases, propose treatments, consultations |
| **Key Features** | Patient Cases, Treatment Plans, Records Viewer, Video Consults, Credentials |

---

## Target Users

- Surgeons providing treatments to international patients
- Medical specialists at accredited hospitals
- Physicians offering teleconsultation services
- Doctors participating in medical tourism network

---

## Feature Breakdown

### 1. Dashboard

| Feature | Description | Priority |
|---------|-------------|----------|
| Overview | Today's appointments, pending reviews, new patient requests | P0 |
| Quick Stats | Patients this week, pending proposals, consultations completed | P0 |
| Alerts | Urgent patient messages, document uploads | P0 |

**User Stories:**
- As a doctor, I want to see my daily schedule at a glance
- As a doctor, I want quick access to pending patient requests
- As a doctor, I want to be alerted about urgent matters

**Dashboard Widgets:**
- Today's appointments calendar
- New patient inquiry count
- Pending treatment proposals
- Recent messages
- Upcoming video consultations

---

### 2. Patient Cases

| Feature | Description | Priority |
|---------|-------------|----------|
| New Requests | Incoming treatment inquiries | P0 |
| Active Cases | Patients currently under care | P0 |
| Case Details | View patient records (consent-granted only) | P0 |
| Request More Records | Ask patient to share additional documents | P0 |
| Case Timeline | Full journey from inquiry to completion | P0 |

**User Stories:**
- As a doctor, I want to review new patient inquiries with their medical history
- As a doctor, I want to request additional records when needed
- As a doctor, I want to track the complete patient journey

**Case Statuses:**
1. New Inquiry
2. Under Review
3. Proposal Sent
4. Proposal Accepted
5. Treatment Scheduled
6. In Treatment
7. Post-Treatment
8. Follow-Up
9. Completed

---

### 3. Treatment Plans

| Feature | Description | Priority |
|---------|-------------|----------|
| Create Proposal | Build treatment plan with procedure, cost, timeline | P0 |
| Cost Builder | Itemized cost breakdown tool | P0 |
| Send for Approval | Submit proposal to patient | P0 |
| Revision History | Track all changes (blockchain-anchored) | P0 |
| Templates | Save reusable treatment templates | P1 |

**User Stories:**
- As a doctor, I want to create detailed treatment proposals
- As a doctor, I want to provide transparent cost breakdowns
- As a doctor, I want to save templates for common procedures
- As a doctor, I want all changes tracked on blockchain

**Treatment Proposal Components:**
- Diagnosis summary
- Recommended procedure(s)
- Pre-operative requirements
- Hospital stay duration
- Recovery timeline
- Itemized cost breakdown
- Included services
- Exclusions and additional costs
- Terms and conditions

**Cost Builder Items:**
- Surgeon fees
- Anesthesia
- Hospital room charges
- Nursing care
- Medications
- Diagnostics/Lab work
- Medical devices/implants
- Follow-up consultations
- Rehabilitation (if applicable)

---

### 4. Patient Records

| Feature | Description | Priority |
|---------|-------------|----------|
| Shared Records | View patient-shared medical documents | P0 |
| Record Viewer | View PDFs, DICOM images, lab reports | P0 |
| Add Clinical Notes | Attach notes to patient file | P0 |
| Consent Status | Check what you can/cannot access | P0 |

**User Stories:**
- As a doctor, I want to view all records shared by the patient
- As a doctor, I want to view medical imaging (DICOM)
- As a doctor, I want to add clinical notes to patient files
- As a doctor, I want clarity on what records I have access to

**Supported Document Types:**
- PDF documents
- DICOM images (X-Ray, MRI, CT, Ultrasound)
- Lab reports
- Prescription images
- Discharge summaries
- FHIR resources

---

### 5. Communication

| Feature | Description | Priority |
|---------|-------------|----------|
| Patient Messages | Secure chat with patients | P0 |
| Video Consult | Start/schedule video consultations | P0 |
| Consult Notes | Add notes post-consultation | P0 |
| Message Templates | Quick reply templates | P1 |

**User Stories:**
- As a doctor, I want to communicate securely with patients
- As a doctor, I want to conduct video consultations
- As a doctor, I want to document consultation outcomes
- As a doctor, I want quick reply templates for common responses

**Message Templates Examples:**
- Appointment confirmation
- Document request
- Pre-operative instructions
- Post-consultation summary
- Follow-up scheduling

---

### 6. Schedule

| Feature | Description | Priority |
|---------|-------------|----------|
| Appointment Calendar | View/manage appointments | P0 |
| Availability Settings | Set consultation availability | P0 |
| Teleconsult Slots | Manage video call slots | P0 |

**User Stories:**
- As a doctor, I want to manage my appointment calendar
- As a doctor, I want to set my availability for consultations
- As a doctor, I want to manage teleconsultation time slots

**Calendar Features:**
- Day/Week/Month views
- Appointment types (in-person, video)
- Availability blocking
- Recurring availability patterns
- Timezone handling for international patients

---

### 7. Credentials

| Feature | Description | Priority |
|---------|-------------|----------|
| My Profile | Public-facing profile | P0 |
| Certifications | Upload/manage credentials | P0 |
| Verification Status | Blockchain verification status | P0 |
| Outcome Metrics | Success rates, patient volume (if opted-in) | P1 |

**User Stories:**
- As a doctor, I want to maintain my public profile
- As a doctor, I want my credentials blockchain-verified
- As a doctor, I want to showcase my success metrics (optionally)

**Profile Components:**
- Professional photo
- Biography/Introduction
- Education and training
- Specializations
- Years of experience
- Languages spoken
- Hospital affiliations
- Awards and recognitions
- Patient testimonials

**Verifiable Credentials:**
- Medical license
- Board certifications
- Specialty training certificates
- Fellowship completions
- Hospital privileges
- Continuing education credits

---

### 8. Settings

| Feature | Description | Priority |
|---------|-------------|----------|
| Notification Preferences | Alert settings | P0 |
| Profile Settings | Contact info, bio, photo | P0 |
| Security | Password, 2FA | P0 |

---

## User Flows

### Flow 1: Reviewing New Patient Inquiry

```
1. Receive notification of new inquiry
2. Navigate to "Patient Cases" → "New Requests"
3. Open case details
4. Review patient's shared medical records
5. If needed, request additional records
6. Assess treatment feasibility
7. Proceed to create treatment proposal
```

### Flow 2: Creating Treatment Proposal

```
1. Open patient case
2. Click "Create Proposal"
3. Select treatment template or start fresh
4. Add diagnosis summary
5. Specify procedure details
6. Use Cost Builder for itemized pricing
7. Set timeline and requirements
8. Review and send for patient approval
9. Proposal anchored on blockchain
```

### Flow 3: Conducting Video Consultation

```
1. Check schedule for upcoming teleconsult
2. Review patient records before call
3. Start video consultation at scheduled time
4. Conduct examination/discussion
5. End consultation
6. Add consultation notes
7. Share follow-up instructions with patient
```

---

## Verification & Trust

### Blockchain Verification Process

1. Doctor uploads credentials
2. Hospital admin verifies credentials
3. Platform team validates authenticity
4. Credentials anchored on blockchain
5. Verification badge displayed on profile

### Outcome Metrics (Opt-in)

- Total patients treated
- Procedure success rates
- Patient satisfaction scores
- Complication rates
- Average recovery times

---

## Technical Requirements

### Web Application
- Modern browsers support
- Responsive design for tablet use
- DICOM viewer integration
- WebRTC for video consultations
- Real-time notifications

### Tablet Optimization
- Touch-friendly interface
- Offline access to patient records
- Quick note-taking capabilities
- Signature capture for documents

---

## Security & Compliance

- Role-based access control
- Patient consent verification before record access
- End-to-end encrypted communications
- Session timeout and auto-logout
- Audit logging of all actions
- HIPAA compliant data handling
