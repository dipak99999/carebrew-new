# Data Dictionary

This document defines all data points managed within the MediBridge platform, organized by user role and data category.

---

## Patient Data Points

### Identity Data

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| patient_id | UUID | Unique patient identifier | Yes |
| first_name | String | Patient's first name | Yes |
| last_name | String | Patient's last name | Yes |
| date_of_birth | Date | Date of birth | Yes |
| nationality | String | Country of citizenship | Yes |
| passport_number | String | Passport number | Yes |
| email | String | Email address | Yes |
| phone | String | Phone number with country code | Yes |
| address | Object | Full address details | No |
| emergency_contact_name | String | Emergency contact person | Yes |
| emergency_contact_phone | String | Emergency contact number | Yes |
| emergency_contact_relation | String | Relationship to patient | Yes |
| profile_photo | URL | Profile picture | No |
| preferred_language | String | Preferred communication language | Yes |

### Medical Profile

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| blood_type | Enum | A+, A-, B+, B-, O+, O-, AB+, AB- | Yes |
| allergies | Array[String] | Known allergies | No |
| chronic_conditions | Array[String] | Ongoing medical conditions | No |
| current_medications | Array[Object] | Active medications | No |
| past_surgeries | Array[Object] | Previous surgical procedures | No |
| family_history | Array[Object] | Relevant family medical history | No |
| height | Number | Height in cm | No |
| weight | Number | Weight in kg | No |
| bmi | Number | Calculated BMI | Auto |

### Medical Records

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| record_id | UUID | Unique record identifier | Yes |
| patient_id | UUID | Reference to patient | Yes |
| record_type | Enum | lab_report, imaging, prescription, discharge_summary, vaccination | Yes |
| title | String | Document title | Yes |
| description | String | Document description | No |
| file_url | URL | Encrypted file location | Yes |
| file_type | String | PDF, DICOM, JPEG, etc. | Yes |
| file_size | Number | File size in bytes | Yes |
| upload_date | DateTime | When uploaded | Yes |
| document_date | Date | Date on document | No |
| source_hospital | String | Originating hospital | No |
| blockchain_hash | String | Hash anchored on blockchain | Yes |
| blockchain_tx_id | String | Blockchain transaction ID | Yes |
| verification_status | Enum | pending, verified, failed | Yes |
| fhir_resource_id | String | FHIR resource reference | No |

### Treatment Data

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| treatment_id | UUID | Unique treatment identifier | Yes |
| patient_id | UUID | Reference to patient | Yes |
| provider_id | UUID | Reference to hospital/doctor | Yes |
| status | Enum | inquiry, proposal_sent, accepted, in_treatment, completed | Yes |
| procedure_type | String | Type of procedure | Yes |
| diagnosis | String | Primary diagnosis | No |
| proposed_cost | Number | Estimated total cost | No |
| final_cost | Number | Actual cost | No |
| currency | String | Currency code (USD, INR, etc.) | Yes |
| treatment_start_date | Date | Start date | No |
| treatment_end_date | Date | End date | No |
| blockchain_contract_id | String | Smart contract reference | Yes |
| consent_granted | Boolean | Patient consent status | Yes |

### Consent Data

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| consent_id | UUID | Unique consent identifier | Yes |
| patient_id | UUID | Reference to patient | Yes |
| grantee_id | UUID | Who received access | Yes |
| grantee_type | Enum | doctor, hospital, agency, insurance | Yes |
| record_ids | Array[UUID] | Records shared | Yes |
| granted_at | DateTime | When access was granted | Yes |
| expires_at | DateTime | When access expires | Yes |
| revoked_at | DateTime | When access was revoked | No |
| access_type | Enum | view, download | Yes |
| blockchain_tx_id | String | Blockchain transaction ID | Yes |

