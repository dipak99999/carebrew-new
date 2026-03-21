import {
  Controller, Get, Post, Put, Delete, Body, Param, Query,
  UseGuards, ParseIntPipe, DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ComplianceService } from './compliance.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Compliance')
@ApiBearerAuth('JWT-auth')
@Controller('compliance')
@UseGuards(JwtAuthGuard)
export class ComplianceController {
  constructor(private readonly complianceService: ComplianceService) {}

  @Get('credentials')
  @ApiOperation({ summary: 'Get all credentials' })
  async getAllCredentials(@Query() query: any) {
    return this.complianceService.findAll(query);
  }

  @Get('credentials/expiring')
  @ApiOperation({ summary: 'Get credentials expiring soon' })
  async getExpiringCredentials(
    @Query('days', new DefaultValuePipe(30), ParseIntPipe) days: number,
  ) {
    return this.complianceService.getExpiringCredentials(days);
  }

  @Get('credentials/:id')
  @ApiOperation({ summary: 'Get a credential by ID' })
  async getCredential(@Param('id') id: string) {
    return this.complianceService.findOne(id);
  }

  @Post('credentials')
  @ApiOperation({ summary: 'Create a new credential' })
  async createCredential(@Body() createDto: any) {
    return this.complianceService.create(createDto);
  }

  @Put('credentials/:id')
  @ApiOperation({ summary: 'Update a credential' })
  async updateCredential(@Param('id') id: string, @Body() updateDto: any) {
    return this.complianceService.update(id, updateDto);
  }

  @Delete('credentials/:id')
  @ApiOperation({ summary: 'Delete a credential' })
  async deleteCredential(@Param('id') id: string) {
    await this.complianceService.remove(id);
    return { message: 'Credential deleted successfully' };
  }

  @Post('credentials/:id/verify')
  @ApiOperation({ summary: 'Verify a credential' })
  async verifyCredential(@Param('id') id: string, @Body() verifyDto: any, @CurrentUser() user: any) {
    return this.complianceService.verify(id, verifyDto, user.id);
  }

  @Get('credentials/entity/:entityType/:entityId')
  @ApiOperation({ summary: 'Get credentials for a specific entity' })
  async getEntityCredentials(@Param('entityType') entityType: string, @Param('entityId') entityId: string) {
    return this.complianceService.getByEntity(entityType, entityId);
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get overall compliance statistics' })
  async getStatistics() {
    return this.complianceService.getOverallStatistics();
  }
}
