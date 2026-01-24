import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { ProcessPaymentDto } from './dto/process-payment.dto';
import { SchedulePaymentDto } from './dto/schedule-payment.dto';
import { FilterPaymentsDto } from './dto/filter-payments.dto';
import { Payment } from './entities/payment.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Payments')
@ApiBearerAuth()
@Controller('payments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @Roles('admin', 'payment_processor')
  @ApiOperation({ summary: 'Create a new payment' })
  @ApiResponse({ status: 201, description: 'Payment created successfully', type: Payment })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Claim not found' })
  create(@Body() createPaymentDto: CreatePaymentDto) {
    return this.paymentsService.create(createPaymentDto);
  }

  @Get()
  @Roles('admin', 'payment_processor', 'claims_reviewer')
  @ApiOperation({ summary: 'Get all payments with filters' })
  @ApiResponse({ status: 200, description: 'Returns paginated payments' })
  findAll(@Query() filters: FilterPaymentsDto) {
    return this.paymentsService.findAll(filters);
  }

  @Get('queue')
  @Roles('admin', 'payment_processor')
  @ApiOperation({ summary: 'Get pending payments queue' })
  @ApiResponse({ status: 200, description: 'Returns pending payments', type: [Payment] })
  getQueue() {
    return this.paymentsService.getQueue();
  }

  @Get('scheduled')
  @Roles('admin', 'payment_processor')
  @ApiOperation({ summary: 'Get scheduled payments' })
  @ApiResponse({ status: 200, description: 'Returns scheduled payments', type: [Payment] })
  getScheduled() {
    return this.paymentsService.getScheduled();
  }

  @Get(':id')
  @Roles('admin', 'payment_processor', 'claims_reviewer')
  @ApiOperation({ summary: 'Get payment details by ID' })
  @ApiResponse({ status: 200, description: 'Returns payment details', type: Payment })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  findOne(@Param('id') id: string) {
    return this.paymentsService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'payment_processor')
  @ApiOperation({ summary: 'Update payment details' })
  @ApiResponse({ status: 200, description: 'Payment updated successfully', type: Payment })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  update(@Param('id') id: string, @Body() updatePaymentDto: UpdatePaymentDto) {
    return this.paymentsService.update(id, updatePaymentDto);
  }

  @Post(':id/process')
  @Roles('admin', 'payment_processor')
  @ApiOperation({ summary: 'Process a payment' })
  @ApiResponse({ status: 200, description: 'Payment processed successfully', type: Payment })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  processPayment(
    @Param('id') id: string,
    @Body() processPaymentDto: ProcessPaymentDto,
    @Request() req: any,
  ) {
    return this.paymentsService.processPayment(id, processPaymentDto, req.user.id);
  }

  @Post(':id/schedule')
  @Roles('admin', 'payment_processor')
  @ApiOperation({ summary: 'Schedule a payment for future processing' })
  @ApiResponse({ status: 200, description: 'Payment scheduled successfully', type: Payment })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  schedulePayment(
    @Param('id') id: string,
    @Body() schedulePaymentDto: SchedulePaymentDto,
  ) {
    return this.paymentsService.schedulePayment(id, schedulePaymentDto);
  }

  @Post(':id/reconcile')
  @Roles('admin', 'payment_processor')
  @ApiOperation({ summary: 'Reconcile a payment with confirmation' })
  @ApiResponse({ status: 200, description: 'Payment reconciled successfully', type: Payment })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  reconcilePayment(
    @Param('id') id: string,
    @Body() body: { confirmationNumber: string },
  ) {
    return this.paymentsService.reconcilePayment(id, body.confirmationNumber);
  }

  @Post('batch-process')
  @Roles('admin', 'payment_processor')
  @ApiOperation({ summary: 'Process multiple payments in batch' })
  @ApiResponse({ status: 200, description: 'Batch processing completed' })
  batchProcess(@Body() body: { paymentIds: string[] }, @Request() req: any) {
    return this.paymentsService.batchProcess(body.paymentIds, req.user.id);
  }
}