### Financial Data

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| invoice_id | UUID | Unique invoice identifier | Yes |
| patient_id | UUID | Reference to patient | Yes |
| treatment_id | UUID | Reference to treatment | Yes |
| amount | Number | Invoice amount | Yes |
| currency | String | Currency code | Yes |
| status | Enum | pending, paid, partial, overdue | Yes |
| due_date | Date | Payment due date | Yes |
| paid_date | Date | When paid | No |
| payment_method | String | Payment method used | No |
| receipt_url | URL | Receipt document | No |

### Communication Data

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| message_id | UUID | Unique message identifier | Yes |
| thread_id | UUID | Conversation thread | Yes |
| sender_id | UUID | Who sent | Yes |
| receiver_id | UUID | Who received | Yes |
| message_type | Enum | text, file, system | Yes |
| content | String | Message content | Yes |
| attachments | Array[Object] | Attached files | No |
| sent_at | DateTime | When sent | Yes |
| read_at | DateTime | When read | No |
| consultation_id | UUID | If part of consultation | No |

---

## Doctor Data Points

### Identity Data

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| doctor_id | UUID | Unique doctor identifier | Yes |
| first_name | String | Doctor's first name | Yes |
| last_name | String | Doctor's last name | Yes |
| email | String | Professional email | Yes |
| phone | String | Contact number | Yes |
| profile_photo | URL | Professional photo | Yes |
| bio | Text | Professional biography | Yes |
| hospital_id | UUID | Primary hospital affiliation | Yes |
| languages | Array[String] | Languages spoken | Yes |

### Credentials

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| credential_id | UUID | Unique credential identifier | Yes |
| doctor_id | UUID | Reference to doctor | Yes |
| credential_type | Enum | medical_license, board_cert, specialty_cert, fellowship | Yes |
| credential_number | String | License/certificate number | Yes |
| issuing_authority | String | Issuing body | Yes |
| issue_date | Date | When issued | Yes |
| expiry_date | Date | Expiration date | No |
| document_url | URL | Certificate document | Yes |
| blockchain_hash | String | Hash anchored on blockchain | Yes |
| verification_status | Enum | pending, verified, rejected, expired | Yes |
| verified_at | DateTime | When verified | No |
| verified_by | UUID | Who verified | No |

### Professional Data

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| specialization | Array[String] | Medical specialties | Yes |
| sub_specialization | Array[String] | Sub-specialties | No |
| years_of_experience | Number | Years practicing | Yes |
| procedures_performed | Array[Object] | Procedures with counts | No |
| success_rate | Number | Optional success rate percentage | No |
| patient_volume | Number | Patients treated (annual) | No |
| average_rating | Number | Patient rating (1-5) | No |
| review_count | Number | Number of reviews | No |

### Schedule Data

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| schedule_id | UUID | Unique schedule identifier | Yes |
| doctor_id | UUID | Reference to doctor | Yes |
| day_of_week | Enum | monday, tuesday, etc. | Yes |
| start_time | Time | Availability start | Yes |
| end_time | Time | Availability end | Yes |
| appointment_type | Enum | in_person, teleconsult | Yes |
| slot_duration | Number | Minutes per slot | Yes |
| is_active | Boolean | Currently active | Yes |

---

## Hospital Admin Data Points

### Hospital Profile

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| hospital_id | UUID | Unique hospital identifier | Yes |
| name | String | Hospital name | Yes |
| legal_name | String | Registered legal name | Yes |
| description | Text | Hospital description | Yes |
| address | Object | Full address | Yes |
| city | String | City | Yes |
| country | String | Country | Yes |
| phone | String | Main contact number | Yes |
| email | String | Official email | Yes |
| website | URL | Hospital website | No |
| logo_url | URL | Hospital logo | Yes |
| photos | Array[URL] | Hospital photos | No |
| established_year | Number | Year established | No |
| bed_count | Number | Total beds | No |
| specialties | Array[String] | Medical specialties offered | Yes |
| facilities | Array[String] | Available facilities | No |

