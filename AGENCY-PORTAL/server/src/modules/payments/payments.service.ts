import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment, PaymentStatus } from './entities/payment.entity';
import { Invoice, InvoiceStatus } from '../invoices/entities/invoice.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { QueryPaymentsDto } from './dto/query-payments.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentsRepository: Repository<Payment>,
    @InjectRepository(Invoice)
    private invoicesRepository: Repository<Invoice>,
  ) {}

  async create(
    createPaymentDto: CreatePaymentDto,
    agencyId: string,
    recordedBy: string,
  ): Promise<Payment> {
    const payment = this.paymentsRepository.create({
      ...createPaymentDto,
      agencyId,
      recordedBy,
    });

    const savedPayment = await this.paymentsRepository.save(payment);

    // Update invoice if payment is completed
    if (
      savedPayment.status === PaymentStatus.COMPLETED ||
      createPaymentDto.status === PaymentStatus.COMPLETED
    ) {
      await this.updateInvoiceAfterPayment(savedPayment.invoiceId, agencyId);
    }

    return savedPayment;
  }

  private async updateInvoiceAfterPayment(
    invoiceId: string,
    agencyId: string,
  ): Promise<void> {
    const invoice = await this.invoicesRepository.findOne({
      where: { id: invoiceId, agencyId },
    });

    if (!invoice) {
      return;
    }

    // Calculate total paid amount from all completed payments
    const payments = await this.paymentsRepository.find({
      where: { invoiceId, status: PaymentStatus.COMPLETED },
    });

    const totalPaid = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);

    invoice.paidAmount = totalPaid;
    invoice.balanceAmount = Number(invoice.totalAmount) - totalPaid;

    // Update invoice status
    if (invoice.balanceAmount <= 0) {
      invoice.status = InvoiceStatus.PAID;
      invoice.paidAt = new Date();
    } else if (invoice.paidAmount > 0) {
      invoice.status = InvoiceStatus.PARTIALLY_PAID;
    }

    await this.invoicesRepository.save(invoice);
  }

  async findAll(
    queryDto: QueryPaymentsDto,
    agencyId: string,
  ): Promise<{ data: Payment[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 20, invoiceId, patientId, status, paymentMethod } = queryDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.paymentsRepository
      .createQueryBuilder('payment')
      .leftJoinAndSelect('payment.invoice', 'invoice')
      .leftJoinAndSelect('payment.patient', 'patient')
      .leftJoinAndSelect('payment.recordedByUser', 'recordedByUser')
      .where('payment.agencyId = :agencyId', { agencyId });

    if (invoiceId) {
      queryBuilder.andWhere('payment.invoiceId = :invoiceId', { invoiceId });
    }

    if (patientId) {
      queryBuilder.andWhere('payment.patientId = :patientId', { patientId });
    }

    if (status) {
      queryBuilder.andWhere('payment.status = :status', { status });
    }

    if (paymentMethod) {
      queryBuilder.andWhere('payment.paymentMethod = :paymentMethod', { paymentMethod });
    }

    const [data, total] = await queryBuilder
      .orderBy('payment.paymentDate', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string, agencyId: string): Promise<Payment> {
    const payment = await this.paymentsRepository.findOne({
      where: { id, agencyId },
      relations: ['invoice', 'patient', 'recordedByUser'],
    });

    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }

    return payment;
  }

  async update(
    id: string,
    updatePaymentDto: UpdatePaymentDto,
    agencyId: string,
  ): Promise<Payment> {
    const payment = await this.findOne(id, agencyId);

    Object.assign(payment, updatePaymentDto);

    const updatedPayment = await this.paymentsRepository.save(payment);

    // Update invoice if status changed
    if (updatePaymentDto.status) {
      await this.updateInvoiceAfterPayment(payment.invoiceId, agencyId);
    }

    return updatedPayment;
  }

  async findByInvoice(invoiceId: string, agencyId: string): Promise<Payment[]> {
    return await this.paymentsRepository.find({
      where: { invoiceId, agencyId },
      relations: ['recordedByUser'],
      order: { paymentDate: 'DESC' },
    });
  }

  async findByPatient(patientId: string, agencyId: string): Promise<Payment[]> {
    return await this.paymentsRepository.find({
      where: { patientId, agencyId },
      relations: ['invoice', 'recordedByUser'],
      order: { paymentDate: 'DESC' },
    });
  }
}
