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
import { AvailabilityService } from './availability.service';
import {
  CreateAvailabilityDto,
  UpdateAvailabilityDto,
  QueryAvailabilityDto,
} from './dto';
import { CurrentDoctor } from '../../common/decorators/current-doctor.decorator';

@ApiTags('Availability')
@ApiBearerAuth()
@Controller('availability')
export class AvailabilityController {
  constructor(private readonly availabilityService: AvailabilityService) {}

  @Post()
  @ApiOperation({ summary: 'Create availability schedule' })
  @ApiResponse({ status: 201, description: 'Availability created successfully' })
  create(
    @Body() createAvailabilityDto: CreateAvailabilityDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.availabilityService.create(createAvailabilityDto, doctorId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all availability schedules' })
  @ApiResponse({ status: 200, description: 'Availability schedules retrieved successfully' })
  findAll(
    @Query() query: QueryAvailabilityDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.availabilityService.findAll(query, doctorId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get availability by ID' })
  @ApiParam({ name: 'id', description: 'Availability ID' })
  @ApiResponse({ status: 200, description: 'Availability retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Availability not found' })
  findOne(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.availabilityService.findOne(id, doctorId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update availability schedule' })
  @ApiParam({ name: 'id', description: 'Availability ID' })
  @ApiResponse({ status: 200, description: 'Availability updated successfully' })
  update(
    @Param('id') id: string,
    @Body() updateAvailabilityDto: UpdateAvailabilityDto,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.availabilityService.update(id, updateAvailabilityDto, doctorId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete availability schedule' })
  @ApiParam({ name: 'id', description: 'Availability ID' })
  @ApiResponse({ status: 204, description: 'Availability deleted successfully' })
  remove(
    @Param('id') id: string,
    @CurrentDoctor('id') doctorId: string,
  ) {
    return this.availabilityService.remove(id, doctorId);
  }
}
