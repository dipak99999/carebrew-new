import { SetMetadata } from '@nestjs/common';

/**
 * Decorator to specify required roles for a route
 * Usage: @Roles('admin', 'doctor')
 */
export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
