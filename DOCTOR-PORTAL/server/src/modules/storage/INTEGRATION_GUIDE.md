# Storage Module - Integration Guide

## Step-by-Step Integration

This guide will walk you through integrating the Storage Module into your application.

## Prerequisites

✅ Storage Module installed at `src/modules/storage/`
✅ All dependencies installed
✅ Environment variables configured
✅ Verification script passed

## Integration Steps

### Step 1: Import Storage Module in App Module

Open `src/app.module.ts` and add the StorageModule:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/typeorm.config';
import { StorageModule } from './modules/storage'; // ADD THIS

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => typeOrmConfig,
    }),
    StorageModule, // ADD THIS
    // ... other modules
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
```

### Step 2: Update main.ts (Optional - Add Storage Tag to Swagger)

If you want to add the Storage tag to Swagger documentation, update `src/main.ts`:

```typescript
// ... existing code ...

const config = new DocumentBuilder()
  .setTitle('Doctor Portal API')
  .setDescription('CareBrew Doctor Portal API Documentation')
  .setVersion('1.0')
  .addBearerAuth()
  .addTag('Auth', 'Authentication endpoints')
  .addTag('Doctors', 'Doctor profile management')
  .addTag('Cases', 'Patient case management')
  .addTag('Records', 'Medical records')
  .addTag('Treatment Plans', 'Treatment plan management')
  .addTag('Clinical Notes', 'Clinical notes')
  .addTag('Appointments', 'Appointment scheduling')
  .addTag('Messages', 'Messaging system')
  .addTag('Notifications', 'Notifications')
  .addTag('Credentials', 'Doctor credentials')
  .addTag('Availability', 'Doctor availability')
  .addTag('Dashboard', 'Dashboard statistics')
  .addTag('Storage', 'File storage and management') // ADD THIS
  .build();

// ... rest of the code ...
```

### Step 3: Test the Installation

Start the development server:

```bash
npm run start:dev
```

You should see output similar to:
```
🚀 Doctor Portal API Server is running on: http://localhost:3001
📚 Swagger documentation available at: http://localhost:3001/api/docs
```

### Step 4: Verify in Swagger

1. Open your browser and navigate to: `http://localhost:3001/api/docs`
2. Look for the "Storage" section
3. You should see 7 endpoints:
   - POST /storage/upload
   - POST /storage/upload-multiple
   - DELETE /storage/delete
   - GET /storage/files/{category}/{filename}
   - GET /storage/info/{category}/{filename}
   - GET /storage/exists/{category}/{filename}
   - GET /storage/stats

### Step 5: Test File Upload via Swagger

1. In Swagger UI, expand the POST /storage/upload endpoint
2. Click "Try it out"
3. Click "Choose File" and select an image
4. Click "Execute"
5. You should get a 201 response with file information

### Step 6: Integrate with Existing Modules

#### Example 1: Doctor Profile Avatar Upload

Create or update `src/modules/doctors/doctors.controller.ts`:

```typescript
import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { StorageService } from '../storage';
import { ApiAvatarUpload } from '../storage/decorators/file-upload.decorator';
import { validateImageFile } from '../storage/validators/file.validator';

@ApiTags('Doctors')
@Controller('doctors')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DoctorsController {
  constructor(
    private readonly storageService: StorageService,
    // ... other services
  ) {}

  @Post('upload-avatar')
  @ApiAvatarUpload()
  async uploadAvatar(
    @Request() req,
    @UploadedFile() file: Express.Multer.File,
  ) {
    // Validate image file
    validateImageFile(file);

    // Upload to storage
    const uploadedFile = await this.storageService.processUploadedFile(file);

    // TODO: Save avatar URL to doctor profile in database
    // await this.doctorsService.updateAvatar(req.user.id, uploadedFile.url);

    return {
      message: 'Avatar uploaded successfully',
      avatar: uploadedFile,
    };
  }
}
```

#### Example 2: Credential Upload

