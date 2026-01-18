import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { HealthWalletService } from './health-wallet.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Health Wallet')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('health-wallet')
export class HealthWalletController {
  constructor(private readonly healthWalletService: HealthWalletService) {}

  @Get('records')
  @ApiOperation({ summary: 'Get all medical records' })
  async getRecords(@CurrentUser('id') userId: string) {
    return this.healthWalletService.findAllRecords(userId);
  }

  @Get('records/:id')
  @ApiOperation({ summary: 'Get record details' })
  async getRecord(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.healthWalletService.findOneRecord(id, userId);
  }

  @Post('records/upload')
  @ApiOperation({ summary: 'Upload medical record' })
  async uploadRecord(@CurrentUser('id') userId: string, @Body() data: any) {
    return this.healthWalletService.uploadRecord(userId, data);
  }

  @Delete('records/:id')
  @ApiOperation({ summary: 'Delete medical record' })
  async deleteRecord(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    await this.healthWalletService.deleteRecord(id, userId);
    return { message: 'Record deleted successfully' };
  }

  @Post('records/:id/share')
  @ApiOperation({ summary: 'Share record with provider' })
  async shareRecord(@Param('id') id: string, @Body() data: any) {
    return this.healthWalletService.shareRecord(data);
  }

  @Get('consent-log')
  @ApiOperation({ summary: 'Get consent audit log' })
  async getConsentLog(@CurrentUser('id') userId: string) {
    return this.healthWalletService.getConsentLogs(userId);
  }
}
