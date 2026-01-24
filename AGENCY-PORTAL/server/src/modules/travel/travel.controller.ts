import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { TravelService } from './travel.service';
import { CreateTravelArrangementDto } from './dto/create-travel-arrangement.dto';
import { UpdateTravelArrangementDto } from './dto/update-travel-arrangement.dto';
import { UpdateVisaDto } from './dto/update-visa.dto';
import { UpdateFlightDto } from './dto/update-flight.dto';
import { UpdateAccommodationDto } from './dto/update-accommodation.dto';
import { UpdateTransportDto } from './dto/update-transport.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentAgency } from '../../common/decorators/current-agency.decorator';
import { Role } from '../../common/enums/roles.enum';

@ApiTags('Travel')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('travel')
export class TravelController {
  constructor(private readonly travelService: TravelService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new travel arrangement' })
  @ApiResponse({ status: 201, description: 'Travel arrangement created successfully' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.TRAVEL_COORDINATOR)
  create(
    @Body() createTravelDto: CreateTravelArrangementDto,
    @CurrentAgency() agencyId: string,
  ) {
    return this.travelService.create(createTravelDto, agencyId);
  }

  @Get('patient/:patientId')
  @ApiOperation({ summary: 'Get all travel arrangements for a patient' })
  @ApiResponse({ status: 200, description: 'Travel arrangements retrieved successfully' })
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
    Role.TRAVEL_COORDINATOR,
  )
  findByPatient(
    @Param('patientId') patientId: string,
    @CurrentAgency() agencyId: string,
  ) {
    return this.travelService.findByPatient(patientId, agencyId);
  }

  @Get('upcoming-arrivals')
  @ApiOperation({ summary: 'Get upcoming patient arrivals in next 7 days' })
  @ApiResponse({ status: 200, description: 'Upcoming arrivals retrieved successfully' })
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
    Role.TRAVEL_COORDINATOR,
  )
  getUpcomingArrivals(@CurrentAgency() agencyId: string) {
    return this.travelService.getUpcomingArrivals(agencyId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get travel statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved successfully' })
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
    Role.TRAVEL_COORDINATOR,
  )
  getStats(@CurrentAgency() agencyId: string) {
    return this.travelService.getStats(agencyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get travel arrangement by ID' })
  @ApiResponse({ status: 200, description: 'Travel arrangement retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Travel arrangement not found' })
  @Roles(
    Role.OWNER,
    Role.OPERATIONS_MANAGER,
    Role.PATIENT_COORDINATOR,
    Role.TRAVEL_COORDINATOR,
  )
  findOne(@Param('id') id: string, @CurrentAgency() agencyId: string) {
    return this.travelService.findOne(id, agencyId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a travel arrangement' })
  @ApiResponse({ status: 200, description: 'Travel arrangement updated successfully' })
  @ApiResponse({ status: 404, description: 'Travel arrangement not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.TRAVEL_COORDINATOR)
  update(
    @Param('id') id: string,
    @Body() updateTravelDto: UpdateTravelArrangementDto,
    @CurrentAgency() agencyId: string,
  ) {
    return this.travelService.update(id, updateTravelDto, agencyId);
  }

  @Patch(':id/visa')
  @ApiOperation({ summary: 'Update visa information' })
  @ApiResponse({ status: 200, description: 'Visa information updated successfully' })
  @ApiResponse({ status: 404, description: 'Travel arrangement not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.TRAVEL_COORDINATOR)
  updateVisa(
    @Param('id') id: string,
    @Body() updateVisaDto: UpdateVisaDto,
    @CurrentAgency() agencyId: string,
  ) {
    return this.travelService.updateVisa(id, updateVisaDto, agencyId);
  }

  @Patch(':id/flights')
  @ApiOperation({ summary: 'Update flight information' })
  @ApiResponse({ status: 200, description: 'Flight information updated successfully' })
  @ApiResponse({ status: 404, description: 'Travel arrangement not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.TRAVEL_COORDINATOR)
  updateFlights(
    @Param('id') id: string,
    @Body() updateFlightDto: UpdateFlightDto,
    @CurrentAgency() agencyId: string,
  ) {
    return this.travelService.updateFlights(id, updateFlightDto, agencyId);
  }

  @Patch(':id/accommodation')
  @ApiOperation({ summary: 'Update accommodation information' })
  @ApiResponse({ status: 200, description: 'Accommodation information updated successfully' })
  @ApiResponse({ status: 404, description: 'Travel arrangement not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.TRAVEL_COORDINATOR)
  updateAccommodation(
    @Param('id') id: string,
    @Body() updateAccommodationDto: UpdateAccommodationDto,
    @CurrentAgency() agencyId: string,
  ) {
    return this.travelService.updateAccommodation(id, updateAccommodationDto, agencyId);
  }

  @Patch(':id/transport')
  @ApiOperation({ summary: 'Update transport information' })
  @ApiResponse({ status: 200, description: 'Transport information updated successfully' })
  @ApiResponse({ status: 404, description: 'Travel arrangement not found' })
  @Roles(Role.OWNER, Role.OPERATIONS_MANAGER, Role.TRAVEL_COORDINATOR)
  updateTransport(
    @Param('id') id: string,
    @Body() updateTransportDto: UpdateTransportDto,
    @CurrentAgency() agencyId: string,
  ) {
    return this.travelService.updateTransport(id, updateTransportDto, agencyId);
  }
}