Create or update `src/modules/credentials/credentials.controller.ts`:

```typescript
import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { StorageService } from '../storage';
import { ApiCredentialUpload } from '../storage/decorators/file-upload.decorator';
import { validateDocumentFile } from '../storage/validators/file.validator';

@ApiTags('Credentials')
@Controller('credentials')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CredentialsController {
  constructor(
    private readonly storageService: StorageService,
    // ... other services
  ) {}

  @Post('upload')
  @ApiCredentialUpload()
  async uploadCredential(
    @Request() req,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { credentialType: string; issueDate: string },
  ) {
    // Validate document file
    validateDocumentFile(file);

    // Upload to storage
    const uploadedFile = await this.storageService.processUploadedFile(file);

    // TODO: Save credential to database
    // const credential = await this.credentialsService.create({
    //   doctorId: req.user.id,
    //   type: body.credentialType,
    //   issueDate: body.issueDate,
    //   fileUrl: uploadedFile.url,
    //   filename: uploadedFile.filename,
    // });

    return {
      message: 'Credential uploaded successfully',
      credential: uploadedFile,
    };
  }
}
```

#### Example 3: Medical Record Upload

Create or update `src/modules/records/records.controller.ts`:

```typescript
import {
  Controller,
  Post,
  Body,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  Request,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { StorageService } from '../storage';
import { ApiMedicalRecordUpload } from '../storage/decorators/file-upload.decorator';

@ApiTags('Records')
@Controller('records')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class RecordsController {
  constructor(
    private readonly storageService: StorageService,
    // ... other services
  ) {}

  @Post('upload')
  @ApiMedicalRecordUpload()
  async uploadRecord(
    @Request() req,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { patientId: string; recordType: string },
  ) {
    // Upload to storage
    const uploadedFile = await this.storageService.processUploadedFile(file);

    // TODO: Save record to database
    // const record = await this.recordsService.create({
    //   patientId: body.patientId,
    //   type: body.recordType,
    //   fileUrl: uploadedFile.url,
    //   filename: uploadedFile.filename,
    // });

    return {
      message: 'Medical record uploaded successfully',
      record: uploadedFile,
    };
  }
}
```

### Step 7: Add StorageService to Module Imports

For each module that uses the StorageService, make sure to import the StorageModule:

```typescript
// src/modules/doctors/doctors.module.ts
import { Module } from '@nestjs/common';
import { StorageModule } from '../storage';
import { DoctorsController } from './doctors.controller';
import { DoctorsService } from './doctors.service';

@Module({
  imports: [StorageModule],
  controllers: [DoctorsController],
  providers: [DoctorsService],
})
export class DoctorsModule {}
```

### Step 8: Database Integration (Optional)

If you want to store file metadata in the database, create entities for file tracking:

```typescript
// src/modules/storage/entities/uploaded-file.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('uploaded_files')
export class UploadedFileEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  filename: string;

  @Column()
  originalName: string;

  @Column()
  path: string;

  @Column()
  url: string;

  @Column()
  size: number;

  @Column()
  mimeType: string;

  @Column()
  category: string;

  @Column({ nullable: true })
  uploadedBy: string; // User ID

  @Column({ nullable: true })
  relatedEntity: string; // e.g., 'doctor', 'patient', 'credential'

  @Column({ nullable: true })
  relatedEntityId: string; // ID of the related entity

  @CreateDateColumn()
  uploadedAt: Date;

  @Column({ default: true })
  isActive: boolean;
}
```

Then update the StorageService to save metadata:

```typescript
// In StorageService
async processUploadedFileWithMetadata(
  file: Express.Multer.File,
  metadata: {
    uploadedBy?: string;
    relatedEntity?: string;
    relatedEntityId?: string;
  },
) {
  const uploadedFile = await this.processUploadedFile(file);

  // Save to database
  // const fileEntity = await this.uploadedFileRepository.save({
  //   ...uploadedFile,
  //   ...metadata,
  // });

  return uploadedFile;
}
```

