import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';
import { QueryPaymentsDto } from './dto/query-payments.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/roles.enum';

@ApiTags('Payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new payment' })
  @ApiResponse({ status: 201, description: 'Payment created successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  create(
    @Body() createPaymentDto: CreatePaymentDto,
    @CurrentAgency() agencyId: string,
    @CurrentUser() user: any,
  ) {
    return this.paymentsService.create(createPaymentDto, agencyId, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all payments with filters' })
  @ApiResponse({ status: 200, description: 'Payments retrieved successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  findAll(@Query() queryDto: QueryPaymentsDto, @CurrentAgency() agencyId: string) {
    return this.paymentsService.findAll(queryDto, agencyId);
  }

  @Get('invoice/:invoiceId')
  @ApiOperation({ summary: 'Get all payments for an invoice' })
  @ApiResponse({ status: 200, description: 'Invoice payments retrieved successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  findByInvoice(
    @Param('invoiceId') invoiceId: string,
    @CurrentAgency() agencyId: string,
  ) {
    return this.paymentsService.findByInvoice(invoiceId, agencyId);
  }

  @Get('patient/:patientId')
  @ApiOperation({ summary: 'Get all payments for a patient' })
  @ApiResponse({ status: 200, description: 'Patient payments retrieved successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  findByPatient(
    @Param('patientId') patientId: string,
    @CurrentAgency() agencyId: string,
  ) {
    return this.paymentsService.findByPatient(patientId, agencyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get payment by ID' })
  @ApiResponse({ status: 200, description: 'Payment retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  findOne(@Param('id') id: string, @CurrentAgency() agencyId: string) {
    return this.paymentsService.findOne(id, agencyId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a payment' })
  @ApiResponse({ status: 200, description: 'Payment updated successfully' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  update(
    @Param('id') id: string,
    @Body() updatePaymentDto: UpdatePaymentDto,
    @CurrentAgency() agencyId: string,
  ) {
    return this.paymentsService.update(id, updatePaymentDto, agencyId);
  }
}
