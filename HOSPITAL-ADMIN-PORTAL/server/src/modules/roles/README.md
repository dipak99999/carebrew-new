# Roles Module - RBAC (Role-Based Access Control)

This module implements a complete Role-Based Access Control system for the Hospital Admin Portal.

## Overview

The Roles module provides comprehensive functionality for managing roles and permissions in the hospital administration system. It allows administrators to create custom roles, define granular permissions, and assign permissions to roles.

## Features

- **Role Management**: Create, read, update, and delete roles
- **Permission Management**: Define granular permissions for different resources and actions
- **Role-Permission Assignment**: Assign multiple permissions to roles
- **System Roles Protection**: Prevent deletion of critical system roles
- **Permission Categories**: Organize permissions by category (clinical, administrative, financial, compliance)
- **Auto-Generated Permission Codes**: Automatically generate permission codes from resource.action
- **Pagination Support**: Efficient data retrieval with pagination
- **Soft Delete**: Entities are soft-deleted for data integrity

## Entities

### Role (`entities/role.entity.ts`)
- `id`: UUID (Primary Key)
- `name`: Unique role identifier (lowercase, no spaces)
- `displayName`: Human-readable role name
- `description`: Role description and responsibilities
- `isSystemRole`: Flag to protect system roles from deletion
- `level`: Hierarchy level (1 = highest)
- `rolePermissions`: Relation to RolePermission
- Timestamps: `createdAt`, `updatedAt`, `deletedAt`

### Permission (`entities/permission.entity.ts`)
- `id`: UUID (Primary Key)
- `resource`: Resource name (e.g., patients, treatments)
- `action`: Action name (e.g., create, read, update, delete)
- `code`: Unique permission code (format: resource.action)
- `description`: Permission description
- `category`: Permission category (clinical, administrative, financial, compliance)
- `rolePermissions`: Relation to RolePermission
- Timestamps: `createdAt`, `updatedAt`, `deletedAt`

### RolePermission (`entities/role-permission.entity.ts`)
- `id`: UUID (Primary Key)
- `roleId`: Foreign key to Role
- `permissionId`: Foreign key to Permission
- Relations to Role and Permission
- Timestamps: `createdAt`, `updatedAt`, `deletedAt`

## DTOs

### CreateRoleDto
```typescript
{
  name: string;           // Required, max 50 chars
  displayName: string;    // Required, max 100 chars
  description?: string;   // Optional
  level?: number;         // Optional, default: 1, min: 1
}
```

### UpdateRoleDto
Partial version of CreateRoleDto (all fields optional)

### CreatePermissionDto
```typescript
{
  resource: string;       // Required, max 100 chars
  action: string;         // Required, max 50 chars
  code?: string;          // Optional, auto-generated if not provided
  description?: string;   // Optional
  category?: string;      // Optional (clinical, administrative, financial, compliance)
}
```

### AssignPermissionsDto
```typescript
{
  roleId: string;         // UUID
  permissionIds: string[]; // Array of UUIDs, min 1
}
```

## API Endpoints

### Roles Endpoints

#### `POST /roles`
Create a new role (Admin only)
- **Body**: CreateRoleDto
- **Response**: Created role object
- **Status Codes**: 201 (Created), 409 (Conflict), 401 (Unauthorized)

#### `GET /roles?page=1&limit=10`
Get all roles with pagination
- **Query Params**:
  - `page` (optional, default: 1)
  - `limit` (optional, default: 10)
- **Response**: Paginated roles list
- **Status Codes**: 200 (OK), 401 (Unauthorized)

#### `GET /roles/all`
Get all roles without pagination
- **Response**: Array of all roles
- **Status Codes**: 200 (OK), 401 (Unauthorized)

#### `GET /roles/:id`
Get a role with its permissions
- **Params**: `id` (UUID)
- **Response**: Role object with permissions array
- **Status Codes**: 200 (OK), 404 (Not Found), 401 (Unauthorized)

