# Clinic Management System — Feature Add-on Requirements

**Status:** Draft
**Scope:** Extension of existing Carebrew clinic management application
**Related:** [CLINIC_MANAGEMENT_IMPLEMENTATION_PLAN.md](CLINIC_MANAGEMENT_IMPLEMENTATION_PLAN.md)

---

## 1. Overview

This document specifies four new feature modules to be added to the existing clinic management application. The base system is already in place; the modules below extend it with patient communication, appointment visibility, medication scheduling, and pharmaceutical partnership integration.

### 1.1 Modules in Scope

- Digital Patient Records via WhatsApp
- Next Appointment Display
- Medicine Dosage Timetable with Database
- Brand Partnership Suggestion Engine

### 1.2 Out of Scope

- Existing patient registration, billing, and core EMR features
- Clinic staff management and payroll
- Hardware procurement

---

## 2. Module 1 — Digital Patient Records via WhatsApp

### 2.1 Purpose
Deliver each patient's visit record (prescription, diagnosis, advice, next visit) directly to their mobile phone as a WhatsApp message immediately after consultation.

### 2.2 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-1.1 | System sends a WhatsApp message to the patient's registered number after consultation is marked complete. | Must |
| FR-1.2 | Message includes: patient name, visit date, doctor name, diagnosis, prescribed medicines with dosage, advice, next appointment. | Must |
| FR-1.3 | Prescription is attached as a PDF for download and sharing with pharmacy. | Must |
| FR-1.4 | Patient can request full visit history by replying with a keyword (e.g., HISTORY). | Should |
| FR-1.5 | Doctor can manually re-trigger a record send from the patient's profile. | Must |
| FR-1.6 | Failed deliveries are logged and retried automatically up to 3 times. | Must |
| FR-1.7 | Patients can opt out of WhatsApp messages; their record is then emailed instead. | Should |

### 2.3 Technical Requirements

- Integration with WhatsApp Business API (Meta Cloud API or BSP such as Twilio, Gupshup, or Interakt).
- Pre-approved WhatsApp message templates for prescription delivery (required by Meta policy).
- PDF generator for prescription attachment.
- Delivery status webhook handler (sent / delivered / read / failed).
- Encrypted storage of message logs for audit and compliance.

### 2.4 Compliance

- Patient consent must be captured at registration before any WhatsApp communication.
- Records on the device are the patient's responsibility once delivered; clinic retains audit logs only.
- Adhere to local data protection law (e.g., DPDP Act 2023 in India).

---

## 3. Module 2 — Next Appointment Display

### 3.1 Purpose
Show patients and front-desk staff the next scheduled appointment clearly, both inside the clinic application and on the WhatsApp record.

### 3.2 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-2.1 | Each patient profile displays the next upcoming appointment (date, time, doctor, purpose). | Must |
| FR-2.2 | Next appointment is included in the WhatsApp record sent after each visit. | Must |
| FR-2.3 | Automatic WhatsApp reminder is sent 24 hours and 2 hours before the appointment. | Must |
| FR-2.4 | Patient can confirm, reschedule, or cancel by replying to the reminder. | Should |
| FR-2.5 | If no next appointment is set, system suggests one based on doctor's follow-up rule (e.g., 7 days, 14 days). | Should |
| FR-2.6 | Front-desk dashboard shows the day's and tomorrow's appointment list with status. | Must |

### 3.3 Technical Requirements

- Calendar/scheduler service integrated with the existing appointment module.
- Cron / scheduled job runner for reminder dispatch.
- Two-way WhatsApp interaction handler for confirmations and rescheduling.

---

## 4. Module 3 — Medicine Dosage Timetable

### 4.1 Purpose
Generate a clear, patient-friendly dosage schedule for every prescription, backed by a comprehensive medicine database covering generics, brands, strengths, forms, and standard dosing.

### 4.2 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-3.1 | Doctor selects a medicine from a searchable database (by brand or generic name). | Must |
| FR-3.2 | System auto-fills strength, form (tablet/syrup/injection), and standard dosage suggestions. | Must |
| FR-3.3 | Doctor sets frequency (OD/BD/TDS/QID/SOS), timing (before/after food), duration in days. | Must |
| FR-3.4 | System generates a per-day timetable showing exact times to take each medicine. | Must |
| FR-3.5 | Timetable is sent on WhatsApp as an image and PDF. | Must |
| FR-3.6 | Drug-drug interaction check runs across all prescribed medicines and warns the doctor. | Should |
| FR-3.7 | Allergy and contraindication check against patient's stored allergies. | Must |
| FR-3.8 | Database is updatable; new medicines can be added by an admin role. | Must |

### 4.3 Sample Dosage Timetable Format

