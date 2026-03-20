import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permission } from './entities/permission.entity';
import { CreatePermissionDto } from './dto/create-permission.dto';

@Injectable()
export class PermissionsService {
  constructor(
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  /**
   * Create a new permission
   * Automatically generates code from resource.action if not provided
   */
  async create(createPermissionDto: CreatePermissionDto): Promise<Permission> {
    // Generate code if not provided
    const code =
      createPermissionDto.code ||
      `${createPermissionDto.resource}.${createPermissionDto.action}`;

    // Check if permission with same code already exists
    const existingPermission = await this.permissionRepository.findOne({
      where: { code },
    });

    if (existingPermission) {
      throw new ConflictException(
        `Permission with code '${code}' already exists`,
      );
    }

    // Check if permission with same resource and action already exists
    const existingResourceAction = await this.permissionRepository.findOne({
      where: {
        resource: createPermissionDto.resource,
        action: createPermissionDto.action,
      },
    });

    if (existingResourceAction) {
      throw new ConflictException(
        `Permission with resource '${createPermissionDto.resource}' and action '${createPermissionDto.action}' already exists`,
      );
    }

    const permission = this.permissionRepository.create({
      ...createPermissionDto,
      code,
    });

    return await this.permissionRepository.save(permission);
  }

  /**
   * Get all permissions with pagination
   */
  async findAll(page?: number, limit?: number): Promise<{
    data: Permission[];
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  }> {
    if (page && limit) {
      const skip = (page - 1) * limit;

      const [data, total] = await this.permissionRepository.findAndCount({
        skip,
        take: limit,
        order: { category: 'ASC', resource: 'ASC', action: 'ASC' },
      });

      return {
        data,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    }

    // Return all permissions without pagination
    const data = await this.permissionRepository.find({
      order: { category: 'ASC', resource: 'ASC', action: 'ASC' },
    });

    return { data };
  }

  /**
   * Get all permissions without pagination
   */
  async findAllPermissions(): Promise<Permission[]> {
    return await this.permissionRepository.find({
      order: { category: 'ASC', resource: 'ASC', action: 'ASC' },
    });
  }

  /**
   * Get a permission by ID
   */
  async findOne(id: string): Promise<Permission> {
    const permission = await this.permissionRepository.findOne({
      where: { id },
    });

    if (!permission) {
      throw new NotFoundException(`Permission with ID '${id}' not found`);
    }

    return permission;
  }

  /**
   * Get permissions grouped by category
   */
  async findByCategory(): Promise<{
    [category: string]: Permission[];
  }> {
    const permissions = await this.permissionRepository.find({
      order: { category: 'ASC', resource: 'ASC', action: 'ASC' },
    });

    const grouped: { [category: string]: Permission[] } = {};

    permissions.forEach((permission) => {
      const category = permission.category || 'uncategorized';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(permission);
    });

    return grouped;
  }

  /**
   * Get permissions by specific category
   */
  async findByCategoryName(category: string): Promise<Permission[]> {
    return await this.permissionRepository.find({
      where: { category },
      order: { resource: 'ASC', action: 'ASC' },
    });
  }

  /**
   * Get permissions by resource
   */
  async findByResource(resource: string): Promise<Permission[]> {
    return await this.permissionRepository.find({
      where: { resource },
      order: { action: 'ASC' },
    });
  }

  /**
   * Get a permission by code
   */
  async findByCode(code: string): Promise<Permission> {
    const permission = await this.permissionRepository.findOne({
      where: { code },
    });

    if (!permission) {
      throw new NotFoundException(`Permission with code '${code}' not found`);
    }

    return permission;
  }

  /**
   * Delete a permission
   */
  async remove(id: string): Promise<void> {
    const permission = await this.findOne(id);
    await this.permissionRepository.softRemove(permission);
  }

  /**
   * Bulk create permissions
   */
  async createBulk(
    createPermissionDtos: CreatePermissionDto[],
  ): Promise<Permission[]> {
    const permissions: Permission[] = [];

    for (const dto of createPermissionDtos) {
      try {
        const permission = await this.create(dto);
        permissions.push(permission);
      } catch (error) {
        // Skip duplicates but log them
        if (error instanceof ConflictException) {
          console.warn(`Skipping duplicate permission: ${dto.code}`);
        } else {
          throw error;
        }
      }
    }

    return permissions;
  }
}
