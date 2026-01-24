# Billing Module

Complete billing and insurance claims management system for the Hospital Admin Portal.

## Overview

The Billing module provides comprehensive functionality for managing invoices, insurance claims, and payment tracking. It includes automated invoice number generation, payment processing, insurance claim management, and financial reporting.

## Features

### Invoice Management
- Create, update, and manage invoices
- Auto-generated invoice numbers (INV-YYYY-NNNNNN)
- Line item support with quantities, prices, and discounts
- Automatic calculation of totals, taxes, and discounts
- Payment tracking with transaction history
- Invoice status lifecycle (draft → sent → paid)
- Overdue invoice detection
- PDF generation capability

### Insurance Claims
- Create and manage insurance claims
- Auto-generated claim numbers (CLM-YYYY-NNNNNN)
- Support for multiple claim types (inpatient, outpatient, emergency, etc.)
- ICD-10 diagnosis codes and CPT procedure codes
- Claim submission to insurance providers
- Claim processing (approve/reject/partial approval)
- Settlement tracking
- Link claims to invoices

### Payment Processing
- Record payments with multiple payment methods
- Track payment transactions
- Payment history by invoice or patient
- Automatic invoice status updates based on payments
- Payment summary reports

### Reports & Analytics
- Revenue summary (total, paid, pending, overdue)
- Outstanding invoices report
- Payment summary by method and date
- Claims statistics and approval rates
- Patient payment history

## Directory Structure

```
billing/
├── dto/
│   ├── create-invoice.dto.ts       # Invoice creation DTO
│   ├── update-invoice.dto.ts       # Invoice update DTO
│   ├── record-payment.dto.ts       # Payment recording DTO
│   ├── create-claim.dto.ts         # Claim creation DTO
│   ├── update-claim.dto.ts         # Claim update DTO
│   └── process-claim.dto.ts        # Claim processing DTO
├── entities/
│   ├── invoice.entity.ts           # Invoice entity (already created)
│   └── insurance-claim.entity.ts   # Insurance claim entity (already created)
├── billing.controller.ts           # REST API controller
├── billing.module.ts               # Module definition
├── invoices.service.ts             # Invoice business logic
├── claims.service.ts               # Claims business logic
├── payments.service.ts             # Payment processing logic
└── index.ts                        # Module exports

```

## API Endpoints

### Invoice Endpoints

#### `POST /billing/invoices`
Create a new invoice
- **Permission:** `billing.create`
- **Body:** CreateInvoiceDto

#### `GET /billing/invoices`
List all invoices with filters
- **Permission:** `billing.read`
- **Query params:** status, patientId, startDate, endDate, page, limit

#### `GET /billing/invoices/:id`
Get invoice by ID
- **Permission:** `billing.read`

#### `PUT /billing/invoices/:id`
Update invoice (draft only)
- **Permission:** `billing.update`
- **Body:** UpdateInvoiceDto

#### `POST /billing/invoices/:id/send`
Send invoice to patient
- **Permission:** `billing.send`

#### `POST /billing/invoices/:id/payment`
Record payment for invoice
- **Permission:** `billing.payments`
- **Body:** RecordPaymentDto

#### `GET /billing/invoices/:id/pdf`
Generate invoice PDF
- **Permission:** `billing.read`

#### `GET /billing/invoices/:id/payment-history`
Get payment history for invoice
- **Permission:** `billing.read`

### Claims Endpoints

#### `POST /billing/claims`
Create a new insurance claim
- **Permission:** `billing.create`
- **Body:** CreateClaimDto

#### `GET /billing/claims`
List all claims with filters
- **Permission:** `billing.read`
- **Query params:** status, patientId, invoiceId, startDate, endDate, page, limit

#### `GET /billing/claims/:id`
Get claim by ID
- **Permission:** `billing.read`

#### `PUT /billing/claims/:id`
Update claim (draft only)
- **Permission:** `billing.update`
- **Body:** UpdateClaimDto

#### `POST /billing/claims/:id/submit`
Submit claim to insurance
- **Permission:** `billing.claims.submit`
- **Body:** { submissionMethod: string }

#### `POST /billing/claims/:id/process`
Process claim (approve/reject)
- **Permission:** `billing.claims.process`
- **Body:** ProcessClaimDto

#### `POST /billing/claims/:id/settlement`
Record settlement for claim
- **Permission:** `billing.claims.process`
- **Body:** { settlementAmount: number, settlementDate?: string }

### Reports Endpoints

#### `GET /billing/reports/revenue`
Get revenue summary
- **Permission:** `billing.reports`
- **Query params:** startDate, endDate

#### `GET /billing/reports/outstanding`
Get outstanding invoices
- **Permission:** `billing.reports`

#### `GET /billing/reports/payments`
Get payment summary
- **Permission:** `billing.reports`
- **Query params:** startDate, endDate

#### `GET /billing/reports/claims`
Get claims summary
- **Permission:** `billing.reports`
- **Query params:** startDate, endDate

#### `GET /billing/patients/:patientId/payments`
Get patient payment history
- **Permission:** `billing.read`

#### `GET /billing/payments/recent`
Get recent payments
- **Permission:** `billing.read`
- **Query params:** limit

## Business Logic

### Invoice Calculations

**Formula:**
```
taxAmount = subtotal × (taxRate / 100)
totalAmount = subtotal + taxAmount - discountAmount
balanceDue = totalAmount - paidAmount
```

