import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserStatus } from './entities/user.entity';
import { Role } from '../roles/entities/role.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserFilterDto } from './dto/user-filter.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import {
  createPaginatedResponse,
  getPaginationParams,
} from '../../common/utils/pagination.util';
import { generateFormattedNumber } from '../../common/utils/number-generator.util';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
  ) {}

  /**
   * Create a new user with hashed password
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    // Check if email already exists
    const existingEmail = await this.userRepository.findOne({
      where: { email: createUserDto.email },
    });
    if (existingEmail) {
      throw new ConflictException('Email already exists');
    }

    // Check if phone already exists (if provided)
    if (createUserDto.phone) {
      const existingPhone = await this.userRepository.findOne({
        where: { phone: createUserDto.phone },
      });
      if (existingPhone) {
        throw new ConflictException('Phone number already exists');
      }
    }

    // Check if employeeId already exists (if provided)
    if (createUserDto.employeeId) {
      const existingEmployeeId = await this.userRepository.findOne({
        where: { employeeId: createUserDto.employeeId },
      });
      if (existingEmployeeId) {
        throw new ConflictException('Employee ID already exists');
      }
    }

    // Verify role exists
    const role = await this.roleRepository.findOne({
      where: { id: createUserDto.roleId },
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    // Generate employeeId if not provided
    let employeeId = createUserDto.employeeId;
    if (!employeeId) {
      employeeId = await generateFormattedNumber(
        'EMP',
        this.userRepository,
        'employeeId',
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // Create user
    const user = this.userRepository.create({
      ...createUserDto,
      employeeId,
      password: hashedPassword,
    });

    return this.userRepository.save(user);
  }

  /**
   * Get all users with filters and pagination
   */
  async findAll(filterDto: UserFilterDto): Promise<PaginatedResponse<User>> {
    const { page, limit, status, roleId, department, search } = filterDto;
    const { skip, take } = getPaginationParams(page, limit);

    const where: FindOptionsWhere<User> = {};

    // Apply filters
    if (status) {
      where.status = status;
    }

    if (roleId) {
      where.roleId = roleId;
    }

    if (department) {
      where.department = department;
    }

    // Build query
    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role');

    // Apply where conditions
    if (Object.keys(where).length > 0) {
      queryBuilder.where(where);
    }

    // Apply search
    if (search) {
      queryBuilder.andWhere(
        '(user.firstName LIKE :search OR user.lastName LIKE :search OR user.email LIKE :search OR user.employeeId LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Apply pagination
    queryBuilder.skip(skip).take(take);

    // Order by creation date (newest first)
    queryBuilder.orderBy('user.createdAt', 'DESC');

    const [users, total] = await queryBuilder.getManyAndCount();

    return createPaginatedResponse(users, total, page ?? 1, limit ?? 10);
  }

  /**
   * Get user by ID with role relation
   */
  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['role'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  /**
   * Get user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      relations: ['role'],
    });
  }

  /**
   * Update user (except password)
   */
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    // Check if email is being changed and is unique
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingEmail = await this.userRepository.findOne({
        where: { email: updateUserDto.email },
      });
      if (existingEmail) {
        throw new ConflictException('Email already exists');
      }
    }

    // Check if phone is being changed and is unique
    if (updateUserDto.phone && updateUserDto.phone !== user.phone) {
      const existingPhone = await this.userRepository.findOne({
        where: { phone: updateUserDto.phone },
      });
      if (existingPhone) {
        throw new ConflictException('Phone number already exists');
      }
    }

    // Check if employeeId is being changed and is unique
    if (
      updateUserDto.employeeId &&
      updateUserDto.employeeId !== user.employeeId
    ) {
      const existingEmployeeId = await this.userRepository.findOne({
        where: { employeeId: updateUserDto.employeeId },
      });
      if (existingEmployeeId) {
        throw new ConflictException('Employee ID already exists');
      }
    }

    // Verify role exists if roleId is being changed
    if (updateUserDto.roleId && updateUserDto.roleId !== user.roleId) {
      const role = await this.roleRepository.findOne({
        where: { id: updateUserDto.roleId },
      });
      if (!role) {
        throw new NotFoundException('Role not found');
      }
    }

    // Update user
    Object.assign(user, updateUserDto);
    return this.userRepository.save(user);
  }

  /**
   * Update user's own profile
   */
  async updateProfile(
    userId: string,
    updateProfileDto: UpdateProfileDto,
  ): Promise<User> {
    const user = await this.findOne(userId);

    // Check if phone is being changed and is unique
    if (updateProfileDto.phone && updateProfileDto.phone !== user.phone) {
      const existingPhone = await this.userRepository.findOne({
        where: { phone: updateProfileDto.phone },
      });
      if (existingPhone) {
        throw new ConflictException('Phone number already exists');
      }
    }

    // Update profile fields
    Object.assign(user, updateProfileDto);
    return this.userRepository.save(user);
  }

  /**
   * Soft delete user
   */
  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.softRemove(user);
  }

  /**
   * Update user status
   */
  async updateStatus(id: string, status: UserStatus): Promise<User> {
    const user = await this.findOne(id);

    if (!Object.values(UserStatus).includes(status)) {
      throw new BadRequestException('Invalid status value');
    }

    user.status = status;
    return this.userRepository.save(user);
  }

  /**
   * Reset login attempts and unlock account
   */
  async resetLoginAttempts(id: string): Promise<User> {
    const user = await this.findOne(id);

    user.loginAttempts = 0;
    user.lockedUntil = null;

    return this.userRepository.save(user);
  }
}
