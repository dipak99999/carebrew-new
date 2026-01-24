import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Patch,
  Delete,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserFilterDto } from './dto/user-filter.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { User, UserStatus } from './entities/user.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @RequirePermissions('users.create')
  @ApiOperation({
    summary: 'Create a new user',
    description:
      'Creates a new user with hashed password. Auto-generates employee ID if not provided. Requires users.create permission.',
  })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    type: User,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  @ApiResponse({
    status: 409,
    description: 'Conflict - Email, phone, or employee ID already exists',
  })
  @ApiBody({
    type: CreateUserDto,
    examples: {
      doctor: {
        summary: 'Create Doctor',
        value: {
          firstName: 'John',
          lastName: 'Smith',
          email: 'dr.john@hospital.com',
          phone: '+1234567890',
          password: 'SecurePass@123',
          roleId: '123e4567-e89b-12d3-a456-426614174000',
          department: 'Cardiology',
          designation: 'Senior Consultant',
          specialization: 'Interventional Cardiology',
          licenseNumber: 'MED-123456',
          dateOfJoining: '2020-01-15',
          experienceYears: 10,
          qualifications: ['MBBS', 'MD Cardiology', 'Fellowship'],
        },
      },
      admin: {
        summary: 'Create Admin',
        value: {
          firstName: 'Jane',
          lastName: 'Doe',
          email: 'jane.admin@hospital.com',
          phone: '+1987654321',
          password: 'AdminPass@456',
          roleId: '223e4567-e89b-12d3-a456-426614174000',
          department: 'Administration',
          designation: 'System Administrator',
          dateOfJoining: '2021-03-01',
        },
      },
    },
  })
  async create(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.usersService.create(createUserDto);
  }

  @Get()
  @RequirePermissions('users.read')
  @ApiOperation({
    summary: 'Get all users',
    description:
      'Retrieves a paginated list of users with optional filters. Requires users.read permission.',
  })
  @ApiResponse({
    status: 200,
    description: 'Users retrieved successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  async findAll(
    @Query() filterDto: UserFilterDto,
  ): Promise<PaginatedResponse<User>> {
    return this.usersService.findAll(filterDto);
  }

  @Get('me')
  @ApiOperation({
    summary: 'Get current user profile',
    description: 'Retrieves the profile of the currently authenticated user.',
  })
  @ApiResponse({
    status: 200,
    description: 'Profile retrieved successfully',
    type: User,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProfile(@CurrentUser('id') userId: string): Promise<User> {
    return this.usersService.findOne(userId);
  }

  @Put('me')
  @ApiOperation({
    summary: 'Update own profile',
    description:
      'Allows authenticated users to update their own profile information.',
  })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully',
    type: User,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 409,
    description: 'Conflict - Phone number already exists',
  })
  @ApiBody({
    type: UpdateProfileDto,
    examples: {
      updateProfile: {
        summary: 'Update Profile',
        value: {
          firstName: 'John',
          lastName: 'Doe',
          phone: '+1234567890',
          preferredLanguage: 'en',
          timezone: 'America/New_York',
          emailNotifications: true,
          smsNotifications: false,
        },
      },
    },
  })
  async updateProfile(
    @CurrentUser('id') userId: string,
    @Body() updateProfileDto: UpdateProfileDto,
  ): Promise<User> {
    return this.usersService.updateProfile(userId, updateProfileDto);
  }

  @Get(':id')
  @RequirePermissions('users.read')
  @ApiOperation({
    summary: 'Get user by ID',
    description: 'Retrieves a specific user by ID. Requires users.read permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'User retrieved successfully',
    type: User,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<User> {
    return this.usersService.findOne(id);
  }

  @Put(':id')
  @RequirePermissions('users.update')
  @ApiOperation({
    summary: 'Update user',
    description:
      'Updates user information (excluding password). Requires users.update permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'User updated successfully',
    type: User,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({
    status: 409,
    description: 'Conflict - Email, phone, or employee ID already exists',
  })
  @ApiBody({
    type: UpdateUserDto,
    examples: {
      updateUser: {
        summary: 'Update User',
        value: {
          firstName: 'John',
          lastName: 'Smith',
          department: 'Emergency Medicine',
          designation: 'Chief Consultant',
          experienceYears: 12,
        },
      },
    },
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User> {
    return this.usersService.update(id, updateUserDto);
  }

  @Patch(':id/status')
  @RequirePermissions('users.update')
  @ApiOperation({
    summary: 'Update user status',
    description:
      'Changes user status (active, inactive, suspended, on_leave). Requires users.update permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'User status updated successfully',
    type: User,
  })
  @ApiResponse({ status: 400, description: 'Invalid status value' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['active', 'inactive', 'suspended', 'on_leave'],
          example: 'active',
        },
      },
      required: ['status'],
    },
    examples: {
      activate: {
        summary: 'Activate User',
        value: { status: 'active' },
      },
      suspend: {
        summary: 'Suspend User',
        value: { status: 'suspended' },
      },
      onLeave: {
        summary: 'Mark On Leave',
        value: { status: 'on_leave' },
      },
    },
  })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: UserStatus,
  ): Promise<User> {
    return this.usersService.updateStatus(id, status);
  }

  @Patch(':id/unlock')
  @RequirePermissions('users.update')
  @ApiOperation({
    summary: 'Unlock user account',
    description:
      'Resets login attempts and unlocks a locked user account. Requires users.update permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'User account unlocked successfully',
    type: User,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async unlockAccount(@Param('id', ParseUUIDPipe) id: string): Promise<User> {
    return this.usersService.resetLoginAttempts(id);
  }

  @Delete(':id')
  @RequirePermissions('users.delete')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete user',
    description:
      'Soft deletes a user from the system. Requires users.delete permission.',
  })
  @ApiParam({
    name: 'id',
    description: 'User UUID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 204,
    description: 'User deleted successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.usersService.remove(id);
  }
}
