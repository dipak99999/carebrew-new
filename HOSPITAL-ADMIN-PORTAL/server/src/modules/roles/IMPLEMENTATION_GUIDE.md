# RBAC Implementation Guide

This guide explains how to implement and use the Roles module in your Hospital Admin Portal.

## Table of Contents

1. [Setup](#setup)
2. [Creating Guards](#creating-guards)
3. [Creating Decorators](#creating-decorators)
4. [Using RBAC in Controllers](#using-rbac-in-controllers)
5. [Database Seeding](#database-seeding)
6. [Testing](#testing)

## Setup

### 1. Register the Module

Add the RolesModule to your `app.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesModule } from './modules/roles/roles.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      // ... your database config
    }),
    RolesModule,
    // ... other modules
  ],
})
export class AppModule {}
```

### 2. Run Migrations

Ensure your database has the necessary tables by running migrations or letting TypeORM sync:

```typescript
// In your TypeORM config
{
  synchronize: true, // Only for development
  entities: ['dist/**/*.entity.js'],
}
```

### 3. Seed Initial Data

Create a seeding script or command to populate initial roles and permissions:

```typescript
// src/commands/seed-rbac.command.ts
import { Injectable } from '@nestjs/common';
import { RolesService } from './modules/roles/roles.service';
import { PermissionsService } from './modules/roles/permissions.service';
import { seedRolesAndPermissions } from './modules/roles/seeds/roles-permissions.seed';

@Injectable()
export class SeedRbacCommand {
  constructor(
    private readonly rolesService: RolesService,
    private readonly permissionsService: PermissionsService,
  ) {}

  async execute() {
    await seedRolesAndPermissions(this.rolesService, this.permissionsService);
  }
}
```

## Creating Guards

### Permission Guard

Create a guard to check if a user has specific permissions:

```typescript
// src/common/guards/permissions.guard.ts
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesService } from '../../modules/roles/roles.service';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private rolesService: RolesService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      'permissions',
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.roleId) {
      return false;
    }

    // Check if user's role has all required permissions
    for (const permission of requiredPermissions) {
      const hasPermission = await this.rolesService.hasPermission(
        user.roleId,
        permission,
      );
      if (!hasPermission) {
        return false;
      }
    }

    return true;
  }
}
```

### Role Guard

Create a guard to check if a user has specific roles:

```typescript
// src/common/guards/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.role) {
      return false;
    }

    return requiredRoles.includes(user.role.name);
  }
}
```

## Creating Decorators

### Permissions Decorator

```typescript
// src/common/decorators/permissions.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata('permissions', permissions);
```

### Roles Decorator

```typescript
// src/common/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const RequireRoles = (...roles: string[]) => SetMetadata('roles', roles);
```

### Current User Decorator

```typescript
// src/common/decorators/current-user.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
```

## Using RBAC in Controllers

### Example: Patient Controller

```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { RequireRoles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Patients')
@ApiBearerAuth()
@Controller('patients')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PatientsController {
  // Anyone authenticated can view patients (if they have permission)
  @Get()
  @RequirePermissions('patients.read')
  async findAll() {
    // Implementation
  }

  // Only users with create permission can create patients
  @Post()
  @RequirePermissions('patients.create')
  async create(@Body() createPatientDto: any) {
    // Implementation
  }

  // Multiple permissions required (user must have ALL)
  @Post(':id/approve')
  @RequirePermissions('patients.read', 'patients.update', 'treatments.approve')
  async approvePatient(@Param('id') id: string) {
    // Implementation
  }

  // Role-based access
  @Post('admin-only')
  @UseGuards(RolesGuard)
  @RequireRoles('admin', 'super_admin')
  async adminOnlyAction() {
    // Implementation
  }

  // Get current user info
  @Get('me')
  async getCurrentUser(@CurrentUser() user: any) {
    return user;
  }
}
```

### Global Guards

You can also apply guards globally in `main.ts`:

```typescript
// src/main.ts
import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { RolesService } from './modules/roles/roles.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Get services
  const reflector = app.get(Reflector);
  const rolesService = app.get(RolesService);

  // Apply global guards
  app.useGlobalGuards(new PermissionsGuard(reflector, rolesService));

  await app.listen(3000);
}
bootstrap();
```

## Database Seeding

### Option 1: Using a Script

Create a seeding script:

```typescript
// src/scripts/seed.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { RolesService } from '../modules/roles/roles.service';
import { PermissionsService } from '../modules/roles/permissions.service';
import { seedRolesAndPermissions } from '../modules/roles/seeds/roles-permissions.seed';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);

  const rolesService = app.get(RolesService);
  const permissionsService = app.get(PermissionsService);

  await seedRolesAndPermissions(rolesService, permissionsService);

  await app.close();
  process.exit(0);
}

seed();
```

Add to `package.json`:

```json
{
  "scripts": {
    "seed:rbac": "ts-node src/scripts/seed.ts"
  }
}
```

Run with:

```bash
npm run seed:rbac
```

### Option 2: Using a CLI Command

If using NestJS CLI:

```typescript
// src/commands/seed-rbac.command.ts
import { Command } from 'nestjs-command';
import { Injectable } from '@nestjs/common';
import { RolesService } from '../modules/roles/roles.service';
import { PermissionsService } from '../modules/roles/permissions.service';
import { seedRolesAndPermissions } from '../modules/roles/seeds/roles-permissions.seed';

@Injectable()
export class SeedRbacCommand {
  constructor(
    private readonly rolesService: RolesService,
    private readonly permissionsService: PermissionsService,
  ) {}

  @Command({
    command: 'seed:rbac',
    describe: 'Seed roles and permissions',
  })
  async execute() {
    await seedRolesAndPermissions(this.rolesService, this.permissionsService);
  }
}
```

## Testing

### Unit Tests

Example unit test for RolesService:

```typescript
// roles.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { RolesService } from './roles.service';
import { Role } from './entities/role.entity';
import { RolePermission } from './entities/role-permission.entity';
import { Permission } from './entities/permission.entity';

describe('RolesService', () => {
  let service: RolesService;

  const mockRoleRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesService,
        {
          provide: getRepositoryToken(Role),
          useValue: mockRoleRepository,
        },
        {
          provide: getRepositoryToken(RolePermission),
          useValue: {},
        },
        {
          provide: getRepositoryToken(Permission),
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<RolesService>(RolesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new role', async () => {
      const createRoleDto = {
        name: 'test_role',
        displayName: 'Test Role',
        description: 'Test description',
        level: 1,
      };

      mockRoleRepository.findOne.mockResolvedValue(null);
      mockRoleRepository.create.mockReturnValue(createRoleDto);
      mockRoleRepository.save.mockResolvedValue(createRoleDto);

      const result = await service.create(createRoleDto);

      expect(result).toEqual(createRoleDto);
      expect(mockRoleRepository.save).toHaveBeenCalled();
    });
  });
});
```

### Integration Tests

Example integration test:

```typescript
// roles.controller.spec.ts (e2e)
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../app.module';

describe('RolesController (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Get auth token
    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@test.com', password: 'password' });

    authToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it('/roles (GET)', () => {
    return request(app.getHttpServer())
      .get('/roles')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200)
      .expect((res) => {
        expect(res.body.data).toBeDefined();
        expect(Array.isArray(res.body.data)).toBe(true);
      });
  });

  it('/roles (POST)', () => {
    return request(app.getHttpServer())
      .post('/roles')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'test_role',
        displayName: 'Test Role',
        description: 'Test',
        level: 1,
      })
      .expect(201)
      .expect((res) => {
        expect(res.body.name).toBe('test_role');
      });
  });
});
```

## Best Practices

1. **Always use permissions over roles** when possible for fine-grained control
2. **Mark system-critical roles** with `isSystemRole: true`
3. **Use descriptive permission names** following the `resource.action` pattern
4. **Group permissions by category** for better organization
5. **Test permission checks** thoroughly in both unit and integration tests
6. **Document all custom permissions** in your API documentation
7. **Use decorators** for cleaner, more readable code
8. **Cache permission checks** for better performance in high-traffic scenarios
9. **Audit permission changes** by logging who creates/modifies roles and permissions
10. **Regular review** of roles and permissions to ensure they match current requirements

## Common Patterns

### Check Multiple Permissions (OR logic)

```typescript
@Get('sensitive-data')
async getSensitiveData(@CurrentUser() user: any) {
  const hasPermission =
    await this.rolesService.hasPermission(user.roleId, 'data.read') ||
    await this.rolesService.hasPermission(user.roleId, 'admin.access');

  if (!hasPermission) {
    throw new ForbiddenException('Insufficient permissions');
  }

  // Return data
}
```

### Dynamic Permission Checking

```typescript
async checkAccess(user: any, resource: string, action: string): Promise<boolean> {
  const permissionCode = `${resource}.${action}`;
  return await this.rolesService.hasPermission(user.roleId, permissionCode);
}
```

### Permission-Based UI Rendering

Return user permissions with user data:

```typescript
@Get('me')
async getCurrentUser(@CurrentUser() user: any) {
  const permissions = await this.rolesService.getRolePermissions(user.roleId);

  return {
    ...user,
    permissions: permissions.map(p => p.code),
  };
}
```

Frontend can then check:

```typescript
const canCreatePatient = user.permissions.includes('patients.create');
```

## Troubleshooting

### Guard Not Working

Ensure guards are applied in the correct order:

```typescript
@UseGuards(JwtAuthGuard, PermissionsGuard) // JWT first, then permissions
```

### Permissions Not Found

Check that permissions are seeded and codes match exactly:

```typescript
await this.rolesService.hasPermission(roleId, 'patients.create'); // Exact match
```

### Circular Dependencies

If you encounter circular dependency issues, use `forwardRef()`:

```typescript
@Module({
  imports: [forwardRef(() => RolesModule)],
})
```

## Next Steps

1. Implement authentication (JWT) if not already done
2. Create guards and decorators
3. Seed initial roles and permissions
4. Apply guards to your controllers
5. Test thoroughly
6. Document custom permissions in Swagger
7. Implement permission caching for performance
8. Add audit logging for permission changes
