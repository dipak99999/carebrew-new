import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { AppointmentsService } from './appointments.service';
import {
  CreateAppointmentDto,
  UpdateAppointmentDto,
  QueryAppointmentsDto,
  RescheduleAppointmentDto,
  CancelAppointmentDto,
} from './dto';
import { CurrentDoctor } from '../../common/decorators/current-doctor.decorator';

@ApiTags('Appointments')
@ApiBearerAuth()
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new appointment' })
  @ApiResponse({ status: 201, description: 'Appointment created successfully' })
  create(
    @Body() createAppointmentDto: CreateAppointmentDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.appointmentsService.create(createAppointmentDto, doctorId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all appointments' })
  @ApiResponse({ status: 200, description: 'Appointments retrieved successfully' })
  findAll(
    @Query() query: QueryAppointmentsDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.appointmentsService.findAll(query, doctorId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get appointment statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  getStats(@CurrentDoctor('id') doctorId: string) {
    return this.appointmentsService.getStats(doctorId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an appointment by ID' })
  @ApiParam({ name: 'id', description: 'Appointment ID' })
  @ApiResponse({ status: 200, description: 'Appointment retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Appointment not found' })
  findOne(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.appointmentsService.findOne(id, doctorId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an appointment' })
  @ApiParam({ name: 'id', description: 'Appointment ID' })
  @ApiResponse({ status: 200, description: 'Appointment updated successfully' })
  update(
    @Param('id') id: string,
    @Body() updateAppointmentDto: UpdateAppointmentDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.appointmentsService.update(id, updateAppointmentDto, doctorId);
  }

  @Patch(':id/confirm')
  @ApiOperation({ summary: 'Confirm an appointment' })
  @ApiParam({ name: 'id', description: 'Appointment ID' })
  @ApiResponse({ status: 200, description: 'Appointment confirmed successfully' })
  confirm(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.appointmentsService.confirm(id, doctorId);
  }

  @Patch(':id/start')
  @ApiOperation({ summary: 'Start an appointment' })
  @ApiParam({ name: 'id', description: 'Appointment ID' })
  @ApiResponse({ status: 200, description: 'Appointment started successfully' })
  start(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.appointmentsService.start(id, doctorId);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Complete an appointment' })
  @ApiParam({ name: 'id', description: 'Appointment ID' })
  @ApiResponse({ status: 200, description: 'Appointment completed successfully' })
  complete(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.appointmentsService.complete(id, doctorId);
  }

  @Patch(':id/reschedule')
  @ApiOperation({ summary: 'Reschedule an appointment' })
  @ApiParam({ name: 'id', description: 'Appointment ID' })
  @ApiResponse({ status: 200, description: 'Appointment rescheduled successfully' })
  reschedule(
    @Param('id') id: string,
    @Body() rescheduleDto: RescheduleAppointmentDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.appointmentsService.reschedule(id, rescheduleDto, doctorId);
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel an appointment' })
  @ApiParam({ name: 'id', description: 'Appointment ID' })
  @ApiResponse({ status: 200, description: 'Appointment cancelled successfully' })
  cancel(
    @Param('id') id: string,
    @Body() cancelDto: CancelAppointmentDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.appointmentsService.cancel(id, cancelDto, doctorId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an appointment (soft delete)' })
  @ApiParam({ name: 'id', description: 'Appointment ID' })
  @ApiResponse({ status: 204, description: 'Appointment deleted successfully' })
  remove(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.appointmentsService.remove(id, doctorId);
  }
}
