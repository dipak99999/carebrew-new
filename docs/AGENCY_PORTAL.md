# Agency Portal Documentation

## Overview

| Attribute | Details |
|-----------|---------|
| **Portal Name** | Agency Portal |
| **User Type** | Medical Tourism Coordinators |
| **Platform** | Web Dashboard |
| **Purpose** | Manage patient journeys, partner hospitals, logistics |
| **Key Features** | Patient Management, Hospital Network, Travel Logistics, Billing |

---

## Target Users

- Medical tourism agencies
- Healthcare facilitators
- International patient coordinators
- Travel and logistics coordinators
- Agency operations managers

---

## Complete Feature Breakdown

### 1. Dashboard

| Menu | Feature | Description | Priority |
|------|---------|-------------|----------|
| 🏠 Dashboard | Overview | Active patients, pending bookings, revenue | P0 |
| 🏠 Dashboard | Pipeline Summary | Patients at each stage | P0 |
| 🏠 Dashboard | Alerts | Patient requests, hospital responses | P0 |

**Dashboard Metrics:**
- Active patient journeys
- New inquiries this week
- Pending proposals
- Upcoming patient arrivals
- Revenue (monthly/yearly)
- Commission earned
- Patient satisfaction score

---

### 2. Patient Management

| Menu | Feature | Description | Priority |
|------|---------|-------------|----------|
| 👥 Patient Management | All Patients | List of agency's patients | P0 |
| 👥 Patient Management | Add Patient | Register new patient | P0 |
| 👥 Patient Management | Patient Journey | Track end-to-end journey | P0 |
| 👥 Patient Management | Document Collection | Gather patient records | P0 |
| 👥 Patient Management | Assign Coordinator | Allocate internal coordinator | P0 |

**User Stories:**
- As an agency, I want to manage all my patients in one place
- As an agency, I want to track each patient's complete journey
- As an agency, I want to manage patient documents efficiently
- As an agency, I want to assign coordinators to patients

**Patient Journey Stages:**
1. Initial Inquiry
2. Requirements Gathering
3. Hospital Matching
4. Proposal Review
5. Booking Confirmed
6. Travel Arrangements
7. Pre-Arrival
8. In-Country (Treatment)
9. Post-Treatment Recovery
10. Return Travel
11. Follow-Up Care
12. Case Closed

---

### 3. Hospital Network

| Menu | Feature | Description | Priority |
|------|---------|-------------|----------|
| 🏥 Hospital Network | Partner Hospitals | List of partner hospitals | P0 |
| 🏥 Hospital Network | Hospital Profiles | View credentials, specialties, pricing | P0 |
| 🏥 Hospital Network | Send Inquiry | Submit treatment request on patient's behalf | P0 |
| 🏥 Hospital Network | Compare Hospitals | Side-by-side comparison | P1 |

**User Stories:**
- As an agency, I want to access my hospital partner network
- As an agency, I want to compare hospitals for patients
- As an agency, I want to see available procedures and pricing
- As an agency, I want to submit inquiries on behalf of patients

**Hospital Information:**
- Hospital profile and accreditations
- Specialties offered
- Doctor profiles
- Procedure pricing
- Success rates
- Patient reviews
- Commission structure
- Contact persons

---

### 4. Treatment Coordination

| Menu | Feature | Description | Priority |
|------|---------|-------------|----------|
| 📋 Treatment Coordination | Treatment Requests | All outgoing requests | P0 |
| 📋 Treatment Coordination | Proposals Received | Hospital responses | P0 |
| 📋 Treatment Coordination | Patient Approvals | Track patient decisions | P0 |
| 📋 Treatment Coordination | Scheduling | Coordinate treatment dates | P0 |

**User Stories:**
- As an agency, I want to request proposals from multiple hospitals
- As an agency, I want to compare proposals for my patients
- As an agency, I want to track patient decisions on proposals
- As an agency, I want to coordinate treatment scheduling

**Proposal Workflow:**
1. Receive patient inquiry
2. Select suitable hospitals
3. Submit proposal requests
4. Receive proposals from hospitals
5. Compare and shortlist
6. Present options to patient
7. Handle negotiations (if needed)
8. Confirm booking with hospital

---

### 5. Travel & Logistics

| Menu | Feature | Description | Priority |
|------|---------|-------------|----------|
| ✈️ Travel & Logistics | Visa Assistance | Track visa application status | P0 |
| ✈️ Travel & Logistics | Flight Booking | Flight details and status | P0 |
| ✈️ Travel & Logistics | Accommodation | Hotel/stay arrangements | P0 |
| ✈️ Travel & Logistics | Local Transport | Airport pickup, hospital transport | P0 |
| ✈️ Travel & Logistics | Itinerary Builder | Create patient travel itinerary | P1 |

**User Stories:**
- As an agency, I want to manage complete travel logistics
- As an agency, I want to track visa status
- As an agency, I want to coordinate local transportation
- As an agency, I want to build comprehensive travel itineraries

**Logistics Checklist:**
- [ ] Medical visa application
- [ ] Flight booking (outbound)
- [ ] Travel insurance
- [ ] Accommodation booking
- [ ] Airport pickup arrangement
- [ ] Hospital transfer coordination
- [ ] Interpreter arrangement (if needed)
- [ ] Return flight booking
- [ ] Follow-up accommodation (if needed)

---

### 6. Billing

