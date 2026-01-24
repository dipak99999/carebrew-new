# Doctors Module

Complete production-ready module for doctor profile management in the CareBrew Doctor Portal.

## Features

### 1. Profile Management
- Get current doctor profile with all fields
- Update profile information with validation
- Exclude sensitive fields from responses (password, tokens, secrets)
- Return sanitized doctor objects

### 2. Password Management
- Verify old password before allowing changes
- Validate new password strength (min 8 chars, uppercase, lowercase, number, special char)
- Hash passwords with bcrypt (10 rounds)
- Clear refresh tokens to log out all sessions after password change

### 3. Avatar Upload
- Upload profile avatar images
- Validate image types (JPG, PNG, GIF, WebP)
- Validate file size (max 5MB)
- Automatically delete old avatar when uploading new one
- Store avatar URL in database

### 4. Statistics Dashboard
- Calculate real-time statistics from database:
  - Total cases
  - Active cases (status = active)
  - Completed cases (status = completed)
  - Pending treatment proposals
  - Consultations this month
  - Total/completed appointments
  - Average rating and total reviews
  - Response time average
  - Total earnings
  - Success rate
  - Unread messages and notifications

### 5. Notification Preferences
- Update email/SMS/push notification settings
- Update timezone preferences
- Update preferred language
- Update currency preferences
- Custom notification preferences object

## API Endpoints

### `GET /doctors/me`
Get the current authenticated doctor's complete profile.

**Authentication:** Required (JWT)

**Response:** Doctor object with all fields except sensitive data

---

### `PATCH /doctors/me`
Update the current doctor's profile information.

**Authentication:** Required (JWT)

