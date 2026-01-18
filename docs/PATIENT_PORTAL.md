# Patient Portal Documentation

## Overview

| Attribute | Details |
|-----------|---------|
| **Portal Name** | Patient Portal |
| **User Type** | International Patients |
| **Platform** | Mobile App (Flutter) + Web |
| **Purpose** | Manage health records, find providers, track treatment |
| **Key Features** | Health Wallet, Provider Search, Treatment Tracking, Messaging, Insurance Claims |

---

## Target Users

- International patients seeking medical treatment abroad
- Patients from countries with different healthcare infrastructures
- Medical tourists requiring transparent cost information
- Patients needing post-treatment care continuity

---

## Feature Breakdown

### 1. Home Dashboard

| Feature | Description | Priority |
|---------|-------------|----------|
| Dashboard Overview | Summary of upcoming appointments, recent activity, notifications | P0 |
| Quick Actions | Upload record, Find doctor, Message provider | P0 |
| Health Score Card | Visual health summary based on uploaded records | P1 |
| Notification Center | Alerts for appointments, document requests, follow-ups | P0 |

**User Stories:**
- As a patient, I want to see my upcoming appointments at a glance so I can prepare accordingly
- As a patient, I want quick access to common actions so I can efficiently manage my healthcare
- As a patient, I want to receive timely notifications about my treatment journey

---

### 2. Health Wallet

| Feature | Description | Priority |
|---------|-------------|----------|
| My Records | View all uploaded medical records | P0 |
| Upload Records | Upload via camera, files, or FHIR import from hospital | P0 |
| Record Categories | Filter by: Lab Reports, Imaging/Scans, Prescriptions, Discharge Summaries, Vaccination | P0 |
| Blockchain Verification | View hash anchoring status for each document | P0 |
| Auto-Classification | AI-based document type detection | P1 |
| Share Records | Select records → Choose recipient → Set time-bound access | P0 |
| Consent Log | View who accessed what and when | P0 |

**User Stories:**
- As a patient, I want to upload my medical records easily so providers can access my history
- As a patient, I want to control who accesses my records and for how long
- As a patient, I want blockchain verification to ensure my records are tamper-proof
- As a patient, I want to see an audit trail of who accessed my records

**Record Categories:**
1. Lab Reports
2. Imaging/Scans (X-Ray, MRI, CT)
3. Prescriptions
4. Discharge Summaries
5. Vaccination Records
6. Medical History
7. Insurance Documents

---

### 3. Find Care

| Feature | Description | Priority |
|---------|-------------|----------|
| Search Providers | Search by specialty, procedure, country, hospital | P0 |
| Verified Providers | Filter by blockchain-verified credentials only | P0 |
| Provider Profile | View credentials, success rates, patient reviews, accreditations | P0 |
| Compare Providers | Side-by-side comparison of hospitals/doctors | P1 |
| Request Treatment | Submit treatment inquiry with attached records | P0 |

**User Stories:**
- As a patient, I want to search for verified providers so I can trust my healthcare choice
- As a patient, I want to compare providers side-by-side to make informed decisions
- As a patient, I want to see transparent success rates and patient reviews
- As a patient, I want to submit treatment inquiries with my medical records

**Search Filters:**
- Specialty (Cardiology, Orthopedics, Oncology, etc.)
- Procedure type
- Country/Region
- Hospital name
- Accreditation (JCI, NABH)
- Price range
- Languages spoken
- Patient rating

---

### 4. My Treatments

| Feature | Description | Priority |
|---------|-------------|----------|
| Active Treatment Plans | View current treatment proposals | P0 |
| Treatment Details | Procedure breakdown, cost transparency, timeline | P0 |
| Accept/Decline/Negotiate | Action buttons for treatment proposals | P0 |
| Treatment History | Past completed treatments | P0 |
| Blockchain Anchoring | View immutable treatment contract on-chain | P0 |

**User Stories:**
- As a patient, I want to see detailed treatment proposals with transparent costs
- As a patient, I want to accept, decline, or negotiate treatment plans
- As a patient, I want blockchain-anchored contracts for legal protection
- As a patient, I want to track my complete treatment history

