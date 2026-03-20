# Doctors Module Integration Guide

## Prerequisites

Ensure the following modules/entities are available:

- ✅ `User` entity from `modules/users`
- ✅ `Hospital` entity from `modules/settings`
- ✅ `Patient` entity from `modules/patients`
- ✅ `Role` entity from `modules/roles`
- ✅ `JwtAuthGuard` in `common/guards`
- ✅ `PermissionsGuard` in `common/guards`
- ✅ `RequirePermissions` decorator in `common/decorators`
- ✅ `BaseEntity` in `common/entities`

## Integration Steps

### 1. Register Module in App Module

Add `DoctorsModule` to the main application module:

```typescript
// src/app.module.ts
import { DoctorsModule } from './modules/doctors';

@Module({
  imports: [
    // ... other modules
    DoctorsModule,
  ],
})
export class AppModule {}
```

### 2. Database Migration

Run database migration to create the `doctors` table:

```bash
# Generate migration (if using migrations)
npm run migration:generate -- -n CreateDoctorsTable

# Run migration
npm run migration:run
```

**Or** if using synchronize in development:
```typescript
// ormconfig or typeorm config
synchronize: true // Only in development
```

### 3. Seed Permissions

Add the following permissions to your permissions seeder:

```sql
INSERT INTO permissions (name, description, module, action) VALUES
  ('doctors.create', 'Create new doctors', 'doctors', 'create'),
  ('doctors.read', 'View doctors', 'doctors', 'read'),
  ('doctors.update', 'Update doctors', 'doctors', 'update'),
  ('doctors.delete', 'Delete doctors', 'doctors', 'delete'),
  ('doctors.verify', 'Verify doctor credentials', 'doctors', 'verify');
```

Or programmatically:

```typescript
const permissions = [
  { name: 'doctors.create', description: 'Create new doctors', module: 'doctors', action: 'create' },
  { name: 'doctors.read', description: 'View doctors', module: 'doctors', action: 'read' },
  { name: 'doctors.update', description: 'Update doctors', module: 'doctors', action: 'update' },
  { name: 'doctors.delete', description: 'Delete doctors', module: 'doctors', action: 'delete' },
  { name: 'doctors.verify', description: 'Verify doctor credentials', module: 'doctors', action: 'verify' },
];

await permissionRepository.save(permissions);
```

### 4. Assign Permissions to Roles

Assign permissions to appropriate roles:

**Admin Role:**
- All doctor permissions including `doctors.verify`

**Doctor Role:**
- `doctors.read` (own profile)
- `doctors.update` (own profile)

**Staff Role:**
- `doctors.read`
- `doctors.create`
- `doctors.update`

```typescript
// Example: Assign all permissions to admin role
const adminRole = await roleRepository.findOne({ where: { name: 'admin' } });
const doctorPermissions = await permissionRepository.find({
  where: { module: 'doctors' }
});

adminRole.permissions = doctorPermissions;
await roleRepository.save(adminRole);
```

### 5. Update Swagger Configuration

Ensure Swagger is configured to show the Doctors endpoints:

```typescript
// src/main.ts
const config = new DocumentBuilder()
  .setTitle('Hospital Admin Portal API')
  .setDescription('API documentation for Hospital Admin Portal')
  .setVersion('1.0')
  .addTag('Doctors') // Add doctors tag
  .addBearerAuth()
  .build();
```

### 6. Test the Module

Run the application and verify:

```bash
# Start the server
npm run start:dev

# Access Swagger UI
http://localhost:3000/api/docs

# Look for "Doctors" section in Swagger
```

### 7. Create Initial Test Doctor

Use the examples from `doctors.examples.json`:

```bash
# First, create a user
POST /users
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@hospital.com",
  "roleId": "doctor-role-uuid"
}

# Then create doctor profile
POST /doctors
{
  "userId": "user-uuid-from-above",
  "hospitalId": "hospital-uuid",
  "specialization": "Cardiology",
  "licenseNumber": "MD123456",
  "licenseExpiryDate": "2030-12-31",
  "medicalDegree": "MBBS, MD",
  "yearsOfExperience": 10,
  "consultationFee": 150
}

# Verify the doctor (as admin)
POST /doctors/{doctor-id}/verify
{
  "verificationStatus": "verified",
  "verificationNotes": "Credentials verified"
}
```

## Testing Checklist