**Body:** UpdateDoctorDto
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "bio": "Experienced cardiologist...",
  "specialization": "Cardiology",
  "languages": ["English", "Spanish"],
  "consultationFee": 150.0,
  "acceptsNewPatients": true
}
```

**Response:** Updated Doctor object

---

### `PATCH /doctors/me/password`
Change the current doctor's password.

**Authentication:** Required (JWT)

**Body:** UpdatePasswordDto
```json
{
  "oldPassword": "OldPassword123!",
  "newPassword": "NewStrongPassword123!"
}
```

**Response:**
```json
{
  "message": "Password changed successfully. Please log in again with your new password."
}
```

---

### `POST /doctors/me/avatar`
Upload or update the doctor's profile avatar.

**Authentication:** Required (JWT)

**Content-Type:** multipart/form-data

**Body:**
- `avatar` (file): Image file (JPG, PNG, GIF, WebP, max 5MB)

**Response:** Updated Doctor object with new avatar URL

---

### `GET /doctors/me/stats`
Get comprehensive statistics for the current doctor.

**Authentication:** Required (JWT)

**Response:**
```json
{
  "totalCases": 150,
  "activeCases": 25,
  "completedCases": 120,
  "pendingProposals": 5,
  "consultationsThisMonth": 45,
  "totalAppointments": 500,
  "completedAppointments": 480,
  "averageRating": 4.8,
  "totalReviews": 87,
  "responseTimeAvg": 2.5,
  "totalEarnings": 75000.0,
  "successRate": 95.5,
  "unreadMessages": 3,
  "unreadNotifications": 7
}
```

---

### `PATCH /doctors/me/preferences`
Update notification and preference settings.

**Authentication:** Required (JWT)

**Body:** UpdatePreferencesDto
```json
{
  "emailNotifications": true,
  "smsNotifications": true,
  "pushNotifications": true,
  "timezone": "America/New_York",
  "preferredLanguage": "en",
  "currency": "USD",
  "notificationPreferences": {
    "newPatient": true,
    "appointmentReminder": true,
    "newMessage": true
  }
}
```

**Response:** Updated Doctor object

---

### `GET /doctors/:id`
Get public profile information for any doctor by ID.

**Authentication:** Not required

**Parameters:**
- `id` (path): Doctor UUID

**Response:** Partial Doctor object with public fields only

## DTOs

### UpdateDoctorDto
Optional fields for updating doctor profile:
- Basic info: firstName, lastName, phone, dateOfBirth, gender, nationality
- Professional: specialization, subSpecializations, yearsOfExperience, education, experience
- Additional: languages, certifications, awards, bio
- Practice: currentHospital, clinicName, clinicAddress
- Consultation: consultationType, consultationFee, consultationDuration
- Settings: acceptsNewPatients, acceptsEmergency, acceptsInsurance, insuranceProviders
- Preferences: preferredLanguage, timezone, currency
- Social: linkedInUrl, websiteUrl, socialMediaLinks

### UpdatePasswordDto
Required fields:
- `oldPassword` (string): Current password
- `newPassword` (string): New password (min 8 chars, must contain uppercase, lowercase, number, special char)

### UpdatePreferencesDto
Optional fields:
- `emailNotifications` (boolean)
- `smsNotifications` (boolean)
- `pushNotifications` (boolean)
- `timezone` (string)
- `preferredLanguage` (string)
- `currency` (string)
- `notificationPreferences` (object)

## Security

### Authentication
All endpoints (except `GET /doctors/:id`) require JWT authentication via `JwtAuthGuard`.

### Authorization
Doctors can only access and modify their own data. The `@CurrentDoctor()` decorator extracts the authenticated doctor's ID from the JWT token.

### Data Sanitization
Sensitive fields are excluded from all responses:
- password
- refreshToken
- twoFactorSecret
- loginOtp
- bankDetails

### Password Security
- Passwords are hashed using bcrypt with 10 rounds
- Old password must be verified before changing
- New password cannot be the same as the old password
- Password strength requirements enforced via validation
- All sessions are invalidated after password change

### File Upload Security
- File type validation (only images for avatars)
- File size validation (max 5MB for avatars)
- Old files are automatically deleted to prevent storage bloat
- Files are stored in categorized directories

## Error Handling

The module includes comprehensive error handling:

- `NotFoundException (404)`: Doctor not found
- `UnauthorizedException (401)`: Invalid credentials or token
- `BadRequestException (400)`: Invalid data, duplicate email/phone, file validation errors
- `InternalServerErrorException (500)`: Unexpected server errors

All errors are logged with detailed stack traces for debugging.

## Logging

The service uses NestJS Logger for comprehensive logging:
- Profile retrievals
- Profile updates
- Password changes
- Avatar uploads
- Statistics queries
- Preference updates
- Errors with stack traces

## Dependencies

### Internal
- `Doctor` entity
- `PatientCase` entity
- `TreatmentPlan` entity
- `Appointment` entity
- `StorageService`
- `JwtAuthGuard`
- `CurrentDoctor` decorator

### External
- `@nestjs/common`
- `@nestjs/typeorm`
- `@nestjs/swagger`
- `bcrypt`
- `class-validator`
- `class-transformer`
- `typeorm`

## Database Queries

The module efficiently queries the database:
- Uses TypeORM repository pattern
- Includes relations when needed (credentials, availability)
- Calculates statistics with optimized queries
- Uses `Between` operator for date ranges
- Validates uniqueness before updates

## Swagger Documentation

All endpoints are fully documented with Swagger:
- `@ApiTags('Doctors')`
- `@ApiOperation` with summary and description
- `@ApiBearerAuth()` for protected endpoints
- `@ApiResponse` with status codes and examples
- `@ApiParam` for path parameters
- Request/response schemas included

## Usage Example

```typescript
// In another module
import { DoctorsModule } from './modules/doctors/doctors.module';

@Module({
  imports: [DoctorsModule],
  // ...
})
export class SomeOtherModule {}

// Using the service
import { DoctorsService } from './modules/doctors/doctors.service';

@Injectable()
export class SomeService {
  constructor(private doctorsService: DoctorsService) {}

  async getDoctor(id: string) {
    return await this.doctorsService.findById(id);
  }
}
```

## File Structure

```
doctors/
├── dto/
│   ├── index.ts
│   ├── update-doctor.dto.ts
│   ├── update-password.dto.ts
│   └── update-preferences.dto.ts
├── entities/
│   └── doctor.entity.ts
├── doctors.controller.ts
├── doctors.module.ts
├── doctors.service.ts
└── README.md
```

## Testing

To test the endpoints, you can use the Swagger UI at `/api/docs` or use curl/Postman:

```bash
# Get current doctor profile
curl -X GET http://localhost:3001/api/v1/doctors/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Update profile
curl -X PATCH http://localhost:3001/api/v1/doctors/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"firstName": "John", "lastName": "Doe"}'

# Upload avatar
curl -X POST http://localhost:3001/api/v1/doctors/me/avatar \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "avatar=@/path/to/image.jpg"

# Get statistics
curl -X GET http://localhost:3001/api/v1/doctors/me/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Future Enhancements

Potential improvements for future versions:
- Email verification when updating email
- Phone verification when updating phone
- Profile completion percentage
- Doctor search and filtering
- Public doctor directory
- Advanced analytics dashboard
- Bulk data export
- Profile history/audit log
- Two-factor authentication management
