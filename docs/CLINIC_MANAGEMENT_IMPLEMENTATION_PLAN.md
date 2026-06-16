# Clinic Management System — Implementation Plan

**Companion to:** [CLINIC_MANAGEMENT_REQUIREMENTS.md](CLINIC_MANAGEMENT_REQUIREMENTS.md)
**Decision needed from:** Tech lead
**Last updated:** 2026-04-22

---

## 1. TL;DR Recommendation

**Primary host: `DOCTOR-PORTAL`** — the four feature modules are inherently doctor-driven (prescriptions, dosage, post-consultation messaging) and DOCTOR-PORTAL already has the `appointments`, `cases`, `treatment-plans`, `clinical-notes`, `messages`, and `notifications` modules that these features need to plug into.

**Supporting changes:**
- **`HOSPITAL-ADMIN-PORTAL`** — admin UI for the medicine database (CRUD), partner brand management, and partnership analytics dashboard.
- **`PATIENT-PORTAL`** — extend opt-in/opt-out for WhatsApp delivery, view dosage timetable in-app, confirm/reschedule appointments.
- **`HOSPITAL-MANAGEMENT-PORTAL`** — front-desk dashboard (today's / tomorrow's appointments). It already has `AppointmentsPage` UI; needs the same backend wired in.

**Do not host the core in:** UNIFIED-PORTAL (gateway), AGENCY-PORTAL (medical tourism), INSURANCE-PORTAL (claims), SUPER-ADMIN-PORTAL (governance), Website (marketing).

---

## 2. Why DOCTOR-PORTAL Is the Right Home

### Already present (reuse, don't rebuild)

| What exists in DOCTOR-PORTAL | Maps to which requirement |
|---|---|
| `appointments`, `availability` modules | FR-2.1 next appointment, FR-2.3 reminders |
| `cases`, `clinical-notes`, `treatment-plans` | FR-1.2 visit record contents |
| `messages` (with `smsNotificationSent` flag) | FR-1.1 WhatsApp dispatch hook point |
| `notifications` module | FR-1.6 retry logic, FR-2.3 reminder scheduling |
| `records`, `timeline` | FR-1.4 history-by-keyword |
| `storage` | FR-1.3 PDF storage |
| Doctor as primary user | FR-3.1–FR-3.4 prescribe + dosage workflow |

### What needs to be added

| New module / surface | Where |
|---|---|
| `prescriptions` (NestJS module) | `DOCTOR-PORTAL/server/src/modules/prescriptions/` |
| `medicines` (catalog + search API) | `DOCTOR-PORTAL/server/src/modules/medicines/` |
| `whatsapp` (BSP adapter + webhooks) | `DOCTOR-PORTAL/server/src/modules/whatsapp/` |
| Prescription PDF generator | `DOCTOR-PORTAL/server/src/services/pdf/` |
| Prescription form + dosage timetable UI | `DOCTOR-PORTAL/client/src/pages/Prescriptions/` |
| Medicine search component (typeahead) | `DOCTOR-PORTAL/client/src/components/MedicineSearch/` |
| Re-trigger send button on patient profile | `DOCTOR-PORTAL/client/src/pages/PatientRecords/` |

---

## 3. Per-Portal Plan

### 3.1 DOCTOR-PORTAL — primary host

**Scope:** All four feature modules' core logic and doctor-facing UI.

**New backend modules (`server/src/modules/`):**

