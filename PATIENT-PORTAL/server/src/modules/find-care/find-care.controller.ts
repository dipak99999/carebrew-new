import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { FindCareService } from './find-care.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Find Care')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('find-care')
export class FindCareController {
  constructor(private readonly findCareService: FindCareService) {}

  @Get('providers')
  async searchProviders(@Query() query: any) {
    return this.findCareService.searchProviders(query);
  }

  @Get('providers/:id')
  async getProvider(@Param('id') id: string) {
    return this.findCareService.findOne(id);
  }
}
