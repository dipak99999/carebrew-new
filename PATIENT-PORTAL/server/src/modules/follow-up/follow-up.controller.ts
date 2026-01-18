import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { FollowUpService } from './follow-up.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Follow-up')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('follow-up')
export class FollowUpController {
  constructor(private readonly followUpService: FollowUpService) {}

  @Get('appointments')
  async getAppointments(@CurrentUser('id') userId: string) {
    return this.followUpService.getAppointments(userId);
  }

  @Get('medications')
  async getMedications(@CurrentUser('id') userId: string) {
    return this.followUpService.getMedications(userId);
  }
}
