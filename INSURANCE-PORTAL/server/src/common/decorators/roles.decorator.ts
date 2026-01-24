import { SetMetadata } from '@nestjs/common';

export type UserRole =
  | 'admin'
  | 'claims_reviewer'
  | 'analyst'
  | 'compliance_officer'
  | 'payment_processor';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
