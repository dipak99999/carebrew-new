import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { Payment, PaymentStatus } from './entities/payment.entity';
import { Claim, ClaimStatus } from '../claims/entities/claim.entity';
import { Provider } from '../providers/entities/provider.entity';
import { User } from '../users/entities/user.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { ProcessPaymentDto } from './dto/process-payment.dto';
import { SchedulePaymentDto } from './dto/schedule-payment.dto';
import { FilterPaymentsDto } from './dto/filter-payments.dto';
import { AuditService } from '../audit/audit.service';
import { AuditAction } from '../audit/entities/audit-log.entity';
import { NotificationsService } from '../notifications/notifications.service';
import { EmailService } from '../../common/services/email.service';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    @InjectRepository(Claim)
    private readonly claimRepository: Repository<Claim>,
    @InjectRepository(Provider)
    private readonly providerRepository: Repository<Provider>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly auditService: AuditService,
    @Inject(forwardRef(() => NotificationsService))
    private readonly notificationsService: NotificationsService,
    private readonly emailService: EmailService,
  ) {}

  async create(createPaymentDto: CreatePaymentDto): Promise<Payment> {
    // Verify claim exists and is approved
    const claim = await this.claimRepository.findOne({
      where: { id: createPaymentDto.claimId },
    });

    if (!claim) {
      throw new NotFoundException(
        `Claim with ID ${createPaymentDto.claimId} not found`,
      );
    }

    if (claim.status !== ClaimStatus.APPROVED) {
      throw new BadRequestException('Only approved claims can have payments');
    }

    // Check if payment already exists for this claim
    const existingPayment = await this.paymentRepository.findOne({
      where: { claimId: createPaymentDto.claimId },
    });

    if (existingPayment) {
      throw new BadRequestException(
        'Payment already exists for this claim',
      );
    }

    // Generate payment number
    const paymentNumber = await this.generatePaymentNumber();

    // Create payment
    const payment = this.paymentRepository.create({
      ...createPaymentDto,
      paymentNumber,
      status: createPaymentDto.scheduledDate
        ? PaymentStatus.SCHEDULED
        : PaymentStatus.PENDING,
      scheduledDate: createPaymentDto.scheduledDate
        ? new Date(createPaymentDto.scheduledDate)
        : undefined,
    });

    return await this.paymentRepository.save(payment);
  }

  async findAll(
    filters: FilterPaymentsDto,
  ): Promise<{ data: Payment[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 20, dateFrom, dateTo, ...rest } = filters;

    const skip = (page - 1) * limit;

    const where: any = {};

    // Apply filters
    if (rest.status) {
      where.status = rest.status;
    }

    if (rest.paymentMethod) {
      where.paymentMethod = rest.paymentMethod;
    }

    if (dateFrom && dateTo) {
      where.scheduledDate = Between(new Date(dateFrom), new Date(dateTo));
    } else if (dateFrom) {
      where.scheduledDate = Between(new Date(dateFrom), new Date('2100-01-01'));
    } else if (dateTo) {
      where.scheduledDate = Between(new Date('1900-01-01'), new Date(dateTo));
    }

    const [data, total] = await this.paymentRepository.findAndCount({
      where,
      relations: ['claim', 'processedBy'],
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: ['claim', 'claim.provider', 'processedBy'],
    });

    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }

    return payment;
  }

  async update(id: string, updatePaymentDto: UpdatePaymentDto): Promise<Payment> {
    const payment = await this.findOne(id);

    // Only allow updates for pending or scheduled payments
    if (
      ![PaymentStatus.PENDING, PaymentStatus.SCHEDULED].includes(payment.status)
    ) {
      throw new BadRequestException(
        'Only pending or scheduled payments can be updated',
      );
    }

    Object.assign(payment, updatePaymentDto);

    // Update scheduled date if provided
    if (updatePaymentDto.scheduledDate) {
      payment.scheduledDate = new Date(updatePaymentDto.scheduledDate);
      payment.status = PaymentStatus.SCHEDULED;
    }

    return await this.paymentRepository.save(payment);
  }

  async processPayment(
    id: string,
    processPaymentDto: ProcessPaymentDto,
    userId: string,
  ): Promise<Payment> {
    const payment = await this.findOne(id);
    const oldStatus = payment.status;

    // Verify payment can be processed
    if (
      ![
        PaymentStatus.PENDING,
        PaymentStatus.SCHEDULED,
        PaymentStatus.FAILED,
      ].includes(payment.status)
    ) {
      throw new BadRequestException(
        'Only pending, scheduled, or failed payments can be processed',
      );
    }

    // Update payment status
    payment.status = PaymentStatus.PROCESSING;
    payment.transactionId = processPaymentDto.transactionId;
    payment.confirmationNumber = processPaymentDto.confirmationNumber;
    payment.processedDate = new Date();
    payment.processedById = userId;

    if (processPaymentDto.notes) {
      payment.notes = processPaymentDto.notes;
    }

    // Mark as completed
    payment.status = PaymentStatus.COMPLETED;

    const savedPayment = await this.paymentRepository.save(payment);

    // Create audit log
    await this.auditService.createAuditLog(
      'payment',
      savedPayment.id,
      AuditAction.PROCESSED,
      userId,
      {
        before: { status: oldStatus },
        after: { status: savedPayment.status, transactionId: savedPayment.transactionId },
      },
    );

    // Update claim status to PAID
    const claim = await this.claimRepository.findOne({
      where: { id: payment.claimId },
      relations: ['assignedTo'],
    });

    if (claim) {
      claim.status = ClaimStatus.PAID;
      claim.paidAt = new Date();
      await this.claimRepository.save(claim);

      // Send notification
      if (claim.assignedToId) {
        await this.notificationsService.notifyPaymentProcessed(
          savedPayment.id,
          claim.claimNumber,
          Number(savedPayment.amount),
          claim.assignedToId,
        );
      }

      // Send email
      if (claim.assignedTo) {
        await this.emailService.sendPaymentProcessed(savedPayment, claim.assignedTo);
      }

      // Update provider stats
      await this.updateProviderStats(claim.providerId);
    }

    return savedPayment;
  }

  async schedulePayment(
    id: string,
    schedulePaymentDto: SchedulePaymentDto,
  ): Promise<Payment> {
    const payment = await this.findOne(id);

    // Verify payment can be scheduled
    if (payment.status !== PaymentStatus.PENDING) {
      throw new BadRequestException('Only pending payments can be scheduled');
    }

    payment.status = PaymentStatus.SCHEDULED;
    payment.scheduledDate = new Date(schedulePaymentDto.scheduledDate);

    if (schedulePaymentDto.notes) {
      payment.notes = schedulePaymentDto.notes;
    }

    return await this.paymentRepository.save(payment);
  }

  async reconcilePayment(
    id: string,
    confirmationNumber: string,
  ): Promise<Payment> {
    const payment = await this.findOne(id);

    if (payment.status !== PaymentStatus.PROCESSING) {
      throw new BadRequestException(
        'Only processing payments can be reconciled',
      );
    }

    payment.status = PaymentStatus.COMPLETED;
    payment.confirmationNumber = confirmationNumber;
    payment.processedDate = new Date();

    return await this.paymentRepository.save(payment);
  }

  async getQueue(): Promise<Payment[]> {
    return await this.paymentRepository.find({
      where: { status: PaymentStatus.PENDING },
      relations: ['claim', 'claim.provider'],
      order: { createdAt: 'ASC' },
    });
  }

  async getScheduled(): Promise<Payment[]> {
    return await this.paymentRepository.find({
      where: { status: PaymentStatus.SCHEDULED },
      relations: ['claim', 'claim.provider'],
      order: { scheduledDate: 'ASC' },
    });
  }

  async batchProcess(
    paymentIds: string[],
    userId: string,
  ): Promise<{ processed: number; failed: number; results: any[] }> {
    const results = [];
    let processed = 0;
    let failed = 0;

    for (const paymentId of paymentIds) {
      try {
        const payment = await this.paymentRepository.findOne({
          where: { id: paymentId },
        });

        if (!payment) {
          results.push({
            paymentId,
            success: false,
            error: 'Payment not found',
          });
          failed++;
          continue;
        }

        if (
          ![
            PaymentStatus.PENDING,
            PaymentStatus.SCHEDULED,
          ].includes(payment.status)
        ) {
          results.push({
            paymentId,
            success: false,
            error: 'Payment status does not allow processing',
          });
          failed++;
          continue;
        }

        // Process payment
        payment.status = PaymentStatus.COMPLETED;
        payment.processedDate = new Date();
        payment.processedById = userId;
        payment.transactionId = `BATCH-${Date.now()}-${paymentId.substring(0, 8)}`;
        payment.confirmationNumber = `CONF-${Date.now()}-${paymentId.substring(0, 8)}`;

        await this.paymentRepository.save(payment);

        // Update claim
        const claim = await this.claimRepository.findOne({
          where: { id: payment.claimId },
        });

        if (claim) {
          claim.status = ClaimStatus.PAID;
          claim.paidAt = new Date();
          await this.claimRepository.save(claim);

          // Update provider stats
          await this.updateProviderStats(claim.providerId);
        }

        results.push({
          paymentId,
          success: true,
          paymentNumber: payment.paymentNumber,
        });
        processed++;
      } catch (error) {
        results.push({
          paymentId,
          success: false,
          error: error.message,
        });
        failed++;
      }
    }

    return { processed, failed, results };
  }

  // Helper methods
  async generatePaymentNumber(): Promise<string> {
    const year = new Date().getFullYear();

    // Get the count of payments this year
    const count = await this.paymentRepository.count({
      where: {
        paymentNumber: Between(`PAY-${year}-00000`, `PAY-${year}-99999`),
      },
    });

    const sequence = (count + 1).toString().padStart(5, '0');
    const paymentNumber = `PAY-${year}-${sequence}`;

    // Check if payment number already exists
    const existingPayment = await this.paymentRepository.findOne({
      where: { paymentNumber },
    });

    if (existingPayment) {
      // Recursively generate a new number if collision occurs
      return this.generatePaymentNumber();
    }

    return paymentNumber;
  }

  async updateProviderStats(providerId: string): Promise<void> {
    const provider = await this.providerRepository.findOne({
      where: { id: providerId },
    });

    if (!provider) {
      return;
    }

    // Get all claims for this provider
    const claims = await this.claimRepository.find({
      where: { providerId },
    });

    // Calculate statistics
    const totalClaims = claims.length;
    const approvedClaims = claims.filter(
      (c) => c.status === ClaimStatus.APPROVED || c.status === ClaimStatus.PAID,
    ).length;
    const rejectedClaims = claims.filter(
      (c) => c.status === ClaimStatus.REJECTED,
    ).length;

    const totalClaimValue = claims.reduce(
      (sum, c) => sum + Number(c.claimedAmount),
      0,
    );

    const approvalRate =
      totalClaims > 0 ? (approvedClaims / totalClaims) * 100 : 0;

    // Update provider
    provider.totalClaims = totalClaims;
    provider.approvedClaims = approvedClaims;
    provider.rejectedClaims = rejectedClaims;
    provider.totalClaimValue = totalClaimValue;
    provider.approvalRate = approvalRate;

    await this.providerRepository.save(provider);
  }
}
