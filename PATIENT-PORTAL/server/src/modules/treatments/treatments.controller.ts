import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { TreatmentsService } from './treatments.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Treatments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('treatments')
export class TreatmentsController {
  constructor(private readonly treatmentsService: TreatmentsService) {}

  @Get()
  async getAll(@CurrentUser('id') userId: string) {
    return this.treatmentsService.findAll(userId);
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.treatmentsService.findOne(id);
  }
}
