import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { ComplianceService } from './compliance.service';
import { CreateCredentialDto } from './dto/create-credential.dto';
import { UpdateCredentialDto } from './dto/update-credential.dto';
import { VerifyCredentialDto } from './dto/verify-credential.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CredentialEntityType } from './entities/credential.entity';

@ApiTags('Compliance')
@ApiBearerAuth('JWT-auth')
@Controller('compliance')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ComplianceController {
  constructor(private readonly complianceService: ComplianceService) {}

  @Get('credentials')
  @RequirePermissions('compliance.read')
  @ApiOperation({ summary: 'Get all credentials' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  async getAllCredentials(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.complianceService.findAll(page, limit);
  }

  @Get('credentials/expiring')
  @RequirePermissions('compliance.read')
  @ApiOperation({ summary: 'Get credentials expiring soon' })
  @ApiQuery({
    name: 'days',
    required: false,
    type: Number,
    example: 30,
    description: 'Number of days to look ahead',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  async getExpiringCredentials(
    @Query('days', new DefaultValuePipe(30), ParseIntPipe) days: number,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.complianceService.getExpiringCredentials(days, page, limit);
  }

  @Get('credentials/:id')
  @RequirePermissions('compliance.read')
  @ApiOperation({ summary: 'Get a credential by ID' })
  @ApiParam({ name: 'id', description: 'Credential ID' })
  async getCredential(@Param('id') id: string) {
    return this.complianceService.findOne(id);
  }

  @Post('credentials')
  @RequirePermissions('compliance.create')
  @ApiOperation({ summary: 'Create a new credential' })
  async createCredential(@Body() createDto: CreateCredentialDto) {
    return this.complianceService.create(createDto);
  }

  @Put('credentials/:id')
  @RequirePermissions('compliance.update')
  @ApiOperation({ summary: 'Update a credential' })
  @ApiParam({ name: 'id', description: 'Credential ID' })
  async updateCredential(
    @Param('id') id: string,
    @Body() updateDto: UpdateCredentialDto,
  ) {
    return this.complianceService.update(id, updateDto);
  }

  @Delete('credentials/:id')
  @RequirePermissions('compliance.delete')
  @ApiOperation({ summary: 'Delete a credential' })
  @ApiParam({ name: 'id', description: 'Credential ID' })
  async deleteCredential(@Param('id') id: string) {
    await this.complianceService.remove(id);
    return { message: 'Credential deleted successfully' };
  }

  @Post('credentials/:id/verify')
  @RequirePermissions('compliance.verify')
  @ApiOperation({ summary: 'Verify a credential' })
  @ApiParam({ name: 'id', description: 'Credential ID' })
  async verifyCredential(
    @Param('id') id: string,
    @Body() verifyDto: VerifyCredentialDto,
    @CurrentUser() user: any,
  ) {
    return this.complianceService.verifyCredential(id, verifyDto, user.id);
  }

  @Get('credentials/entity/:entityType/:entityId')
  @RequirePermissions('compliance.read')
  @ApiOperation({ summary: 'Get credentials for a specific entity' })
  @ApiParam({
    name: 'entityType',
    enum: CredentialEntityType,
    description: 'Type of entity (hospital or doctor)',
  })
  @ApiParam({ name: 'entityId', description: 'Entity ID' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20 })
  async getEntityCredentials(
    @Param('entityType') entityType: CredentialEntityType,
    @Param('entityId') entityId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.complianceService.getEntityCredentials(
      entityType,
      entityId,
      page,
      limit,
    );
  }

  @Get('score/:entityType/:entityId')
  @RequirePermissions('compliance.read')
  @ApiOperation({ summary: 'Get compliance score for an entity' })
  @ApiParam({
    name: 'entityType',
    enum: CredentialEntityType,
    description: 'Type of entity (hospital or doctor)',
  })
  @ApiParam({ name: 'entityId', description: 'Entity ID' })
  async getComplianceScore(
    @Param('entityType') entityType: CredentialEntityType,
    @Param('entityId') entityId: string,
  ) {
    return this.complianceService.calculateComplianceScore(entityType, entityId);
  }

  @Get('statistics')
  @RequirePermissions('compliance.read')
  @ApiOperation({ summary: 'Get overall compliance statistics' })
  async getStatistics() {
    return this.complianceService.getOverallStatistics();
  }

  @Post('check-expirations')
  @RequirePermissions('compliance.manage')
  @ApiOperation({
    summary: 'Run background job to check expirations and send alerts',
  })
  async checkExpirations() {
    return this.complianceService.checkExpirations();
  }
}