#### `PUT /roles/:id`
Update a role (Admin only)
- **Params**: `id` (UUID)
- **Body**: UpdateRoleDto
- **Response**: Updated role object
- **Status Codes**: 200 (OK), 404 (Not Found), 400 (Bad Request), 409 (Conflict), 401 (Unauthorized)

#### `DELETE /roles/:id`
Delete a role (Admin only, cannot delete system roles)
- **Params**: `id` (UUID)
- **Response**: No content
- **Status Codes**: 204 (No Content), 404 (Not Found), 400 (Bad Request), 401 (Unauthorized)

#### `POST /roles/:id/permissions`
Assign permissions to a role (Admin only)
- **Params**: `id` (UUID)
- **Body**: AssignPermissionsDto
- **Response**: Success message
- **Status Codes**: 200 (OK), 404 (Not Found), 401 (Unauthorized)

#### `DELETE /roles/:id/permissions/:permissionId`
Remove a permission from a role (Admin only)
- **Params**:
  - `id` (UUID - Role ID)
  - `permissionId` (UUID - Permission ID)
- **Response**: No content
- **Status Codes**: 204 (No Content), 404 (Not Found), 401 (Unauthorized)

#### `GET /roles/:id/permissions`
Get all permissions for a role
- **Params**: `id` (UUID)
- **Response**: Array of permission objects
- **Status Codes**: 200 (OK), 404 (Not Found), 401 (Unauthorized)

### Permissions Endpoints

#### `POST /permissions`
Create a new permission (Admin only)
- **Body**: CreatePermissionDto
- **Response**: Created permission object
- **Status Codes**: 201 (Created), 409 (Conflict), 401 (Unauthorized)

#### `POST /permissions/bulk`
Create multiple permissions at once (Admin only)
- **Body**: Array of CreatePermissionDto
- **Response**: Array of created permission objects
- **Status Codes**: 201 (Created), 401 (Unauthorized)

#### `GET /permissions?page=1&limit=10`
Get all permissions with optional pagination
- **Query Params**:
  - `page` (optional)
  - `limit` (optional)
- **Response**: Permissions list (paginated if params provided)
- **Status Codes**: 200 (OK), 401 (Unauthorized)

#### `GET /permissions/all`
Get all permissions without pagination
- **Response**: Array of all permissions
- **Status Codes**: 200 (OK), 401 (Unauthorized)

#### `GET /permissions/categories`
Get permissions grouped by category
- **Response**: Object with categories as keys and permission arrays as values
- **Status Codes**: 200 (OK), 401 (Unauthorized)

#### `GET /permissions/category/:category`
Get permissions for a specific category
- **Params**: `category` (string)
- **Response**: Array of permission objects
- **Status Codes**: 200 (OK), 401 (Unauthorized)

#### `GET /permissions/resource/:resource`
Get permissions for a specific resource
- **Params**: `resource` (string)
- **Response**: Array of permission objects
- **Status Codes**: 200 (OK), 401 (Unauthorized)

#### `GET /permissions/code/:code`
Get a permission by its code
- **Params**: `code` (string, e.g., "patients.create")
- **Response**: Permission object
- **Status Codes**: 200 (OK), 404 (Not Found), 401 (Unauthorized)

#### `GET /permissions/:id`
Get a permission by ID
- **Params**: `id` (UUID)
- **Response**: Permission object
- **Status Codes**: 200 (OK), 404 (Not Found), 401 (Unauthorized)

#### `DELETE /permissions/:id`
Delete a permission (Admin only)
- **Params**: `id` (UUID)
- **Response**: No content
- **Status Codes**: 204 (No Content), 404 (Not Found), 401 (Unauthorized)

## Services

### RolesService