- [ ] Module imports successfully without errors
- [ ] Database table `doctors` is created
- [ ] All endpoints appear in Swagger documentation
- [ ] Can create a doctor with valid data
- [ ] Cannot create doctor with duplicate license number
- [ ] Cannot create doctor with past license expiry date
- [ ] Can retrieve list of doctors with filters
- [ ] Can get single doctor with relations (user, hospital)
- [ ] Can update doctor information
- [ ] Can verify doctor credentials
- [ ] Cannot delete doctor with active patients
- [ ] Can soft delete doctor without patients
- [ ] Can update doctor availability
- [ ] Can get doctor's patients list
- [ ] Can get doctor statistics
- [ ] Can get list of specializations
- [ ] All permissions are enforced correctly
- [ ] Validation errors return proper 400 responses
- [ ] Not found errors return proper 404 responses
- [ ] Conflict errors return proper 409 responses

## API Testing Examples

### Using cURL

```bash
# Get all doctors
curl -X GET "http://localhost:3000/doctors?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Create doctor
curl -X POST "http://localhost:3000/doctors" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d @doctors.examples.json#createDoctor.request

# Verify doctor
curl -X POST "http://localhost:3000/doctors/{id}/verify" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"verificationStatus": "verified", "verificationNotes": "Verified"}'

# Get doctor statistics
curl -X GET "http://localhost:3000/doctors/{id}/stats" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using Postman/Insomnia

1. Import the API collection
2. Set up environment with:
   - `base_url`: http://localhost:3000
   - `token`: Your JWT token
3. Test each endpoint using examples from `doctors.examples.json`

## Common Integration Issues

### Issue: Module not found errors

**Solution:** Ensure all imports use correct paths:
```typescript
import { User } from '../users/entities/user.entity';
import { Hospital } from '../settings/entities/hospital.entity';
import { Patient } from '../patients/entities/patient.entity';
```

### Issue: Circular dependency warnings

**Solution:** DoctorsModule exports DoctorsService, so other modules can inject it:
```typescript
@Module({
  imports: [DoctorsModule],
})
export class SomeOtherModule {}
```

### Issue: Permissions not working

**Solution:**
1. Ensure PermissionsGuard is registered globally or on routes
2. Verify permissions exist in database
3. Verify user's role has the required permissions
4. Check JWT token contains user with role information

### Issue: Database constraints errors

**Solution:**
1. Ensure foreign keys exist (userId, hospitalId must be valid UUIDs)
2. License numbers must be unique
3. Use transactions for complex operations

## Performance Considerations

### Indexes

The Doctor entity has indexes on:
- `userId` (unique)
- `licenseNumber` (unique)
- `hospitalId`
- `verificationStatus`
- `status`

These optimize common queries. Monitor slow queries and add indexes as needed.

### Pagination

Always use pagination for list endpoints:
```typescript
GET /doctors?page=1&limit=10
```

Default limit is 10, maximum should be configured (e.g., 100).

### Eager Loading

The service uses explicit joins to avoid N+1 queries:
```typescript
.leftJoinAndSelect('doctor.user', 'user')
.leftJoinAndSelect('doctor.hospital', 'hospital')
```

## Security Notes

1. **Authorization**: All endpoints require JWT authentication
2. **Permissions**: Specific permissions required per endpoint
3. **Data Validation**: All inputs validated with class-validator
4. **SQL Injection**: Protected by TypeORM parameterized queries
5. **Soft Deletes**: Data retained for audit purposes
6. **Audit Trail**: Verification tracks who verified and when

## Monitoring & Logging

Consider adding:

1. **Request Logging**: Log all doctor modifications
2. **Performance Metrics**: Track API response times
3. **Error Tracking**: Monitor 400/500 errors
4. **Business Metrics**: Track verification rates, active doctors, etc.

## Next Steps

After integration, consider:

1. **Create appointment scheduling module** that uses doctor availability
2. **Create consultation module** that tracks doctor-patient interactions
3. **Create billing module** that uses consultation fees
4. **Create analytics dashboard** using doctor statistics
5. **Add notification system** for verification status changes
6. **Add audit log** for doctor profile modifications

## Support

For issues or questions:
- Review the README.md for detailed documentation
- Check doctors.examples.json for request/response examples
- Review the code comments in service and controller files
- Check TypeScript types in DTO files for validation rules