| Medicine | Morning | Afternoon | Night | With Food | Days |
|---|---|---|---|---|---|
| Paracetamol 500mg | 8:00 AM | 2:00 PM | 10:00 PM | After | 5 |
| Amoxicillin 500mg | 8:00 AM | — | 10:00 PM | After | 7 |
| Pantoprazole 40mg | 7:30 AM | — | — | Before | 10 |

### 4.4 Medicine Database Requirements

- Minimum 10,000+ medicines covering common Indian and international brands.
- Each entry: generic name, brand name, manufacturer, composition, strength, form, MRP, schedule (H/H1/X), standard adult and pediatric dose.
- Sourceable from public datasets (CDSCO, 1mg, Medkart) or licensed providers.
- Versioned and auditable; updates logged with date and admin user.

---

## 5. Module 4 — Brand Partnership Suggestion Engine

### 5.1 Purpose
Promote partner pharmaceutical brands as the top-ranked suggestion when the doctor prescribes a medicine with the same composition, while keeping the doctor's right to override.

### 5.2 Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-4.1 | Admin can mark specific brands as 'Partner' with a priority weight per composition. | Must |
| FR-4.2 | When doctor types a generic or composition, partner brands appear at the top of the dropdown with a 'Partner' badge. | Must |
| FR-4.3 | Non-partner alternatives remain visible below partner brands; doctor can pick any. | Must |
| FR-4.4 | Partnership campaigns can have start and end dates; expired ones auto-deprioritize. | Must |
| FR-4.5 | System logs every prescription with brand chosen vs. brand suggested for partner reporting. | Must |
| FR-4.6 | Admin dashboard shows partner-wise prescription counts, conversion rate, and revenue share (if applicable). | Should |
| FR-4.7 | If a partner brand is out of stock at nearby pharmacies, system flags it and shows next-best partner. | Could |

### 5.3 Suggestion Ranking Logic

1. Filter all medicines matching the requested composition and strength.
2. Apply patient allergy and contraindication filter.
3. Sort: Partner status (desc) → Partnership weight (desc) → Brand popularity (desc) → Price (asc).
4. Display top 5 with the partner badge clearly shown.
5. Doctor's manual override is always allowed and logged.

### 5.4 Ethical & Legal Note

Partner suggestions must never block, hide, or remove clinically appropriate alternatives. The doctor's clinical judgment is final. The system must comply with the Indian Medical Council (Professional Conduct) Regulations and equivalent local laws prohibiting undue inducement in prescription practice. Disclose partnership relationships in the patient-facing prescription footer if required by jurisdiction.

---

## 6. Cross-Cutting Requirements

### 6.1 Roles & Permissions

| Role | Permissions |
|---|---|
| Admin | Manage medicine database, partnerships, templates, all reports |
| Doctor | Prescribe, view patient records, override suggestions |
| Front Desk | Manage appointments, send/resend records, view schedule |
| Patient | Receive WhatsApp records, confirm/reschedule appointments |

### 6.2 Non-Functional Requirements

- WhatsApp message dispatch within 30 seconds of consultation closure.
- Medicine search response under 500 ms for up to 10,000 entries.
- Audit log retained for 7 years (medical record retention norm).
- System uptime 99.5% during clinic operating hours.
- All patient data encrypted at rest and in transit.

### 6.3 Integrations

- WhatsApp Business API provider
- Medicine database provider (licensed or in-house)
- Existing clinic application — patient module, appointment module, prescription module
- PDF generation library

---

## 7. Suggested Delivery Phases

| Phase | Modules | Approx. Effort |
|---|---|---|
| Phase 1 | Medicine database + Dosage timetable | 4–6 weeks |
| Phase 2 | WhatsApp record delivery + Next appointment display | 3–4 weeks |
| Phase 3 | Brand partnership suggestion engine + Admin reporting | 3–4 weeks |
| Phase 4 | Two-way WhatsApp (confirm/reschedule), interaction checks | 2–3 weeks |

---

## 8. Acceptance Criteria

- Patient receives a complete, readable WhatsApp record within 30 seconds of visit closure in 95% of cases.
- Next appointment is visible on patient profile and WhatsApp record for every active patient.
- Dosage timetable is generated for 100% of multi-medicine prescriptions and matches doctor's input exactly.
- Partner brands appear in the top 3 suggestions for matching compositions in 100% of cases during active campaigns.
- Doctor override of partner suggestion is always allowed and recorded.

---

## 9. Open Questions

- Which WhatsApp BSP will be used (cost and template approval differ)?
- Will the medicine database be licensed from a provider or built in-house?
- Are partnership commercials per-prescription, monthly retainer, or campaign-based?
- Should patients be able to download full medical history via WhatsApp, or restricted to last visit?
- Multi-language support for WhatsApp messages — required from day one?