```
prescriptions/
  prescription.entity.ts          # patient, doctor, visit, medicines[], advice, nextVisit
  prescription-item.entity.ts     # medicine ref, dosage, frequency, duration, food timing
  prescriptions.controller.ts
  prescriptions.service.ts        # creates prescription, triggers WhatsApp send
  prescriptions.module.ts

medicines/
  medicine.entity.ts              # generic, brand, manufacturer, strength, form, MRP, schedule
  medicine-composition.entity.ts  # for partner-suggestion lookups
  medicines.controller.ts         # search, by-composition, by-id
  medicines.service.ts            # caches search index, allergy/contraindication checks
  medicines.module.ts

whatsapp/
  whatsapp.controller.ts          # webhook for delivery status + inbound replies
  whatsapp.service.ts             # template send, retry, opt-out tracking
  whatsapp.module.ts
  templates/                      # pre-approved Meta templates (tracked in source)

partnerships/
  partner-brand.entity.ts         # brand, composition, weight, campaign window
  prescription-suggestion-log.entity.ts  # FR-4.5 audit trail
  partnerships.service.ts         # ranking algorithm (FR-5.3)
  partnerships.module.ts          # consumed by medicines.service for ranking
```

**New cron job:** appointment reminder dispatcher — 24h and 2h pre-appointment (extend `notifications` module, not a new one).

**New frontend pages (`client/src/pages/`):**
- `Prescriptions/PrescriptionEditor.tsx` — medicine search, dosage form, live timetable preview
- `Prescriptions/DosageTimetable.tsx` — read-only timetable view
- `PatientRecords/SendRecord.tsx` — re-trigger WhatsApp send (FR-1.5)

---

### 3.2 HOSPITAL-ADMIN-PORTAL — admin tooling

**Scope:** Medicine database CRUD, partner brand management, partnership analytics.

**New backend modules:**

```
medicines-admin/                 # admin CRUD over the same DB tables DOCTOR-PORTAL reads
  medicines-admin.controller.ts  # POST/PUT/DELETE; doctor portal is read-only
  medicines-admin.service.ts     # version log, audit trail (FR-3.8, FR-4.4 expiry)

partnerships-admin/
  partnerships-admin.controller.ts
  partnerships-admin.service.ts  # CRUD partner brands, campaign windows, weights
  partnership-reports.service.ts # aggregates from prescription-suggestion-log
```

**New frontend pages (`client/src/pages/`):**
- `MedicineDatabase/` — list, add, edit, bulk import (CSV from CDSCO/1mg)
- `Partnerships/` — partner list, create campaign, weight editor
- `Analytics/PartnerReports.tsx` — extends existing `Analytics/` with partner-wise prescription counts, conversion rate (FR-4.6)

**Note:** medicines + partnerships tables should live in a **shared database** that both DOCTOR-PORTAL and HOSPITAL-ADMIN-PORTAL connect to (or expose via a small internal API). Don't duplicate.

---

### 3.3 PATIENT-PORTAL — patient-facing surfaces

**Scope:** Consent, opt-out, in-app dosage view, appointment confirmation.

**Changes:**
- Extend `profile` module: WhatsApp opt-in/opt-out flag (FR-1.7).
- Extend existing `reminders` module: ingest dosage timetable from prescription, render schedule.
- New page `MyDosageSchedule.tsx` under `client/src/pages/` — same data as the WhatsApp timetable, in-app version.
- Extend `follow-up` / `appointments` UI to surface "next appointment" prominently (FR-2.1 patient-side mirror).

**No new modules** — reuse `notifications`, `reminders`, `profile`.

---

### 3.4 HOSPITAL-MANAGEMENT-PORTAL — front-desk dashboard

**Scope:** Today's and tomorrow's appointment list with status (FR-2.6).

**Caveat:** `HOSPITAL-MANAGEMENT-PORTAL/server/` is currently empty (`.gitkeep` only). Two options:

- **Option A (recommended):** Have the existing `AppointmentsPage` client read from DOCTOR-PORTAL's appointments API. No new server here — keep it client-only as it is today.
- **Option B:** Stand up its server with a thin pass-through to DOCTOR-PORTAL. Heavier lift; only worth it if front-desk gets a lot of additional bespoke logic later.

**Recommend Option A** to avoid scope creep.

---

### 3.5 SUPER-ADMIN-PORTAL — read-only oversight (optional)

If platform-wide reporting on partner conversion is required, add a single read-only dashboard fed by `partnerships-admin`'s aggregate API. Not required for Phase 1–3.

---