| Menu | Feature | Description | Priority |
|------|---------|-------------|----------|
| 💳 Billing | Agency Invoices | Invoices to patients | P0 |
| 💳 Billing | Hospital Payments | Payments to hospitals | P0 |
| 💳 Billing | Commission Tracking | Agency commission per case | P0 |
| 💳 Billing | Financial Reports | Revenue and expense reports | P0 |

**User Stories:**
- As an agency, I want to track my earnings and commissions
- As an agency, I want to generate professional invoices
- As an agency, I want comprehensive financial reports

**Revenue Types:**
- Hospital commissions
- Service fees (facilitation)
- Travel coordination fees
- Visa assistance fees
- Accommodation margins
- Translation services

---

### 7. Communication

| Menu | Feature | Description | Priority |
|------|---------|-------------|----------|
| 💬 Communication | Patient Messages | Chat with patients | P0 |
| 💬 Communication | Hospital Messages | Chat with hospital coordinators | P0 |
| 💬 Communication | Broadcast Messages | Send updates to multiple patients | P1 |

**Communication Templates:**
- Inquiry acknowledgment
- Proposal presentation
- Booking confirmation
- Pre-travel checklist
- Arrival instructions
- Post-treatment follow-up
- Feedback request

---

### 8. Analytics

| Menu | Feature | Description | Priority |
|------|---------|-------------|----------|
| 📊 Analytics | Patient Analytics | Source countries, procedures, volume | P0 |
| 📊 Analytics | Hospital Performance | Response time, conversion, satisfaction | P0 |
| 📊 Analytics | Revenue Analytics | By hospital, by procedure | P0 |

**Key Analytics:**
- Patient source countries
- Popular procedures
- Hospital utilization
- Conversion funnel
- Average booking value
- Seasonal trends
- Revenue by market
- Customer satisfaction

---

### 9. Settings

| Menu | Feature | Description | Priority |
|------|---------|-------------|----------|
| ⚙️ Settings | Agency Profile | Public profile | P0 |
| ⚙️ Settings | Team Management | Add/manage coordinators | P0 |
| ⚙️ Settings | Hospital Partnerships | Manage partner agreements | P0 |
| ⚙️ Settings | Notification Settings | Alert preferences | P0 |

**Team Roles:**
- Agency Owner (full access)
- Operations Manager
- Patient Coordinator
- Travel Coordinator
- Finance Staff
- Viewer (read-only)

---

## Problems Faced by Medical Tourism Agencies

| # | Problem | Description | Impact |
|---|---------|-------------|--------|
| A1 | Unreliable hospital partners | Cannot verify hospital quality reliably | Reputation risk |
| A2 | Manual case management | Spreadsheets, emails, WhatsApp groups | Chaos, errors |
| A3 | Document collection chaos | Gathering patient records is painful | Delays |
| A4 | No unified platform | Different systems for hospitals, patients, logistics | Inefficiency |
| A5 | Transparency demands | Patients want cost breakdowns, agencies can't provide | Trust issues |
| A6 | Post-treatment follow-up | No structured way to support patients after return | Poor experience |
| A7 | Commission tracking | Manual tracking of payments and commissions | Revenue leakage |

---

## Data Points Managed

| Category | Data Points |
|----------|-------------|
| Agency Profile | Name, contact, regions served, partner hospitals |
| Patient Data | Registered patients, journey status, documents collected |
| Hospital Network | Partner hospitals, credentials, pricing, response times |
| Treatment Data | Inquiries sent, proposals received, patient decisions |
| Logistics Data | Visa status, flights, accommodation, transport |
| Financial Data | Patient invoices, hospital payments, commissions |
| Communication | Patient messages, hospital messages |

---

## User Flows

### Flow 1: Processing New Patient Inquiry

```
1. Receive patient inquiry (web/call/email)
2. Create patient profile
3. Gather medical requirements
4. Collect medical records
5. Identify suitable hospitals
6. Request proposals from hospitals
7. Compare received proposals
8. Present options to patient
9. Handle patient queries/negotiations
10. Confirm booking with chosen hospital
11. Initiate travel planning
```

### Flow 2: Coordinating Patient Travel

```
1. Patient confirms treatment booking
2. Initiate visa application process
3. Book flights (coordinate with treatment dates)
4. Arrange accommodation
5. Set up airport pickup
6. Confirm hospital admission
7. Arrange local transportation
8. Prepare arrival information package
9. Patient arrives → begin treatment phase
10. Coordinate return travel post-treatment
```

### Flow 3: Managing Multiple Proposals

```
1. Submit patient case to multiple hospitals
2. Track proposal responses
3. Receive proposals with different options
4. Compare on price, procedure, timeline
5. Create comparison summary for patient
6. Schedule consultation calls if needed
7. Handle negotiations
8. Finalize booking with selected hospital
```

---

## Integration Capabilities

### CRM Integration
- Patient data sync
- Lead management
- Follow-up automation

### Calendar Integration
- Appointment scheduling
- Travel date management
- Reminder automation

### Communication Tools
- Email integration
- WhatsApp Business API
- SMS notifications

### Payment Gateways
- International payments
- Multi-currency support
- Payment tracking

---

## Technical Requirements

### Web Application
- Modern browsers support
- Responsive design
- Real-time notifications
- Multi-language support
- Export capabilities

### Performance
- Fast page load times
- Concurrent user support
- Mobile-friendly interface
- Offline data caching

---

## Security & Privacy

- Role-based access control
- Patient data encryption
- Audit logging
- GDPR compliance for patient data
- Secure document storage
- Two-factor authentication
