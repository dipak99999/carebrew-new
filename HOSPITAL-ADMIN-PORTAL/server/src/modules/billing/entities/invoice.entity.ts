import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { Treatment } from '../../treatments/entities/treatment.entity';
import { User } from '../../users/entities/user.entity';

export enum InvoiceStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  SENT = 'sent',
  VIEWED = 'viewed',
  PARTIALLY_PAID = 'partially_paid',
  PAID = 'paid',
  OVERDUE = 'overdue',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
  WRITTEN_OFF = 'written_off',
}

export enum PaymentMethod {
  CASH = 'cash',
  CREDIT_CARD = 'credit_card',
  DEBIT_CARD = 'debit_card',
  BANK_TRANSFER = 'bank_transfer',
  ONLINE_PAYMENT = 'online_payment',
  INSURANCE = 'insurance',
  CHEQUE = 'cheque',
  OTHER = 'other',
}

@Entity('invoices')
@Index(['invoiceNumber'], { unique: true })
@Index(['patientId'])
@Index(['treatmentId'])
@Index(['status'])
@Index(['issueDate'])
@Index(['dueDate'])
export class Invoice extends BaseEntity {
  // Invoice Identification
  @Column({ name: 'invoice_number', type: 'varchar', length: 50, unique: true })
  invoiceNumber: string;

  // Associations
  @Column({ name: 'patient_id', type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Patient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  @Column({ name: 'treatment_id', type: 'uuid', nullable: true })
  treatmentId: string | null;

  @ManyToOne(() => Treatment, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'treatment_id' })
  treatment: Treatment;

  // Invoice Details
  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  // Financial Information
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  subtotal: number;

  @Column({ name: 'tax_rate', type: 'decimal', precision: 5, scale: 2, default: 0 })
  taxRate: number;

  @Column({ name: 'tax_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  taxAmount: number;

  @Column({ name: 'discount_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  discountAmount: number;

  @Column({ name: 'discount_percentage', type: 'decimal', precision: 5, scale: 2, default: 0 })
  discountPercentage: number;

  @Column({ name: 'total_amount', type: 'decimal', precision: 10, scale: 2 })
  totalAmount: number;

  @Column({ name: 'paid_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  paidAmount: number;

  @Column({ name: 'balance_due', type: 'decimal', precision: 10, scale: 2 })
  balanceDue: number;

  @Column({ type: 'varchar', length: 10, default: 'USD' })
  currency: string;

  // Line Items
  @Column({ name: 'line_items', type: 'json', nullable: true })
  lineItems: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    amount: number;
    taxRate?: number;
    discount?: number;
  }> | null;

  // Status
  @Column({ type: 'enum', enum: InvoiceStatus, default: InvoiceStatus.DRAFT })
  status: InvoiceStatus;

  // Payment Information
  @Column({ name: 'payment_method', type: 'enum', enum: PaymentMethod, nullable: true })
  paymentMethod: PaymentMethod | null;

  @Column({ name: 'payment_reference', type: 'varchar', length: 255, nullable: true })
  paymentReference: string | null;

  @Column({ name: 'payment_notes', type: 'text', nullable: true })
  paymentNotes: string | null;

  // Dates
  @Column({ name: 'issue_date', type: 'date' })
  issueDate: Date;

  @Column({ name: 'due_date', type: 'date' })
  dueDate: Date;

  @Column({ name: 'sent_date', type: 'timestamp', nullable: true })
  sentDate: Date | null;

  @Column({ name: 'viewed_date', type: 'timestamp', nullable: true })
  viewedDate: Date | null;

  @Column({ name: 'paid_date', type: 'timestamp', nullable: true })
  paidDate: Date | null;

  // Payment Transactions
  @Column({ name: 'payment_transactions', type: 'json', nullable: true })
  paymentTransactions: Array<{
    date: string;
    amount: number;
    method: string;
    reference?: string;
    processedBy?: string;
  }> | null;

  // Insurance
  @Column({ name: 'insurance_claim_id', type: 'uuid', nullable: true })
  insuranceClaimId: string | null;

  @Column({ name: 'insurance_covered_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
  insuranceCoveredAmount: number;

  @Column({ name: 'patient_responsibility', type: 'decimal', precision: 10, scale: 2, nullable: true })
  patientResponsibility: number | null;

  // Documents
  @Column({ name: 'receipt_url', type: 'text', nullable: true })
  receiptUrl: string | null;

  @Column({ name: 'pdf_url', type: 'text', nullable: true })
  pdfUrl: string | null;

  // Additional Information
  @Column({ type: 'text', nullable: true })
  terms: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ name: 'internal_notes', type: 'text', nullable: true })
  internalNotes: string | null;

  // Audit
  @Column({ name: 'created_by_id', type: 'uuid', nullable: true })
  createdById: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by_id' })
  createdBy: User;

  @Column({ name: 'updated_by_id', type: 'uuid', nullable: true })
  updatedById: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'updated_by_id' })
  updatedBy: User;
}