### 3.6 Portals NOT touched

| Portal | Why excluded |
|---|---|
| AGENCY-PORTAL | Medical tourism scope — patient journeys across hospitals, not clinic ops |
| INSURANCE-PORTAL | Claims/pre-auth domain; no clinic workflow |
| UNIFIED-PORTAL | Gateway/router only; no business logic should live here |
| Website | Public marketing site |

---

## 4. Phasing (mapped to requirements doc §7)

| Phase | Portals touched | Deliverables |
|---|---|---|
| **Phase 1** — Medicine DB + Dosage timetable | DOCTOR-PORTAL, HOSPITAL-ADMIN-PORTAL | `medicines` module, search API, admin CRUD, doctor prescription editor, timetable generator |
| **Phase 2** — WhatsApp records + Next appointment | DOCTOR-PORTAL, PATIENT-PORTAL, HOSPITAL-MANAGEMENT-PORTAL | `whatsapp` module, BSP integration, PDF generator, opt-out flag, front-desk dashboard, reminder cron |
| **Phase 3** — Brand partnership engine | DOCTOR-PORTAL, HOSPITAL-ADMIN-PORTAL | `partnerships` module, ranking logic, partner badge UI, partner reports dashboard |
| **Phase 4** — Two-way WhatsApp + interaction checks | DOCTOR-PORTAL, PATIENT-PORTAL | Inbound webhook routing (HISTORY keyword, confirm/reschedule), drug-drug interaction checker |

---

## 5. Risks & Open Calls

- **Database boundary** — `medicines` and `partnerships` tables are shared between DOCTOR-PORTAL and HOSPITAL-ADMIN-PORTAL. Decide: shared schema, separate schema with replication, or expose via internal API. Cleanest: shared schema, two services connecting.
- **WhatsApp BSP choice** drives template approval timeline; pick before Phase 2 starts.
- **Medicine database licensing** — public datasets (CDSCO) are a starting point; licensed providers (1mg, Medkart) give faster coverage at recurring cost.
- **Ethical guardrails on partner ranking** — keep ranking logic auditable and ensure clinically inappropriate suggestions can never outrank safe alternatives (FR-5.4).
- **HOSPITAL-MANAGEMENT-PORTAL server is empty** — confirm Option A (client-only, reads from DOCTOR-PORTAL) is acceptable to the team before building.

---

## 6. Quick Reference — Where Each Requirement Lives

| Req | Primary portal | Module / surface |
|---|---|---|
| FR-1.1 to FR-1.6 | DOCTOR-PORTAL | `whatsapp`, `prescriptions`, `notifications` |
| FR-1.7 | PATIENT-PORTAL + DOCTOR-PORTAL | `profile` opt-out → `whatsapp` honors it |
| FR-2.1, FR-2.6 | DOCTOR-PORTAL + HOSPITAL-MANAGEMENT-PORTAL | `appointments` API, front-desk client |
| FR-2.2, FR-2.3 | DOCTOR-PORTAL | `whatsapp` + reminder cron |
| FR-2.4 | DOCTOR-PORTAL | `whatsapp` inbound webhook |
| FR-3.1 to FR-3.5 | DOCTOR-PORTAL | `medicines`, `prescriptions`, PDF generator |
| FR-3.6, FR-3.7 | DOCTOR-PORTAL | `medicines.service` interaction/allergy check |
| FR-3.8 | HOSPITAL-ADMIN-PORTAL | `medicines-admin` |
| FR-4.1, FR-4.4 | HOSPITAL-ADMIN-PORTAL | `partnerships-admin` |
| FR-4.2, FR-4.3 | DOCTOR-PORTAL | `medicines.service` ranking + UI badge |
| FR-4.5 | DOCTOR-PORTAL | `prescription-suggestion-log` |
| FR-4.6 | HOSPITAL-ADMIN-PORTAL | `partnership-reports` |
| FR-4.7 | DOCTOR-PORTAL (deferred) | `medicines.service` stock check |
