import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { HospitalsService } from './hospitals.service';
import { QueryHospitalsDto } from './dto/query-hospitals.dto';
import { CompareHospitalsDto } from './dto/compare-hospitals.dto';

@ApiTags('Hospitals')
@ApiBearerAuth()
@Controller('hospitals')
export class HospitalsController {
  constructor(private readonly hospitalsService: HospitalsService) {}

  @Get()
  @ApiOperation({ summary: 'List all hospitals' })
  @ApiResponse({ status: 200, description: 'Hospitals retrieved successfully' })
  async findAll(@Query() queryDto: QueryHospitalsDto) {
    return this.hospitalsService.findAll(queryDto);
  }

  @Get('search')
  @ApiOperation({ summary: 'Search hospitals with filters' })
  @ApiResponse({ status: 200, description: 'Search results retrieved successfully' })
  async search(@Query() queryDto: QueryHospitalsDto) {
    return this.hospitalsService.search(queryDto);
  }

  @Post('compare')
  @ApiOperation({ summary: 'Compare multiple hospitals' })
  @ApiResponse({ status: 200, description: 'Comparison data retrieved successfully' })
  @ApiResponse({ status: 404, description: 'One or more hospitals not found' })
  async compareHospitals(@Body() compareDto: CompareHospitalsDto) {
    return this.hospitalsService.compareHospitals(compareDto);
  }

  @Get('top-rated')
  @ApiOperation({ summary: 'Get top-rated hospitals' })
  @ApiResponse({ status: 200, description: 'Top hospitals retrieved successfully' })
  async getTopRated(@Query('limit') limit?: number) {
    return this.hospitalsService.getTopRatedHospitals(limit);
  }

  @Get('country/:country')
  @ApiOperation({ summary: 'Get hospitals by country' })
  @ApiResponse({ status: 200, description: 'Hospitals retrieved successfully' })
  async getByCountry(@Param('country') country: string) {
    return this.hospitalsService.getHospitalsByCountry(country);
  }

  @Get('procedures/search')
  @ApiOperation({ summary: 'Search procedures across hospitals' })
  @ApiResponse({ status: 200, description: 'Procedures retrieved successfully' })
  async searchProcedures(
    @Query('name') name: string,
    @Query('category') category?: string,
  ) {
    return this.hospitalsService.searchProcedures(name, category);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get hospital details' })
  @ApiResponse({ status: 200, description: 'Hospital retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Hospital not found' })
  async findOne(@Param('id') id: string) {
    return this.hospitalsService.findOne(id);
  }

  @Get(':id/procedures')
  @ApiOperation({ summary: 'Get hospital procedures' })
  @ApiResponse({ status: 200, description: 'Procedures retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Hospital not found' })
  async getHospitalProcedures(@Param('id') id: string) {
    return this.hospitalsService.getHospitalProcedures(id);
  }
}
