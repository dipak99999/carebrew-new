/**
 * JWT Payload Interface
 * Defines the structure of the JWT token payload
 */
export interface JwtPayload {
  sub: string; // User ID
  email: string;
  roleId: string;
  roleName: string;
  permissions: string[]; // Array of permission codes
  hospitalId?: string;
  iat?: number; // Issued at
  exp?: number; // Expiration
}
