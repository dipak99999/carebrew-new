import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual } from 'typeorm';
import { Invoice, InvoiceStatus } from './entities/invoice.entity';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { RecordPaymentDto } from './dto/record-payment.dto';
import { generateFormattedNumber } from '../../common/utils/number-generator.util';

@Injectable()
export class InvoicesService {
  constructor(
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
  ) {}

  /**
   * Create a new invoice with auto-generated invoice number
   */
  async create(
    createInvoiceDto: CreateInvoiceDto,
    userId?: string,
  ): Promise<Invoice> {
    // Generate invoice number
    const invoiceNumber = await generateFormattedNumber(
      'INV',
      this.invoiceRepository,
      'invoiceNumber',
    );

    // Calculate totals
    const totals = this.calculateTotals(
      createInvoiceDto.subtotal,
      createInvoiceDto.taxRate || 0,
      createInvoiceDto.discountAmount || 0,
    );

    // Set default issue date and due date
    const issueDate = new Date();
    const dueDate = createInvoiceDto.dueDate
      ? new Date(createInvoiceDto.dueDate)
      : new Date(issueDate.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

    const invoice = this.invoiceRepository.create({
      ...createInvoiceDto,
      invoiceNumber,
      issueDate,
      dueDate,
      taxAmount: totals.taxAmount,
      totalAmount: totals.totalAmount,
      balanceDue: totals.balanceDue,
      paidAmount: 0,
      status: InvoiceStatus.DRAFT,
      createdById: userId,
      updatedById: userId,
    });

    return await this.invoiceRepository.save(invoice);
  }

  /**
   * Find all invoices with optional filters
   */
  async findAll(filters?: {
    status?: InvoiceStatus;
    patientId?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: Invoice[]; total: number; page: number; limit: number }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const queryBuilder = this.invoiceRepository
      .createQueryBuilder('invoice')
      .leftJoinAndSelect('invoice.patient', 'patient')
      .leftJoinAndSelect('invoice.treatment', 'treatment')
      .leftJoinAndSelect('invoice.createdBy', 'createdBy')
      .orderBy('invoice.createdAt', 'DESC');

    if (filters?.status) {
      queryBuilder.andWhere('invoice.status = :status', {
        status: filters.status,
      });
    }

    if (filters?.patientId) {
      queryBuilder.andWhere('invoice.patientId = :patientId', {
        patientId: filters.patientId,
      });
    }

    if (filters?.startDate && filters?.endDate) {
      queryBuilder.andWhere('invoice.issueDate BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    const [data, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit };
  }

  /**
   * Find one invoice by ID
   */
  async findOne(id: string): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id },
      relations: ['patient', 'treatment', 'createdBy', 'updatedBy'],
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    return invoice;
  }

  /**
   * Update an invoice (only draft invoices can be fully updated)
   */
  async update(
    id: string,
    updateInvoiceDto: UpdateInvoiceDto,
    userId?: string,
  ): Promise<Invoice> {
    const invoice = await this.findOne(id);

    if (invoice.status !== InvoiceStatus.DRAFT) {
      throw new BadRequestException('Only draft invoices can be updated');
    }

    // Recalculate totals if financial data changed
    let totals;
    if (
      updateInvoiceDto.subtotal !== undefined ||
      updateInvoiceDto.taxRate !== undefined ||
      updateInvoiceDto.discountAmount !== undefined
    ) {
      totals = this.calculateTotals(
        updateInvoiceDto.subtotal ?? invoice.subtotal,
        updateInvoiceDto.taxRate ?? invoice.taxRate,
        updateInvoiceDto.discountAmount ?? invoice.discountAmount,
      );
    }

    Object.assign(invoice, {
      ...updateInvoiceDto,
      ...(totals && {
        taxAmount: totals.taxAmount,
        totalAmount: totals.totalAmount,
        balanceDue: totals.balanceDue,
      }),
      updatedById: userId,
    });

    return await this.invoiceRepository.save(invoice);
  }

  /**
   * Calculate invoice totals
   */
  calculateTotals(
    subtotal: number,
    taxRate: number,
    discountAmount: number,
  ): {
    taxAmount: number;
    totalAmount: number;
    balanceDue: number;
  } {
    const taxAmount = (subtotal * taxRate) / 100;
    const totalAmount = subtotal + taxAmount - discountAmount;
    const balanceDue = totalAmount;

    return {
      taxAmount: Math.round(taxAmount * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
      balanceDue: Math.round(balanceDue * 100) / 100,
    };
  }

  /**
   * Send invoice to patient
   */
  async sendToPatient(id: string, userId?: string): Promise<Invoice> {
    const invoice = await this.findOne(id);

    if (invoice.status === InvoiceStatus.CANCELLED) {
      throw new BadRequestException('Cannot send a cancelled invoice');
    }

    invoice.status = InvoiceStatus.SENT;
    invoice.sentDate = new Date();
    invoice.updatedById = userId ?? null;

    return await this.invoiceRepository.save(invoice);
  }

  /**
   * Record a payment for an invoice
   */
  async recordPayment(
    id: string,
    recordPaymentDto: RecordPaymentDto,
    userId?: string,
  ): Promise<Invoice> {
    const invoice = await this.findOne(id);

    if (invoice.status === InvoiceStatus.CANCELLED) {
      throw new BadRequestException('Cannot record payment for cancelled invoice');
    }

    if (invoice.status === InvoiceStatus.PAID) {
      throw new BadRequestException('Invoice is already fully paid');
    }

    // Validate payment amount
    if (recordPaymentDto.amount > invoice.balanceDue) {
      throw new BadRequestException(
        `Payment amount ($${recordPaymentDto.amount}) exceeds balance due ($${invoice.balanceDue})`,
      );
    }

    // Update paid amount
    const newPaidAmount = Number(invoice.paidAmount) + Number(recordPaymentDto.amount);
    const newBalanceDue = Number(invoice.totalAmount) - newPaidAmount;

    // Add payment transaction
    const paymentTransactions = invoice.paymentTransactions || [];
    paymentTransactions.push({
      date: new Date().toISOString(),
      amount: recordPaymentDto.amount,
      method: recordPaymentDto.paymentMethod,
      reference: recordPaymentDto.paymentReference,
      processedBy: userId,
    });

    // Update status based on payment
    let status: InvoiceStatus = invoice.status;
    if (newBalanceDue === 0) {
      status = InvoiceStatus.PAID;
      invoice.paidDate = new Date();
    } else if (newPaidAmount > 0) {
      status = InvoiceStatus.PARTIALLY_PAID;
    }

    // Update invoice
    invoice.paidAmount = newPaidAmount;
    invoice.balanceDue = Math.round(newBalanceDue * 100) / 100;
    invoice.status = status;
    invoice.paymentMethod = recordPaymentDto.paymentMethod;
    invoice.paymentReference = recordPaymentDto.paymentReference ?? null;
    invoice.paymentNotes = recordPaymentDto.paymentNotes ?? null;
    invoice.paymentTransactions = paymentTransactions;
    invoice.updatedById = userId ?? null;

    return await this.invoiceRepository.save(invoice);
  }

  /**
   * Mark overdue invoices
   */
  async markOverdue(): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const result = await this.invoiceRepository
      .createQueryBuilder()
      .update(Invoice)
      .set({ status: InvoiceStatus.OVERDUE })
      .where('dueDate < :today', { today })
      .andWhere('status IN (:...statuses)', {
        statuses: [InvoiceStatus.SENT, InvoiceStatus.VIEWED, InvoiceStatus.PARTIALLY_PAID],
      })
      .andWhere('balanceDue > 0')
      .execute();

    return result.affected || 0;
  }

  /**
   * Generate invoice PDF (basic implementation)
   */
  async generatePDF(id: string): Promise<{ url: string; data: any }> {
    const invoice = await this.findOne(id);

    // This is a basic implementation that returns invoice data
    // In production, you would use a library like PDFKit or Puppeteer to generate actual PDF
    const pdfData = {
      invoiceNumber: invoice.invoiceNumber,
      issueDate: invoice.issueDate,
      dueDate: invoice.dueDate,
      patient: {
        name: `${invoice.patient?.firstName} ${invoice.patient?.lastName}`,
        email: invoice.patient?.email,
      },
      lineItems: invoice.lineItems,
      subtotal: invoice.subtotal,
      taxRate: invoice.taxRate,
      taxAmount: invoice.taxAmount,
      discountAmount: invoice.discountAmount,
      totalAmount: invoice.totalAmount,
      paidAmount: invoice.paidAmount,
      balanceDue: invoice.balanceDue,
      status: invoice.status,
    };

    return {
      url: `/invoices/${id}/pdf`,
      data: pdfData,
    };
  }

  /**
   * Get revenue summary
   */
  async getRevenueSummary(filters?: {
    startDate?: string;
    endDate?: string;
  }): Promise<{
    totalRevenue: number;
    paidRevenue: number;
    pendingRevenue: number;
    overdueRevenue: number;
  }> {
    const queryBuilder = this.invoiceRepository.createQueryBuilder('invoice');

    if (filters?.startDate && filters?.endDate) {
      queryBuilder.where('invoice.issueDate BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    const invoices = await queryBuilder.getMany();

    const totalRevenue = invoices.reduce(
      (sum, inv) => sum + Number(inv.totalAmount),
      0,
    );
    const paidRevenue = invoices
      .filter((inv) => inv.status === InvoiceStatus.PAID)
      .reduce((sum, inv) => sum + Number(inv.paidAmount), 0);
    const pendingRevenue = invoices
      .filter((inv) =>
        [InvoiceStatus.SENT, InvoiceStatus.VIEWED, InvoiceStatus.PARTIALLY_PAID].includes(
          inv.status,
        ),
      )
      .reduce((sum, inv) => sum + Number(inv.balanceDue), 0);
    const overdueRevenue = invoices
      .filter((inv) => inv.status === InvoiceStatus.OVERDUE)
      .reduce((sum, inv) => sum + Number(inv.balanceDue), 0);

    return {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      paidRevenue: Math.round(paidRevenue * 100) / 100,
      pendingRevenue: Math.round(pendingRevenue * 100) / 100,
      overdueRevenue: Math.round(overdueRevenue * 100) / 100,
    };
  }

  /**
   * Get outstanding invoices
   */
  async getOutstandingInvoices(): Promise<Invoice[]> {
    return await this.invoiceRepository.find({
      where: {
        status: InvoiceStatus.OVERDUE,
      },
      relations: ['patient'],
      order: { dueDate: 'ASC' },
    });
  }
}
