import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { ProvidersService } from './providers.service';
import { CreateProviderDto } from './dto/create-provider.dto';
import { UpdateProviderDto } from './dto/update-provider.dto';
import { FilterProvidersDto } from './dto/filter-providers.dto';
import { CreateCredentialDto } from './dto/create-credential.dto';
import { UpdateCredentialDto } from './dto/update-credential.dto';
import { VerifyProviderDto } from './dto/verify-provider.dto';
import { UpdateNetworkStatusDto } from './dto/update-network-status.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('providers')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiTags('Providers')
@ApiBearerAuth()
export class ProvidersController {
  constructor(private readonly providersService: ProvidersService) {}

  // ===== CRUD Operations =====

  @Post()
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Create a new provider' })
  @ApiResponse({
    status: 201,
    description: 'Provider created successfully',
  })
  @ApiResponse({
    status: 409,
    description: 'Provider ID or email already exists',
  })
  async create(@Body() createProviderDto: CreateProviderDto) {
    return await this.providersService.create(createProviderDto);
  }

  @Get()
  @Roles('admin', 'claims_reviewer', 'analyst')
  @ApiOperation({ summary: 'Get all providers with filters' })
  @ApiResponse({
    status: 200,
    description: 'List of providers retrieved successfully',
  })
  async findAll(@Query() filters: FilterProvidersDto) {
    return await this.providersService.findAll(filters);
  }

  @Get(':id')
  @Roles('admin', 'claims_reviewer', 'analyst')
  @ApiOperation({ summary: 'Get provider by ID' })
  @ApiParam({ name: 'id', description: 'Provider UUID' })
  @ApiResponse({
    status: 200,
    description: 'Provider retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Provider not found',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return await this.providersService.findOne(id);
  }

  @Patch(':id')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Update provider' })
  @ApiParam({ name: 'id', description: 'Provider UUID' })
  @ApiResponse({
    status: 200,
    description: 'Provider updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Provider not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Email or Provider ID already exists',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateProviderDto: UpdateProviderDto,
  ) {
    return await this.providersService.update(id, updateProviderDto);
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete provider (soft delete)' })
  @ApiParam({ name: 'id', description: 'Provider UUID' })
  @ApiResponse({
    status: 204,
    description: 'Provider deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Provider not found',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.providersService.remove(id);
  }

  // ===== Verification Operations =====

  @Post(':id/verify')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Verify provider' })
  @ApiParam({ name: 'id', description: 'Provider UUID' })
  @ApiResponse({
    status: 200,
    description: 'Provider verification status updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Provider not found',
  })
  async verifyProvider(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() verifyProviderDto: VerifyProviderDto,
    @CurrentUser('id') userId: string,
  ) {
    return await this.providersService.verifyProvider(
      id,
      verifyProviderDto,
      userId,
    );
  }

  @Patch(':id/network-status')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Update provider network status' })
  @ApiParam({ name: 'id', description: 'Provider UUID' })
  @ApiResponse({
    status: 200,
    description: 'Provider network status updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Provider not found',
  })
  async updateNetworkStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateNetworkStatusDto: UpdateNetworkStatusDto,
  ) {
    return await this.providersService.updateNetworkStatus(
      id,
      updateNetworkStatusDto,
    );
  }

  // ===== Credentials Management =====

  @Post(':id/credentials')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Add credential to provider' })
  @ApiParam({ name: 'id', description: 'Provider UUID' })
  @ApiResponse({
    status: 201,
    description: 'Credential added successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Provider not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Credential number already exists for this provider',
  })
  async addCredential(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() createCredentialDto: CreateCredentialDto,
    @CurrentUser('id') userId: string,
  ) {
    return await this.providersService.addCredential(
      id,
      createCredentialDto,
      userId,
    );
  }

  @Get(':id/credentials')
  @Roles('admin', 'claims_reviewer', 'analyst')
  @ApiOperation({ summary: 'Get all credentials for a provider' })
  @ApiParam({ name: 'id', description: 'Provider UUID' })
  @ApiResponse({
    status: 200,
    description: 'List of credentials retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Provider not found',
  })
  async getCredentials(@Param('id', ParseUUIDPipe) id: string) {
    return await this.providersService.getCredentials(id);
  }

  @Patch(':id/credentials/:credentialId')
  @Roles('admin', 'claims_reviewer')
  @ApiOperation({ summary: 'Update provider credential' })
  @ApiParam({ name: 'id', description: 'Provider UUID' })
  @ApiParam({ name: 'credentialId', description: 'Credential UUID' })
  @ApiResponse({
    status: 200,
    description: 'Credential updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Provider or credential not found',
  })
  async updateCredential(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('credentialId', ParseUUIDPipe) credentialId: string,
    @Body() updateCredentialDto: UpdateCredentialDto,
  ) {
    return await this.providersService.updateCredential(
      id,
      credentialId,
      updateCredentialDto,
    );
  }

  @Delete(':id/credentials/:credentialId')
  @Roles('admin', 'claims_reviewer')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete provider credential (soft delete)' })
  @ApiParam({ name: 'id', description: 'Provider UUID' })
  @ApiParam({ name: 'credentialId', description: 'Credential UUID' })
  @ApiResponse({
    status: 204,
    description: 'Credential deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Provider or credential not found',
  })
  async deleteCredential(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('credentialId', ParseUUIDPipe) credentialId: string,
  ) {
    await this.providersService.deleteCredential(id, credentialId);
  }

  // ===== Statistics =====

  @Get(':id/statistics')
  @Roles('admin', 'claims_reviewer', 'analyst')
  @ApiOperation({ summary: 'Get provider statistics' })
  @ApiParam({ name: 'id', description: 'Provider UUID' })
  @ApiResponse({
    status: 200,
    description: 'Provider statistics retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Provider not found',
  })
  async getStatistics(@Param('id', ParseUUIDPipe) id: string) {
    return await this.providersService.getProviderStatistics(id);
  }
}
