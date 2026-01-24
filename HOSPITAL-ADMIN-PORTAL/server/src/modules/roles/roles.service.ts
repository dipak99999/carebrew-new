import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity';
import { RolePermission } from './entities/role-permission.entity';
import { Permission } from './entities/permission.entity';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(RolePermission)
    private readonly rolePermissionRepository: Repository<RolePermission>,
    @InjectRepository(Permission)
    private readonly permissionRepository: Repository<Permission>,
  ) {}

  /**
   * Create a new role
   */
  async create(createRoleDto: CreateRoleDto): Promise<Role> {
    // Check if role with same name already exists
    const existingRole = await this.roleRepository.findOne({
      where: { name: createRoleDto.name },
    });

    if (existingRole) {
      throw new ConflictException(
        `Role with name '${createRoleDto.name}' already exists`,
      );
    }

    const role = this.roleRepository.create({
      ...createRoleDto,
      level: createRoleDto.level ?? 1,
    });

    return await this.roleRepository.save(role);
  }

  /**
   * Get all roles with pagination
   */
  async findAll(page: number = 1, limit: number = 10): Promise<{
    data: Role[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const [data, total] = await this.roleRepository.findAndCount({
      skip,
      take: limit,
      order: { level: 'ASC', name: 'ASC' },
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get all roles without pagination (for dropdowns, etc.)
   */
  async findAllRoles(): Promise<Role[]> {
    return await this.roleRepository.find({
      order: { level: 'ASC', name: 'ASC' },
    });
  }

  /**
   * Get a role by ID
   */
  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({
      where: { id },
    });

    if (!role) {
      throw new NotFoundException(`Role with ID '${id}' not found`);
    }

    return role;
  }

  /**
   * Get a role with its permissions
   */
  async findOneWithPermissions(id: string): Promise<Role & { permissions: Permission[] }> {
    const role = await this.roleRepository.findOne({
      where: { id },
    });

    if (!role) {
      throw new NotFoundException(`Role with ID '${id}' not found`);
    }

    // Get role permissions with permission details
    const rolePermissions = await this.rolePermissionRepository.find({
      where: { roleId: id },
      relations: ['permission'],
    });

    const permissions = rolePermissions.map((rp) => rp.permission);

    return {
      ...role,
      permissions,
    };
  }

  /**
   * Update a role
   */
  async update(id: string, updateRoleDto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);

    // Prevent updating system roles' name
    if (role.isSystemRole && updateRoleDto.name && updateRoleDto.name !== role.name) {
      throw new BadRequestException('Cannot modify name of system roles');
    }

    // Check if new name conflicts with existing role
    if (updateRoleDto.name && updateRoleDto.name !== role.name) {
      const existingRole = await this.roleRepository.findOne({
        where: { name: updateRoleDto.name },
      });

      if (existingRole) {
        throw new ConflictException(
          `Role with name '${updateRoleDto.name}' already exists`,
        );
      }
    }

    Object.assign(role, updateRoleDto);
    return await this.roleRepository.save(role);
  }

  /**
   * Delete a role
   */
  async remove(id: string): Promise<void> {
    const role = await this.findOne(id);

    if (role.isSystemRole) {
      throw new BadRequestException(
        'Cannot delete system roles. System roles are protected.',
      );
    }

    await this.roleRepository.softRemove(role);
  }

  /**
   * Assign permissions to a role
   */
  async assignPermissions(
    roleId: string,
    permissionIds: string[],
  ): Promise<void> {
    // Verify role exists
    await this.findOne(roleId);

    // Verify all permissions exist
    const permissions = await this.permissionRepository.findByIds(permissionIds);

    if (permissions.length !== permissionIds.length) {
      const foundIds = permissions.map((p) => p.id);
      const missingIds = permissionIds.filter((id) => !foundIds.includes(id));
      throw new NotFoundException(
        `Permissions with IDs [${missingIds.join(', ')}] not found`,
      );
    }

    // Get existing role permissions
    const existingRolePermissions = await this.rolePermissionRepository.find({
      where: { roleId },
    });

    const existingPermissionIds = existingRolePermissions.map(
      (rp) => rp.permissionId,
    );

    // Filter out permissions that are already assigned
    const newPermissionIds = permissionIds.filter(
      (id) => !existingPermissionIds.includes(id),
    );

    if (newPermissionIds.length === 0) {
      return; // All permissions already assigned
    }

    // Create new role-permission associations
    const rolePermissions = newPermissionIds.map((permissionId) =>
      this.rolePermissionRepository.create({
        roleId,
        permissionId,
      }),
    );

    await this.rolePermissionRepository.save(rolePermissions);
  }

  /**
   * Remove a permission from a role
   */
  async removePermission(roleId: string, permissionId: string): Promise<void> {
    // Verify role exists
    await this.findOne(roleId);

    // Find the role-permission association
    const rolePermission = await this.rolePermissionRepository.findOne({
      where: { roleId, permissionId },
    });

    if (!rolePermission) {
      throw new NotFoundException(
        `Permission '${permissionId}' is not assigned to role '${roleId}'`,
      );
    }

    await this.rolePermissionRepository.remove(rolePermission);
  }

  /**
   * Get all permissions for a role
   */
  async getRolePermissions(roleId: string): Promise<Permission[]> {
    // Verify role exists
    await this.findOne(roleId);

    const rolePermissions = await this.rolePermissionRepository.find({
      where: { roleId },
      relations: ['permission'],
    });

    return rolePermissions.map((rp) => rp.permission);
  }

  /**
   * Check if a role has a specific permission
   */
  async hasPermission(roleId: string, permissionCode: string): Promise<boolean> {
    const rolePermission = await this.rolePermissionRepository
      .createQueryBuilder('rp')
      .innerJoin('rp.permission', 'permission')
      .where('rp.roleId = :roleId', { roleId })
      .andWhere('permission.code = :permissionCode', { permissionCode })
      .getOne();

    return !!rolePermission;
  }
}