### Hospital Credentials

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| credential_id | UUID | Unique identifier | Yes |
| hospital_id | UUID | Reference to hospital | Yes |
| credential_type | Enum | jci, nabh, iso, national_license | Yes |
| credential_number | String | Accreditation number | Yes |
| issuing_authority | String | Accrediting body | Yes |
| issue_date | Date | When issued | Yes |
| expiry_date | Date | Expiration date | Yes |
| document_url | URL | Certificate document | Yes |
| blockchain_hash | String | Hash anchored on blockchain | Yes |
| verification_status | Enum | pending, verified, rejected, expired | Yes |

### Compliance Data

| Field | Type | Description | Required |
|-------|------|-------------|----------|
| compliance_id | UUID | Unique identifier | Yes |
| hospital_id | UUID | Reference to hospital | Yes |
| compliance_type | Enum | hipaa, gdpr, local_regulation | Yes |
| status | Enum | compliant, non_compliant, in_progress | Yes |
| last_audit_date | Date | Last compliance audit | No |
| next_audit_date | Date | Next scheduled audit | No |
| audit_report_url | URL | Audit report document | No |
| notes | Text | Compliance notes | No |

---

## Agency Data Points

| Category | Data Points |
|----------|-------------|
| Agency Profile | agency_id, name, contact_person, email, phone, address, regions_served, license_number |
| Patient Data | registered_patients[], journey_status, documents_collected[], assigned_coordinator |
| Hospital Network | partner_hospitals[], credentials, pricing_agreements, response_times, commission_rates |
| Treatment Data | inquiries_sent[], proposals_received[], patient_decisions[], treatment_bookings |
| Logistics Data | visa_applications[], flight_bookings[], accommodation[], transport_arrangements[] |
| Financial Data | patient_invoices[], hospital_payments[], commissions[], revenue_reports |
| Communication | patient_messages[], hospital_messages[], broadcast_messages[] |

---

## Insurance Data Points

| Category | Data Points |
|----------|-------------|
| Company Profile | company_id, name, registration_number, covered_regions[], network_hospitals[], contact_info |
| Claims Data | claim_id, patient_id, treatment_id, supporting_documents[], verification_status, decision, reason |
| Verification Data | blockchain_proofs[], procedure_timestamps, provider_credentials, cost_verification |
| Provider Network | verified_hospitals[], verified_doctors[], network_agreements[] |
| Financial Data | approved_amounts, paid_claims[], pending_payments[], settlement_reports |
| Fraud Data | flagged_claims[], investigation_status, fraud_patterns[], investigator_notes |
| Analytics | claims_volume, approval_rates, processing_times, fraud_rates, cost_trends |

---

## Blockchain-Anchored Data

### On-Chain Data (Immutable)

| Data Type | Contract | Purpose |
|-----------|----------|---------|
| Provider credential hashes | ProviderRegistry | Credential verification |
| Consent grant/revoke logs | ConsentContract | Access audit trail |
| Treatment plan hashes | TreatmentContract | Version integrity |
| Treatment acceptance signatures | TreatmentContract | Agreement proof |
| Claim proof hashes | ClaimContract | Fraud prevention |
| Document hashes | Multiple | Authenticity verification |

### Off-Chain Data (Database)

| Data Type | Storage | Rationale |
|-----------|---------|-----------|
| Patient profiles | MongoDB | Privacy, flexibility |
| Medical record files | AWS S3 (encrypted) | Size, privacy |
| Full treatment plans | MongoDB | Size, frequent updates |
| Messages | MongoDB | Performance |
| Analytics data | MongoDB | Aggregation needs |
| Session data | Redis | Performance |

---

## Data Sensitivity Classification

### Highly Sensitive (PHI)
- Medical records
- Diagnosis information
- Treatment details
- Lab results
- Imaging files

### Sensitive (PII)
- Patient identity
- Contact information
- Financial data
- Insurance information

### Internal
- Provider credentials
- Hospital profiles
- Pricing information
- Analytics data

### Public
- Hospital basic info
- Doctor public profiles
- Accreditation status
- Patient reviews (anonymized)