**Methods:**
- `create(createRoleDto)` - Create a new role
- `findAll(page, limit)` - Get all roles with pagination
- `findAllRoles()` - Get all roles without pagination
- `findOne(id)` - Get a role by ID
- `findOneWithPermissions(id)` - Get a role with its permissions
- `update(id, updateRoleDto)` - Update a role
- `remove(id)` - Delete a role (soft delete)
- `assignPermissions(roleId, permissionIds)` - Assign permissions to a role
- `removePermission(roleId, permissionId)` - Remove a permission from a role
- `getRolePermissions(roleId)` - Get all permissions for a role
- `hasPermission(roleId, permissionCode)` - Check if a role has a specific permission

### PermissionsService

**Methods:**
- `create(createPermissionDto)` - Create a new permission
- `findAll(page?, limit?)` - Get all permissions with optional pagination
- `findAllPermissions()` - Get all permissions without pagination
- `findOne(id)` - Get a permission by ID
- `findByCategory()` - Get permissions grouped by category
- `findByCategoryName(category)` - Get permissions for a specific category
- `findByResource(resource)` - Get permissions for a specific resource
- `findByCode(code)` - Get a permission by its code
- `remove(id)` - Delete a permission (soft delete)
- `createBulk(createPermissionDtos)` - Create multiple permissions at once

## Error Handling

The module includes comprehensive error handling:

- **NotFoundException**: Thrown when a role or permission is not found
- **ConflictException**: Thrown when trying to create a duplicate role name or permission code
- **BadRequestException**: Thrown when trying to perform invalid operations (e.g., deleting system roles, modifying system role names)

## Validation

All DTOs use class-validator decorators:
- `@IsString()`, `@IsNotEmpty()`, `@IsOptional()`
- `@IsInt()`, `@Min()`, `@IsArray()`, `@ArrayMinSize()`
- `@IsUUID()`, `@MaxLength()`
- `@Matches()` - For permission code pattern validation

## Integration

### Import the Module

In your `app.module.ts`:

```typescript
import { RolesModule } from './modules/roles/roles.module';

@Module({
  imports: [
    // ... other imports
    RolesModule,
  ],
})
export class AppModule {}
```

### Use the Services

The services are exported and can be used in other modules:

```typescript
import { RolesService, PermissionsService } from './modules/roles';

@Injectable()
export class SomeOtherService {
  constructor(
    private readonly rolesService: RolesService,
    private readonly permissionsService: PermissionsService,
  ) {}

  async checkUserPermission(userId: string, permissionCode: string) {
    // Implementation
  }
}
```

## Example Permission Codes

- `patients.create` - Create patient records
- `patients.read` - View patient records
- `patients.update` - Update patient records
- `patients.delete` - Delete patient records
- `treatments.create` - Create treatment records
- `treatments.approve` - Approve treatments
- `invoices.create` - Create invoices
- `invoices.approve` - Approve invoices
- `users.manage` - Manage user accounts
- `reports.generate` - Generate reports

## Example Categories

- `clinical` - Clinical operations (patients, treatments, diagnoses)
- `administrative` - Administrative tasks (scheduling, users, settings)
- `financial` - Financial operations (invoices, payments, billing)
- `compliance` - Compliance and audit (reports, logs, compliance checks)

## Security Considerations

1. **System Roles Protection**: Roles with `isSystemRole: true` cannot be deleted
2. **System Role Name Protection**: System role names cannot be modified
3. **Soft Delete**: All deletions are soft deletes to maintain data integrity
4. **Permission Code Validation**: Permission codes must follow the pattern `resource.action`
5. **Duplicate Prevention**: Prevents duplicate role names and permission codes
6. **Bearer Authentication**: All endpoints require authentication (indicated by `@ApiBearerAuth()`)

## Testing

Use the Swagger documentation at `/api` to test all endpoints. The documentation includes:
- Complete endpoint descriptions
- Request/response schemas
- Example values
- Status code documentation

## Database Migrations

Ensure you run migrations to create the necessary tables:
- `roles`
- `permissions`
- `role_permissions`

All tables include soft delete support via the `deletedAt` column.
