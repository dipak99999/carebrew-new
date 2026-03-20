import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from './entities/invoice.entity';
import { RecordPaymentDto } from './dto/record-payment.dto';

export interface PaymentTransaction {
  date: string;
  amount: number;
  method: string;
  reference?: string;
  processedBy?: string;
}

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
  ) {}

  /**
   * Get payment history for an invoice
   */
  async getPaymentHistory(invoiceId: string): Promise<PaymentTransaction[]> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id: invoiceId },
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${invoiceId} not found`);
    }

    return invoice.paymentTransactions || [];
  }

  /**
   * Get all payments for a patient
   */
  async getPatientPayments(patientId: string): Promise<{
    totalPaid: number;
    totalOutstanding: number;
    payments: Array<{
      invoiceId: string;
      invoiceNumber: string;
      date: string;
      amount: number;
      method: string;
      reference?: string;
    }>;
  }> {
    const invoices = await this.invoiceRepository.find({
      where: { patientId },
      order: { createdAt: 'DESC' },
    });

    const totalPaid = invoices.reduce(
      (sum, inv) => sum + Number(inv.paidAmount),
      0,
    );
    const totalOutstanding = invoices.reduce(
      (sum, inv) => sum + Number(inv.balanceDue),
      0,
    );

    const payments = invoices
      .flatMap((invoice) =>
        (invoice.paymentTransactions || []).map((payment) => ({
          invoiceId: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          date: payment.date,
          amount: payment.amount,
          method: payment.method,
          reference: payment.reference,
        })),
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return {
      totalPaid: Math.round(totalPaid * 100) / 100,
      totalOutstanding: Math.round(totalOutstanding * 100) / 100,
      payments,
    };
  }

  /**
   * Get payment summary statistics
   */
  async getPaymentSummary(filters?: {
    startDate?: string;
    endDate?: string;
  }): Promise<{
    totalPayments: number;
    totalAmount: number;
    byMethod: Record<string, { count: number; amount: number }>;
    byDate: Array<{ date: string; amount: number; count: number }>;
  }> {
    const queryBuilder = this.invoiceRepository.createQueryBuilder('invoice');

    if (filters?.startDate && filters?.endDate) {
      queryBuilder.where('invoice.issueDate BETWEEN :startDate AND :endDate', {
        startDate: filters.startDate,
        endDate: filters.endDate,
      });
    }

    const invoices = await queryBuilder.getMany();

    const allPayments = invoices.flatMap(
      (invoice) => invoice.paymentTransactions || [],
    );

    const totalPayments = allPayments.length;
    const totalAmount = allPayments.reduce(
      (sum, payment) => sum + Number(payment.amount),
      0,
    );

    // Group by payment method
    const byMethod = allPayments.reduce(
      (acc, payment) => {
        if (!acc[payment.method]) {
          acc[payment.method] = { count: 0, amount: 0 };
        }
        acc[payment.method].count += 1;
        acc[payment.method].amount += Number(payment.amount);
        return acc;
      },
      {} as Record<string, { count: number; amount: number }>,
    );

    // Round amounts
    Object.keys(byMethod).forEach((method) => {
      byMethod[method].amount = Math.round(byMethod[method].amount * 100) / 100;
    });

    // Group by date
    const paymentsByDate = allPayments.reduce(
      (acc, payment) => {
        const date = payment.date.split('T')[0]; // Get date part only
        if (!acc[date]) {
          acc[date] = { count: 0, amount: 0 };
        }
        acc[date].count += 1;
        acc[date].amount += Number(payment.amount);
        return acc;
      },
      {} as Record<string, { count: number; amount: number }>,
    );

    const byDate = Object.entries(paymentsByDate)
      .map(([date, data]) => ({
        date,
        count: data.count,
        amount: Math.round(data.amount * 100) / 100,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      totalPayments,
      totalAmount: Math.round(totalAmount * 100) / 100,
      byMethod,
      byDate,
    };
  }

  /**
   * Get recent payments
   */
  async getRecentPayments(limit: number = 10): Promise<
    Array<{
      invoiceId: string;
      invoiceNumber: string;
      patientName: string;
      date: string;
      amount: number;
      method: string;
      reference?: string;
    }>
  > {
    const invoices = await this.invoiceRepository.find({
      where: {},
      relations: ['patient'],
      order: { updatedAt: 'DESC' },
      take: 50, // Get more invoices to find recent payments
    });

    const recentPayments = invoices
      .flatMap((invoice) =>
        (invoice.paymentTransactions || []).map((payment) => ({
          invoiceId: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          patientName: `${invoice.patient?.firstName || ''} ${invoice.patient?.lastName || ''}`.trim(),
          date: payment.date,
          amount: payment.amount,
          method: payment.method,
          reference: payment.reference,
        })),
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);

    return recentPayments;
  }
}
