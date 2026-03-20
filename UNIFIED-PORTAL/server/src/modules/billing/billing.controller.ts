import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { InvoicesService } from './invoices.service';
import { ClaimsService } from './claims.service';
import { PaymentsService } from './payments.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { RecordPaymentDto } from './dto/record-payment.dto';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { ProcessClaimDto } from './dto/process-claim.dto';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { InvoiceStatus } from './entities/invoice.entity';
import { ClaimStatus } from './entities/insurance-claim.entity';

@ApiTags('Billing')
@ApiBearerAuth()
@Controller('billing')
export class BillingController {
  constructor(
    private readonly invoicesService: InvoicesService,
    private readonly claimsService: ClaimsService,
    private readonly paymentsService: PaymentsService,
  ) {}

  // ==================== INVOICE ENDPOINTS ====================

  @Post('invoices')
  @RequirePermissions('billing.create')
  @ApiOperation({ summary: 'Create a new invoice' })
  @ApiResponse({ status: 201, description: 'Invoice created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async createInvoice(
    @Body() createInvoiceDto: CreateInvoiceDto,
    @Request() req: any,
  ) {
    return await this.invoicesService.create(
      createInvoiceDto,
      req.user?.userId,
    );
  }

  @Get('invoices')
  @RequirePermissions('billing.read')
  @ApiOperation({ summary: 'Get all invoices with filters' })
  @ApiQuery({ name: 'status', required: false, enum: InvoiceStatus })
  @ApiQuery({ name: 'patientId', required: false, type: String })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'List of invoices' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async findAllInvoices(
    @Query('status') status?: InvoiceStatus,
    @Query('patientId') patientId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return await this.invoicesService.findAll({
      status,
      patientId,
      startDate,
      endDate,
      page,
      limit,
    });
  }

  @Get('invoices/:id')
  @RequirePermissions('billing.read')
  @ApiOperation({ summary: 'Get invoice by ID' })
  @ApiResponse({ status: 200, description: 'Invoice details' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async findOneInvoice(@Param('id') id: string) {
    return await this.invoicesService.findOne(id);
  }

  @Put('invoices/:id')
  @RequirePermissions('billing.update')
  @ApiOperation({ summary: 'Update invoice (draft only)' })
  @ApiResponse({ status: 200, description: 'Invoice updated successfully' })
  @ApiResponse({ status: 400, description: 'Cannot update non-draft invoice' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async updateInvoice(
    @Param('id') id: string,
    @Body() updateInvoiceDto: UpdateInvoiceDto,
    @Request() req: any,
  ) {
    return await this.invoicesService.update(
      id,
      updateInvoiceDto,
      req.user?.userId,
    );
  }

  @Post('invoices/:id/send')
  @RequirePermissions('billing.send')
  @ApiOperation({ summary: 'Send invoice to patient' })
  @ApiResponse({ status: 200, description: 'Invoice sent successfully' })
  @ApiResponse({ status: 400, description: 'Cannot send cancelled invoice' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async sendInvoice(@Param('id') id: string, @Request() req: any) {
    return await this.invoicesService.sendToPatient(id, req.user?.userId);
  }

  @Post('invoices/:id/payment')
  @RequirePermissions('billing.payments')
  @ApiOperation({ summary: 'Record payment for invoice' })
  @ApiResponse({ status: 200, description: 'Payment recorded successfully' })
  @ApiResponse({
    status: 400,
    description: 'Invalid payment amount or invoice already paid',
  })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async recordPayment(
    @Param('id') id: string,
    @Body() recordPaymentDto: RecordPaymentDto,
    @Request() req: any,
  ) {
    return await this.invoicesService.recordPayment(
      id,
      recordPaymentDto,
      req.user?.userId,
    );
  }

  @Get('invoices/:id/pdf')
  @RequirePermissions('billing.read')
  @ApiOperation({ summary: 'Generate invoice PDF' })
  @ApiResponse({ status: 200, description: 'Invoice PDF data' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async generateInvoicePDF(@Param('id') id: string) {
    return await this.invoicesService.generatePDF(id);
  }

  // ==================== CLAIMS ENDPOINTS ====================

  @Post('claims')
  @RequirePermissions('billing.create')
  @ApiOperation({ summary: 'Create a new insurance claim' })
  @ApiResponse({ status: 201, description: 'Claim created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async createClaim(
    @Body() createClaimDto: CreateClaimDto,
    @Request() req: any,
  ) {
    return await this.claimsService.create(createClaimDto, req.user?.userId);
  }

  @Get('claims')
  @RequirePermissions('billing.read')
  @ApiOperation({ summary: 'Get all claims with filters' })
  @ApiQuery({ name: 'status', required: false, enum: ClaimStatus })
  @ApiQuery({ name: 'patientId', required: false, type: String })
  @ApiQuery({ name: 'invoiceId', required: false, type: String })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'List of claims' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async findAllClaims(
    @Query('status') status?: ClaimStatus,
    @Query('patientId') patientId?: string,
    @Query('invoiceId') invoiceId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return await this.claimsService.findAll({
      status,
      patientId,
      invoiceId,
      startDate,
      endDate,
      page,
      limit,
    });
  }

  @Get('claims/:id')
  @RequirePermissions('billing.read')
  @ApiOperation({ summary: 'Get claim by ID' })
  @ApiResponse({ status: 200, description: 'Claim details' })
  @ApiResponse({ status: 404, description: 'Claim not found' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async findOneClaim(@Param('id') id: string) {
    return await this.claimsService.findOne(id);
  }

  @Put('claims/:id')
  @RequirePermissions('billing.update')
  @ApiOperation({ summary: 'Update claim (draft only)' })
  @ApiResponse({ status: 200, description: 'Claim updated successfully' })
  @ApiResponse({ status: 400, description: 'Cannot update non-draft claim' })
  @ApiResponse({ status: 404, description: 'Claim not found' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async updateClaim(
    @Param('id') id: string,
    @Body() updateClaimDto: UpdateClaimDto,
    @Request() req: any,
  ) {
    return await this.claimsService.update(id, updateClaimDto, req.user?.userId);
  }

  @Post('claims/:id/submit')
  @RequirePermissions('billing.claims.submit')
  @ApiOperation({ summary: 'Submit claim to insurance' })
  @ApiResponse({ status: 200, description: 'Claim submitted successfully' })
  @ApiResponse({ status: 400, description: 'Cannot submit non-draft claim' })
  @ApiResponse({ status: 404, description: 'Claim not found' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async submitClaim(
    @Param('id') id: string,
    @Body('submissionMethod') submissionMethod: string,
    @Request() req: any,
  ) {
    return await this.claimsService.submit(
      id,
      submissionMethod,
      req.user?.userId,
    );
  }

  @Post('claims/:id/process')
  @RequirePermissions('billing.claims.process')
  @ApiOperation({ summary: 'Process claim (approve/reject)' })
  @ApiResponse({ status: 200, description: 'Claim processed successfully' })
  @ApiResponse({
    status: 400,
    description: 'Cannot process claim in current status',
  })
  @ApiResponse({ status: 404, description: 'Claim not found' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async processClaim(
    @Param('id') id: string,
    @Body() processClaimDto: ProcessClaimDto,
    @Request() req: any,
  ) {
    return await this.claimsService.process(
      id,
      processClaimDto,
      req.user?.userId,
    );
  }

  @Post('claims/:id/settlement')
  @RequirePermissions('billing.claims.process')
  @ApiOperation({ summary: 'Record settlement for claim' })
  @ApiResponse({ status: 200, description: 'Settlement recorded successfully' })
  @ApiResponse({
    status: 400,
    description: 'Only approved claims can have settlement',
  })
  @ApiResponse({ status: 404, description: 'Claim not found' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async recordSettlement(
    @Param('id') id: string,
    @Body('settlementAmount') settlementAmount: number,
    @Body('settlementDate') settlementDate?: string,
  ) {
    return await this.claimsService.recordSettlement(
      id,
      settlementAmount,
      settlementDate ? new Date(settlementDate) : undefined,
    );
  }

  // ==================== REPORTS ENDPOINTS ====================

  @Get('reports/revenue')
  @RequirePermissions('billing.reports')
  @ApiOperation({ summary: 'Get revenue summary report' })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Revenue summary' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async getRevenueSummary(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return await this.invoicesService.getRevenueSummary({
      startDate,
      endDate,
    });
  }

  @Get('reports/outstanding')
  @RequirePermissions('billing.reports')
  @ApiOperation({ summary: 'Get outstanding invoices' })
  @ApiResponse({ status: 200, description: 'List of overdue invoices' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async getOutstandingInvoices() {
    return await this.invoicesService.getOutstandingInvoices();
  }

  @Get('reports/payments')
  @RequirePermissions('billing.reports')
  @ApiOperation({ summary: 'Get payment summary report' })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Payment summary' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async getPaymentSummary(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return await this.paymentsService.getPaymentSummary({
      startDate,
      endDate,
    });
  }

  @Get('reports/claims')
  @RequirePermissions('billing.reports')
  @ApiOperation({ summary: 'Get claims summary report' })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Claims summary statistics' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async getClaimsSummary(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return await this.claimsService.getClaimsSummary({
      startDate,
      endDate,
    });
  }

  @Get('patients/:patientId/payments')
  @RequirePermissions('billing.read')
  @ApiOperation({ summary: 'Get payment history for a patient' })
  @ApiResponse({ status: 200, description: 'Patient payment history' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async getPatientPayments(@Param('patientId') patientId: string) {
    return await this.paymentsService.getPatientPayments(patientId);
  }

  @Get('payments/recent')
  @RequirePermissions('billing.read')
  @ApiOperation({ summary: 'Get recent payments' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Recent payments list' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async getRecentPayments(@Query('limit') limit?: number) {
    return await this.paymentsService.getRecentPayments(limit);
  }

  @Get('invoices/:id/payment-history')
  @RequirePermissions('billing.read')
  @ApiOperation({ summary: 'Get payment history for an invoice' })
  @ApiResponse({ status: 200, description: 'Invoice payment history' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async getInvoicePaymentHistory(@Param('id') id: string) {
    return await this.paymentsService.getPaymentHistory(id);
  }
}
