import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Invoice, InvoiceStatus } from './entities/invoice.entity';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { QueryInvoicesDto } from './dto/query-invoices.dto';

@Injectable()
export class InvoicesService {
  constructor(
    @InjectRepository(Invoice)
    private invoicesRepository: Repository<Invoice>,
  ) {}

  async generateInvoiceNumber(agencyId: string): Promise<string> {
    const year = new Date().getFullYear();

    // Find the last invoice for this agency in this year
    const lastInvoice = await this.invoicesRepository
      .createQueryBuilder('invoice')
      .where('invoice.agencyId = :agencyId', { agencyId })
      .andWhere('invoice.invoiceNumber LIKE :yearPattern', {
        yearPattern: `AGY-${year}-%`,
      })
      .orderBy('invoice.invoiceNumber', 'DESC')
      .getOne();

    let nextNumber = 1;
    if (lastInvoice) {
      // Extract the number from the last invoice
      const lastNumber = parseInt(lastInvoice.invoiceNumber.split('-')[2]);
      nextNumber = lastNumber + 1;
    }

    // Format: AGY-2024-00001
    return `AGY-${year}-${nextNumber.toString().padStart(5, '0')}`;
  }

  async create(
    createInvoiceDto: CreateInvoiceDto,
    agencyId: string,
  ): Promise<Invoice> {
    const invoiceNumber = await this.generateInvoiceNumber(agencyId);

    const invoice = this.invoicesRepository.create({
      ...createInvoiceDto,
      agencyId,
      invoiceNumber,
      balanceAmount: createInvoiceDto.totalAmount,
    });

    return await this.invoicesRepository.save(invoice);
  }

  async findAll(
    queryDto: QueryInvoicesDto,
    agencyId: string,
  ): Promise<{ data: Invoice[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 20, patientId, status } = queryDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.invoicesRepository
      .createQueryBuilder('invoice')
      .leftJoinAndSelect('invoice.patient', 'patient')
      .leftJoinAndSelect('invoice.scheduledTreatment', 'scheduledTreatment')
      .where('invoice.agencyId = :agencyId', { agencyId });

    if (patientId) {
      queryBuilder.andWhere('invoice.patientId = :patientId', { patientId });
    }

    if (status) {
      queryBuilder.andWhere('invoice.status = :status', { status });
    }

    const [data, total] = await queryBuilder
      .orderBy('invoice.createdAt', 'DESC')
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

  async findOne(id: string, agencyId: string): Promise<Invoice> {
    const invoice = await this.invoicesRepository.findOne({
      where: { id, agencyId },
      relations: ['patient', 'scheduledTreatment'],
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    return invoice;
  }

  async update(
    id: string,
    updateInvoiceDto: UpdateInvoiceDto,
    agencyId: string,
  ): Promise<Invoice> {
    const invoice = await this.findOne(id, agencyId);

    Object.assign(invoice, updateInvoiceDto);

    // Recalculate balance if total amount changed
    if (updateInvoiceDto.totalAmount !== undefined) {
      invoice.balanceAmount = updateInvoiceDto.totalAmount - invoice.paidAmount;
    }

    return await this.invoicesRepository.save(invoice);
  }

  async remove(id: string, agencyId: string): Promise<void> {
    const invoice = await this.findOne(id, agencyId);
    await this.invoicesRepository.remove(invoice);
  }

  async send(id: string, agencyId: string): Promise<Invoice> {
    const invoice = await this.findOne(id, agencyId);

    invoice.status = InvoiceStatus.SENT;
    invoice.sentAt = new Date();

    return await this.invoicesRepository.save(invoice);
  }

  async markPaid(id: string, agencyId: string): Promise<Invoice> {
    const invoice = await this.findOne(id, agencyId);

    invoice.status = InvoiceStatus.PAID;
    invoice.paidAmount = invoice.totalAmount;
    invoice.balanceAmount = 0;
    invoice.paidAt = new Date();

    return await this.invoicesRepository.save(invoice);
  }

  async getOverdue(agencyId: string): Promise<Invoice[]> {
    const today = new Date();

    return await this.invoicesRepository.find({
      where: {
        agencyId,
        dueDate: LessThan(today),
        status: InvoiceStatus.SENT,
      },
      relations: ['patient'],
      order: { dueDate: 'ASC' },
    });
  }

  async getStats(agencyId: string): Promise<any> {
    const [total, draft, sent, viewed, partiallyPaid, paid, overdue] = await Promise.all([
      this.invoicesRepository.count({ where: { agencyId } }),
      this.invoicesRepository.count({
        where: { agencyId, status: InvoiceStatus.DRAFT },
      }),
      this.invoicesRepository.count({
        where: { agencyId, status: InvoiceStatus.SENT },
      }),
      this.invoicesRepository.count({
        where: { agencyId, status: InvoiceStatus.VIEWED },
      }),
      this.invoicesRepository.count({
        where: { agencyId, status: InvoiceStatus.PARTIALLY_PAID },
      }),
      this.invoicesRepository.count({
        where: { agencyId, status: InvoiceStatus.PAID },
      }),
      this.invoicesRepository.count({
        where: { agencyId, status: InvoiceStatus.OVERDUE },
      }),
    ]);

    // Calculate total amounts
    const result = await this.invoicesRepository
      .createQueryBuilder('invoice')
      .select('SUM(invoice.totalAmount)', 'totalBilled')
      .addSelect('SUM(invoice.paidAmount)', 'totalPaid')
      .addSelect('SUM(invoice.balanceAmount)', 'totalOutstanding')
      .where('invoice.agencyId = :agencyId', { agencyId })
      .getRawOne();

    return {
      total,
      byStatus: {
        draft,
        sent,
        viewed,
        partiallyPaid,
        paid,
        overdue,
      },
      amounts: {
        totalBilled: parseFloat(result.totalBilled) || 0,
        totalPaid: parseFloat(result.totalPaid) || 0,
        totalOutstanding: parseFloat(result.totalOutstanding) || 0,
      },
    };
  }
}
