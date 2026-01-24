import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InvoicesService } from './invoices.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { QueryInvoicesDto } from './dto/query-invoices.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { Role } from '../../common/enums/roles.enum';

@ApiTags('Invoices')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new invoice' })
  @ApiResponse({ status: 201, description: 'Invoice created successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  create(
    @Body() createInvoiceDto: CreateInvoiceDto,
    @CurrentAgency() agencyId: string,
  ) {
    return this.invoicesService.create(createInvoiceDto, agencyId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all invoices with filters' })
  @ApiResponse({ status: 200, description: 'Invoices retrieved successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  findAll(@Query() queryDto: QueryInvoicesDto, @CurrentAgency() agencyId: string) {
    return this.invoicesService.findAll(queryDto, agencyId);
  }

  @Get('overdue')
  @ApiOperation({ summary: 'Get all overdue invoices' })
  @ApiResponse({ status: 200, description: 'Overdue invoices retrieved successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  getOverdue(@CurrentAgency() agencyId: string) {
    return this.invoicesService.getOverdue(agencyId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get invoice statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  getStats(@CurrentAgency() agencyId: string) {
    return this.invoicesService.getStats(agencyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get invoice by ID' })
  @ApiResponse({ status: 200, description: 'Invoice retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  findOne(@Param('id') id: string, @CurrentAgency() agencyId: string) {
    return this.invoicesService.findOne(id, agencyId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an invoice' })
  @ApiResponse({ status: 200, description: 'Invoice updated successfully' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  update(
    @Param('id') id: string,
    @Body() updateInvoiceDto: UpdateInvoiceDto,
    @CurrentAgency() agencyId: string,
  ) {
    return this.invoicesService.update(id, updateInvoiceDto, agencyId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an invoice' })
  @ApiResponse({ status: 200, description: 'Invoice deleted successfully' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER)
  remove(@Param('id') id: string, @CurrentAgency() agencyId: string) {
    return this.invoicesService.remove(id, agencyId);
  }

  @Post(':id/send')
  @ApiOperation({ summary: 'Send an invoice to patient' })
  @ApiResponse({ status: 200, description: 'Invoice sent successfully' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  send(@Param('id') id: string, @CurrentAgency() agencyId: string) {
    return this.invoicesService.send(id, agencyId);
  }

  @Post(':id/mark-paid')
  @ApiOperation({ summary: 'Mark invoice as paid' })
  @ApiResponse({ status: 200, description: 'Invoice marked as paid successfully' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.FINANCE)
  markPaid(@Param('id') id: string, @CurrentAgency() agencyId: string) {
    return this.invoicesService.markPaid(id, agencyId);
  }
}
