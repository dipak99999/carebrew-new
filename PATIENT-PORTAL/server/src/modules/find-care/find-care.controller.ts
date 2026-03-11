import { Controller, Get, Post, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { FindCareService } from './find-care.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Public } from '../../common/decorators/public.decorator';
import { SearchProvidersDto } from './dto/search-providers.dto';

@ApiTags('Find Care')
@Controller('find-care')
export class FindCareController {
  constructor(private readonly findCareService: FindCareService) {}

  @Get('providers')
  @Public()
  @ApiOperation({ summary: 'Search providers with filters' })
  @ApiResponse({ status: 200, description: 'Returns paginated list of providers' })
  async searchProviders(@Query() query: SearchProvidersDto) {
    return this.findCareService.searchProviders(query);
  }

  @Get('recommendations')
  @Public()
  @ApiOperation({ summary: 'Get recommendations directly from master_user (active hospitals and doctors)' })
  @ApiQuery({ name: 'type', required: false, description: 'Filter by type: hospital or doctor' })
  @ApiResponse({ status: 200, description: 'Returns list of active hospitals and doctors from master_user' })
  async getRecommendations(@Query('type') type?: string) {
    return this.findCareService.getRecommendations(type);
  }

  @Get('providers/compare')
  @Public()
  @ApiOperation({ summary: 'Compare multiple providers' })
  @ApiQuery({ name: 'ids', required: true, description: 'Comma-separated provider IDs' })
  async compareProviders(@Query('ids') ids: string) {
    const idArray = ids
      .split(',')
      .map((id) => id.trim())
      .filter((id) => id);
    return this.findCareService.compareProviders(idArray);
  }

  @Get('providers/search-by-procedure')
  @Public()
  @ApiOperation({ summary: 'Search providers by procedure name' })
  @ApiQuery({ name: 'procedure', required: true })
  @ApiQuery({ name: 'country', required: false })
  async searchByProcedure(
    @Query('procedure') procedure: string,
    @Query('country') country?: string,
  ) {
    return this.findCareService.searchByProcedure(procedure, country);
  }

  @Get('filters')
  @Public()
  @ApiOperation({ summary: 'Get filter options for dropdowns' })
  async getFilterOptions() {
    return this.findCareService.getFilterOptions();
  }

  @Get('popular-searches')
  @Public()
  @ApiOperation({ summary: 'Get popular search terms' })
  async getPopularSearches() {
    return this.findCareService.getPopularSearchTerms();
  }

  @Get('providers/:id')
  @Public()
  @ApiOperation({ summary: 'Get provider details by ID from master_user' })
  @ApiParam({ name: 'id', description: 'Provider ID' })
  async getProvider(@Param('id') id: string) {
    const provider = await this.findCareService.getProviderDetails(id);
    if (!provider) {
      return { error: 'Provider not found', statusCode: 404 };
    }
    return provider;
  }

  @Post('sync-hospitals')
  @Public()
  @ApiOperation({ summary: 'Sync hospitals from master_user to providers table' })
  @ApiResponse({ status: 200, description: 'Hospitals synced successfully' })
  async syncHospitals() {
    return this.findCareService.syncHospitalsFromMasterUser();
  }
}
