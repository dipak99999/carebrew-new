import {
  Controller,
  Get,
  Post,
  Put,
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
import { RolesService } from './roles.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AssignPermissionsDto } from './dto/assign-permissions.dto';

@ApiTags('Roles')
@ApiBearerAuth()
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new role',
    description: 'Creates a new role in the system. Admin only.',
  })
  @ApiResponse({
    status: 201,
    description: 'Role created successfully',
  })
  @ApiResponse({
    status: 409,
    description: 'Role with the same name already exists',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async create(@Body() createRoleDto: CreateRoleDto) {
    return await this.rolesService.create(createRoleDto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all roles',
    description: 'Retrieves all roles with pagination support',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page (default: 10)',
  })
  @ApiResponse({
    status: 200,
    description: 'Roles retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return await this.rolesService.findAll(page, limit);
  }

  @Get('all')
  @ApiOperation({
    summary: 'Get all roles without pagination',
    description: 'Retrieves all roles without pagination (for dropdowns, etc.)',
  })
  @ApiResponse({
    status: 200,
    description: 'Roles retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async findAllRoles() {
    return await this.rolesService.findAllRoles();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a role by ID',
    description: 'Retrieves a single role with its permissions',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Role UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Role retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Role not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return await this.rolesService.findOneWithPermissions(id);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update a role',
    description: 'Updates an existing role. Admin only. Cannot modify system roles name.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Role UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Role updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Role not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request (e.g., trying to modify system role name)',
  })
  @ApiResponse({
    status: 409,
    description: 'Role with the same name already exists',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ) {
    return await this.rolesService.update(id, updateRoleDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a role',
    description: 'Soft deletes a role. Cannot delete system roles. Admin only.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Role UUID',
  })
  @ApiResponse({
    status: 204,
    description: 'Role deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Role not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request (e.g., trying to delete system role)',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.rolesService.remove(id);
  }

  @Post(':id/permissions')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Assign permissions to a role',
    description: 'Assigns one or more permissions to a role. Admin only.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Role UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Permissions assigned successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Role or permissions not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async assignPermissions(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() assignPermissionsDto: AssignPermissionsDto,
  ) {
    await this.rolesService.assignPermissions(
      id,
      assignPermissionsDto.permissionIds,
    );
    return {
      message: 'Permissions assigned successfully',
    };
  }

  @Delete(':id/permissions/:permissionId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove a permission from a role',
    description: 'Removes a specific permission from a role. Admin only.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Role UUID',
  })
  @ApiParam({
    name: 'permissionId',
    type: String,
    description: 'Permission UUID',
  })
  @ApiResponse({
    status: 204,
    description: 'Permission removed successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Role or permission association not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async removePermission(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('permissionId', ParseUUIDPipe) permissionId: string,
  ) {
    await this.rolesService.removePermission(id, permissionId);
  }

  @Get(':id/permissions')
  @ApiOperation({
    summary: 'Get all permissions for a role',
    description: 'Retrieves all permissions assigned to a specific role',
  })
  @ApiParam({
    name: 'id',
    type: String,
    description: 'Role UUID',
  })
  @ApiResponse({
    status: 200,
    description: 'Permissions retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Role not found',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async getRolePermissions(@Param('id', ParseUUIDPipe) id: string) {
    return await this.rolesService.getRolePermissions(id);
  }
}