## Testing Your Integration

### Test 1: Upload a File

```bash
curl -X POST http://localhost:3001/api/v1/storage/upload \
  -F "file=@/path/to/image.jpg" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Test 2: Delete a File

```bash
curl -X DELETE http://localhost:3001/api/v1/storage/delete \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"filename":"123-uuid-image.jpg","category":"avatars"}'
```

### Test 3: Get File Info

```bash
curl http://localhost:3001/api/v1/storage/info/avatars/123-uuid-image.jpg \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Common Integration Patterns

### Pattern 1: File Upload with Database Update

```typescript
async uploadAndSaveAvatar(doctorId: string, file: Express.Multer.File) {
  // 1. Upload file
  const uploadedFile = await this.storageService.processUploadedFile(file);

  // 2. Get current avatar
  const doctor = await this.doctorRepository.findOne({ where: { id: doctorId } });

  // 3. Delete old avatar if exists
  if (doctor.avatar) {
    const oldFilename = doctor.avatar.split('/').pop();
    await this.storageService.deleteFile(oldFilename, FileCategory.AVATAR);
  }

  // 4. Update database
  await this.doctorRepository.update(doctorId, {
    avatar: uploadedFile.url,
  });

  return uploadedFile;
}
```

### Pattern 2: Bulk File Upload

```typescript
async uploadMultipleFiles(files: Express.Multer.File[]) {
  // Upload all files
  const uploadedFiles = await this.storageService.processUploadedFiles(files);

  // Save metadata to database
  const fileRecords = uploadedFiles.map(file => ({
    filename: file.filename,
    url: file.url,
    size: file.size,
  }));

  // await this.fileRepository.insert(fileRecords);

  return uploadedFiles;
}
```

### Pattern 3: File Upload with Validation

```typescript
async uploadWithValidation(file: Express.Multer.File, maxSize?: number) {
  // Custom validation
  if (maxSize && file.size > maxSize) {
    throw new BadRequestException(`File size exceeds ${maxSize} bytes`);
  }

  // Validate file type
  validateImageFile(file);

  // Upload
  return await this.storageService.processUploadedFile(file);
}
```

## Production Deployment

### Before Going to Production

1. **Environment Variables**
   ```env
   STORAGE_TYPE=local
   UPLOAD_PATH=./uploads
   MAX_FILE_SIZE=52428800
   BASE_URL=https://api.yourdomain.com
   API_PREFIX=api/v1
   ```

2. **Add Authentication**
   - Protect all upload endpoints with authentication guards
   - Implement proper authorization

3. **Rate Limiting**
   ```typescript
   import { ThrottlerGuard } from '@nestjs/throttler';

   @UseGuards(JwtAuthGuard, ThrottlerGuard)
   @Post('upload')
   async upload() { ... }
   ```

4. **Backup Strategy**
   - Set up regular backups of the uploads directory
   - Consider cloud storage for production

5. **Monitoring**
   - Monitor disk usage
   - Track upload/delete operations
   - Set up alerts for failures

## Troubleshooting

### Issue: Files not uploading

**Check:**
- File size is within limits
- File type is allowed
- Uploads directory exists and has write permissions
- Correct endpoint URL

### Issue: Files not being served

**Check:**
- File exists in the correct category directory
- Correct filename and category in URL
- File permissions

### Issue: "Module not found" errors

**Solution:**
```bash
npm install
npm run start:dev
```

## Next Steps

1. ✅ Complete integration following this guide
2. ✅ Test all endpoints
3. ✅ Add authentication/authorization
4. ✅ Implement database metadata storage (optional)
5. ✅ Set up monitoring and logging
6. ✅ Deploy to production

## Support

For detailed examples, see:
- `examples/usage.example.ts`
- `README.md`
- `QUICKSTART.md`

---

**Happy Integrating!** 🚀