**Status Flow:**
1. `draft` - Initial state, can be edited
2. `sent` - Sent to patient
3. `viewed` - Patient has viewed invoice
4. `partially_paid` - Some payment received
5. `paid` - Fully paid (balanceDue = 0)
6. `overdue` - Past due date with outstanding balance
7. `cancelled` - Cancelled invoice
8. `refunded` - Payment refunded
9. `written_off` - Bad debt write-off

### Invoice Payment Processing

When a payment is recorded:
1. Validate payment amount ≤ balanceDue
2. Update paidAmount += payment amount
3. Recalculate balanceDue
4. Add transaction to payment history
5. Update status:
   - If balanceDue = 0 → `paid`
   - If balanceDue > 0 and paidAmount > 0 → `partially_paid`
6. Set paidDate if fully paid

### Claim Processing

**Status Flow:**
1. `draft` - Initial state
2. `submitted` - Submitted to insurance
3. `pending_review` - Awaiting review
4. `under_review` - Being reviewed
5. `approved` - Fully approved
6. `partially_approved` - Partially approved
7. `rejected` - Rejected
8. `paid` - Settlement received
9. `appealed` - Under appeal
10. `closed` - Claim closed

**Approval Logic:**
- If approvedAmount = claimedAmount → `approved`
- If approvedAmount < claimedAmount → `partially_approved`
- Calculate rejectedAmount = claimedAmount - approvedAmount

**Settlement:**
When settlement is recorded for approved claims:
1. Update paidAmount on claim
2. Set actualSettlementDate
3. Update claim status to `paid`
4. Record payment transaction on linked invoice
5. Update invoice amounts and status

## Data Models

### Invoice Line Item
```typescript
{
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  taxRate?: number;
  discount?: number;
}
```

### Payment Transaction
```typescript
{
  date: string;
  amount: number;
  method: string;
  reference?: string;
  processedBy?: string;
}
```

## Permissions

Required permissions for endpoints:
- `billing.create` - Create invoices and claims
- `billing.read` - View invoices, claims, and reports
- `billing.update` - Update draft invoices and claims
- `billing.send` - Send invoices to patients
- `billing.payments` - Record payments
- `billing.claims.submit` - Submit claims to insurance
- `billing.claims.process` - Process claims (approve/reject)
- `billing.reports` - Access financial reports

## Usage Examples

### Create Invoice
```typescript
POST /billing/invoices
{
  "patientId": "uuid",
  "treatmentId": "uuid",
  "title": "Medical Consultation",
  "lineItems": [
    {
      "description": "Consultation Fee",
      "quantity": 1,
      "unitPrice": 150.00,
      "amount": 150.00
    },
    {
      "description": "Lab Tests",
      "quantity": 3,
      "unitPrice": 50.00,
      "amount": 150.00
    }
  ],
  "subtotal": 300.00,
  "taxRate": 10,
  "discountAmount": 20.00,
  "dueDate": "2026-02-28"
}
```

### Record Payment
```typescript
POST /billing/invoices/:id/payment
{
  "amount": 150.00,
  "paymentMethod": "credit_card",
  "paymentReference": "TXN-123456",
  "paymentNotes": "Online payment"
}
```

### Create Insurance Claim
```typescript
POST /billing/claims
{
  "patientId": "uuid",
  "invoiceId": "uuid",
  "insuranceProvider": "BlueCross BlueShield",
  "policyNumber": "POL-123456",
  "policyHolderName": "John Doe",
  "claimType": "outpatient",
  "diagnosisCodes": ["M54.5", "M25.561"],
  "procedureCodes": ["99213", "99214"],
  "claimedAmount": 1500.00
}
```

### Process Claim
```typescript
POST /billing/claims/:id/process
{
  "status": "approved",
  "approvedAmount": 1200.00,
  "insuranceReferenceNumber": "INS-REF-123456"
}
```

## Integration

To use this module in your application:

1. **Import the module:**
```typescript
import { BillingModule } from './modules/billing/billing.module';

@Module({
  imports: [
    BillingModule,
    // other modules...
  ],
})
export class AppModule {}
```

2. **Inject services:**
```typescript
import { InvoicesService, ClaimsService } from './modules/billing';

constructor(
  private readonly invoicesService: InvoicesService,
  private readonly claimsService: ClaimsService,
) {}
```

## Scheduled Tasks

Consider adding a cron job to automatically mark overdue invoices:

```typescript
import { Cron } from '@nestjs/schedule';

@Cron('0 0 * * *') // Daily at midnight
async markOverdueInvoices() {
  const count = await this.invoicesService.markOverdue();
  console.log(`Marked ${count} invoices as overdue`);
}
```

## Future Enhancements

- [ ] Actual PDF generation using PDFKit or Puppeteer
- [ ] Email notifications for invoices and claims
- [ ] Recurring invoices
- [ ] Payment plans and installments
- [ ] Integration with payment gateways (Stripe, PayPal)
- [ ] Integration with insurance APIs for automated claim submission
- [ ] Advanced analytics and charts
- [ ] Export to CSV/Excel
- [ ] Multi-currency support
- [ ] Credit notes and refunds
- [ ] Automated reminders for overdue invoices

## Notes

- Invoice numbers are auto-generated in format: INV-YYYY-NNNNNN
- Claim numbers are auto-generated in format: CLM-YYYY-NNNNNN
- All monetary calculations use 2 decimal precision
- Payment transactions are stored as JSON array in the invoice entity
- Only draft invoices can be fully edited
- Only draft claims can be fully edited
- Cancelled invoices cannot receive payments
- Claims must be submitted before processing