**Treatment Workflow:**
1. Submit inquiry with medical records
2. Receive treatment proposal from provider
3. Review detailed cost breakdown
4. Accept/Decline/Request modifications
5. Treatment anchored on blockchain
6. Track treatment progress
7. Post-treatment follow-up

---

### 5. Messages

| Feature | Description | Priority |
|---------|-------------|----------|
| Chat Threads | Secure messaging with doctors, hospitals, agencies | P0 |
| File Sharing | Share records within chat (consent-logged) | P0 |
| Video Consultation | Schedule and join teleconsults | P0 |
| Consultation History | Past consultation recordings/notes | P1 |

**User Stories:**
- As a patient, I want to securely message my healthcare providers
- As a patient, I want to share specific records during conversations
- As a patient, I want to have video consultations with my doctors
- As a patient, I want to access past consultation notes

---

### 6. Billing & Insurance

| Feature | Description | Priority |
|---------|-------------|----------|
| Cost Estimates | View transparent cost breakdowns | P0 |
| Payment History | Past payments and receipts | P0 |
| Insurance Claims | Submit claims, track status | P0 |
| Claim Documents | Auto-generated proof of procedure for insurance | P0 |

**User Stories:**
- As a patient, I want transparent cost estimates before treatment
- As a patient, I want to easily submit insurance claims
- As a patient, I want auto-generated documentation for claim submission
- As a patient, I want to track my claim status in real-time

---

### 7. Follow-Up Care

| Feature | Description | Priority |
|---------|-------------|----------|
| Upcoming Appointments | Scheduled follow-ups with original provider | P0 |
| Medication Reminders | Drug schedule with alerts | P0 |
| Local Doctor Access | Share records with home country physician | P0 |
| Recovery Timeline | Post-procedure milestone tracking | P1 |

**User Stories:**
- As a patient, I want to maintain care continuity after returning home
- As a patient, I want medication reminders for my prescriptions
- As a patient, I want to share my treatment records with my local doctor
- As a patient, I want to track my recovery milestones

---

### 8. Profile & Settings

| Feature | Description | Priority |
|---------|-------------|----------|
| Personal Information | Name, age, nationality, emergency contact | P0 |
| Medical Profile | Allergies, chronic conditions, blood type | P0 |
| Consent Preferences | Default sharing rules | P0 |
| Language Settings | Preferred language for records translation | P1 |
| Notification Preferences | Email, SMS, push notification settings | P0 |
| Security | Password, 2FA, biometric login | P0 |

**Medical Profile Fields:**
- Blood type
- Known allergies
- Chronic conditions
- Current medications
- Past surgeries
- Family medical history
- Emergency contact

---

## User Flows

### Flow 1: Finding and Requesting Treatment

```
1. Login to Patient Portal
2. Navigate to "Find Care"
3. Search for providers by specialty/procedure
4. Filter by verified credentials
5. View provider profiles and compare
6. Select provider and "Request Treatment"
7. Attach relevant medical records
8. Submit inquiry
9. Wait for treatment proposal
10. Review, negotiate, or accept
```

### Flow 2: Uploading and Sharing Records

```
1. Navigate to "Health Wallet"
2. Click "Upload Records"
3. Select upload method (camera/file/FHIR)
4. AI auto-classifies document type
5. Document is blockchain-anchored
6. To share: Select records
7. Choose recipient (doctor/hospital)
8. Set access duration
9. Confirm sharing with consent log
```

### Flow 3: Managing Treatment Journey

```
1. View active treatment in "My Treatments"
2. Review detailed proposal
3. Message provider for questions
4. Accept treatment plan
5. Plan anchored on blockchain
6. Track treatment progress
7. Receive post-treatment instructions
8. Schedule follow-up appointments
9. Share records with local physician
```

---

## Security & Privacy

- End-to-end encryption for all communications
- Blockchain-anchored document verification
- Consent-based data sharing with time limits
- Complete audit trail of all data access
- Two-factor authentication support
- Biometric login (fingerprint/face)
- HIPAA and GDPR compliant

---

## Technical Requirements

### Mobile App (Flutter)
- iOS 13.0+ / Android 8.0+
- Camera access for document scanning
- Push notification support
- Biometric authentication
- Offline record viewing

### Web Application
- Modern browsers (Chrome, Firefox, Safari, Edge)
- Responsive design
- WebRTC for video consultations
- Progressive Web App (PWA) support=