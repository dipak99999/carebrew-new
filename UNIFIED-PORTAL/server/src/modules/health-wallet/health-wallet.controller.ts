import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Param,
  Body,
  UseGuards,
  Query,
  Req,
  HttpStatus,
  HttpCode,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { HealthWalletService } from './health-wallet.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Request } from 'express';

@ApiTags('Health Wallet')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('health-wallet')
export class HealthWalletController {
  constructor(private readonly healthWalletService: HealthWalletService) {}

  @Get('records')
  @ApiOperation({ summary: 'Get all medical records' })
  async getRecords(
    @CurrentUser('id') userId: string,
    @Query('category') category?: string,
    @Query('verified') verified?: string,
  ) {
    return this.healthWalletService.findAllRecords(userId, { category, verified });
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
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async uploadRecord(
    @CurrentUser('id') userId: string,
    @Body() data: any,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.healthWalletService.uploadRecord(userId, data, file);
  }

  @Delete('records/:id')
  @ApiOperation({ summary: 'Delete medical record' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteRecord(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    await this.healthWalletService.deleteRecord(id, userId);
  }

  @Get('records/:id/download')
  @ApiOperation({ summary: 'Download medical record file' })
  async downloadRecord(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.healthWalletService.getRecordDownloadUrl(id, userId);
  }

  @Post('records/:id/verify')
  @ApiOperation({ summary: 'Verify record on blockchain' })
  async verifyRecord(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    const isValid = await this.healthWalletService.verifyRecord(id, userId);
    return {
      isValid,
      message: isValid
        ? 'Record verified successfully on blockchain'
        : 'Record verification failed',
    };
  }

  @Get('records/:id/blockchain-status')
  @ApiOperation({ summary: 'Get blockchain status' })
  async getBlockchainStatus(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.healthWalletService.getBlockchainStatus(id, userId);
  }

  @Post('records/:id/share')
  @ApiOperation({ summary: 'Share record with provider' })
  async shareRecord(
    @Param('id') recordId: string,
    @CurrentUser('id') userId: string,
    @Body() data: any,
    @Req() req: Request,
  ) {
    return this.healthWalletService.shareRecord({
      ...data,
      recordId,
      grantedById: userId,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });
  }

  @Get('shares')
  @ApiOperation({ summary: 'Get all shares' })
  async getShares(
    @CurrentUser('id') userId: string,
    @Query('status') status?: string,
  ) {
    return this.healthWalletService.getShares(userId, status);
  }

  @Get('shares/:id')
  @ApiOperation({ summary: 'Get share details' })
  async getShare(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.healthWalletService.getShare(id, userId);
  }

  @Patch('shares/:id/revoke')
  @ApiOperation({ summary: 'Revoke share' })
  async revokeShare(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body('reason') reason: string,
  ) {
    await this.healthWalletService.revokeShare(id, userId, reason);
    return { message: 'Share revoked successfully' };
  }

  @Get('shares/:id/blockchain-status')
  @ApiOperation({ summary: 'Get consent blockchain status' })
  async getConsentBlockchainStatus(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.healthWalletService.getConsentBlockchainStatus(id, userId);
  }

  @Get('consent-log')
  @ApiOperation({ summary: 'Get consent audit log' })
  async getConsentLog(
    @CurrentUser('id') userId: string,
    @Query('action') action?: string,
    @Query('limit') limit?: number,
  ) {
    return this.healthWalletService.getConsentLogs(userId, { action, limit });
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get health wallet statistics' })
  async getStatistics(@CurrentUser('id') userId: string) {
    return this.healthWalletService.getStatistics(userId);
  }

  @Get('blockchain-info')
  @ApiOperation({ summary: 'Get blockchain info' })
  async getBlockchainInfo() {
    return this.healthWalletService.getBlockchainInfo();
  }
}
