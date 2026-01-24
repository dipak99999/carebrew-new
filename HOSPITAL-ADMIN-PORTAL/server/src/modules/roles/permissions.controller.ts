import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { PermissionsService } from './permissions.service';
import { CreatePermissionDto } from './dto/create-permission.dto';

@ApiTags('Permissions')
@ApiBearerAuth()
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new permission',
    description:
      'Creates a new permission in the system. Permission code is auto-generated from resource.action if not provided. Admin only.',
  })
  @ApiResponse({
    status: 201,
    description: 'Permission created successfully',
  })
  @ApiResponse({
    status: 409,
    description: 'Permission with the same code or resource/action already exists',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async create(@Body() createPermissionDto: CreatePermissionDto) {
    return await this.permissionsService.create(createPermissionDto);
  }

  @Post('bulk')
  @ApiOperation({
    summary: 'Create multiple permissions',
    description:
      'Creates multiple permissions at once. Skips duplicates. Admin only.',
  })
  @ApiResponse({
    status: 201,
    description: 'Permissions created successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async createBulk(@Body() createPermissionDtos: CreatePermissionDto[]) {
    return await this.permissionsService.createBulk(createPermissionDtos);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all permissions',
    description: 'Retrieves all permissions with optional pagination',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (optional)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page (optional)',
  })
  @ApiResponse({
    status: 200,
    description: 'Permissions retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    if (page && limit) {
      return await this.permissionsService.findAll(
        Number(page),
        Number(limit),
      );
    }
    return await this.permissionsService.findAll();
  }

  @Get('all')
  @ApiOperation({
    summary: 'Get all permissions without pagination',
    description: 'Retrieves all permissions without pagination',
  })
  @ApiResponse({
    status: 200,
    description: 'Permissions retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async findAllPermissions() {
    return await this.permissionsService.findAllPermissions();
  }

  @Get('categories')
  @ApiOperation({
    summary: 'Get permissions grouped by category',
    description:
      'Retrieves all permissions organized by their categories (clinical, administrative, financial, compliance)',
  })
  @ApiResponse({
    status: 200,
    description: 'Permissions retrieved and grouped successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async findByCategory() {
    return await this.permissionsService.findByCategory();
  }

  @Get('category/:category')
  @ApiOperation({
    summary: 'Get permissions by category',
    description: 'Retrieves all permissions for a specific category',
  })
  @ApiParam({
    name: 'category',
    type: String,
    description: 'Category name',
    example: 'clinical',
  })
  @ApiResponse({
    status: 200,
    description: 'Permissions retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async findByCategoryName(@Param('category') category: string) {
    return await this.permissionsService.findByCategoryName(category);
  }

  @Get('resource/:resource')
  @ApiOperation({
    summary: 'Get permissions by resource',
    description: 'Retrieves all permissions for a specific resource',
  })
  @ApiParam({
    name: 'resource',
    type: String,
    description: 'Resource name',
    example: 'patients',
  })
  @ApiResponse({
    status: 200,
    description: 'Permissions retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async findByResource(@Param('resource') resource: string) {
    return await this.permissionsService.findByResource(resource);
  }

  @Get('code/:code')
  @ApiOperation({
    summary: 'Get a permission by code',
    description: 'Retrieves a single permission by its code',
  })
  @ApiParam({
    name: 'code',
    type: String,
    description: 'Permission code',
    example: 'patients.create',
  })
  @ApiResponse({
    status: 200,
    description: 'Permission retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Permission not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async findByCode(@Param('code') code: string) {
    return await this.permissionsService.findByCode(code);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a permission by ID',
    description: 'Retrieves a single permission by its UUID',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Permission UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Permission retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Permission not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return await this.permissionsService.findOne(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a permission',
    description: 'Soft deletes a permission. Admin only.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Permission UUID',
  })
  @ApiResponse({
    status: 204,
    description: 'Permission deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Permission not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.permissionsService.remove(id);
  }
}
