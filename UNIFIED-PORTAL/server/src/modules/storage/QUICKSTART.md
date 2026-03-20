# Storage Module - Quick Start Guide

## Installation Complete! ✅

The Storage Module has been successfully created at:
```
carebrew/DOCTOR-PORTAL/server/src/modules/storage/
```

## Next Steps

### 1. Add StorageModule to AppModule

Open `src/app.module.ts` and import the StorageModule:

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { typeOrmConfig } from './config/typeorm.config';
import { StorageModule } from './modules/storage'; // Add this import

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => typeOrmConfig,
    }),
    StorageModule, // Add this line
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
```

### 2. Verify Environment Variables

Check your `.env` file has these variables:

```env
# Storage Configuration
STORAGE_TYPE=local
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=52428800  # 50MB in bytes

# Optional (used for generating file URLs)
BASE_URL=http://localhost:3001
API_PREFIX=api/v1
```

### 3. Start the Server

```bash
npm run start:dev
```

### 4. Test the API

#### Upload a File

```bash
curl -X POST http://localhost:3001/api/v1/storage/upload \
  -F "file=@/path/to/your/image.jpg"
```

#### View Swagger Documentation

Open your browser and navigate to:
```
http://localhost:3001/api/docs
```

Look for the "Storage" tag to see all available endpoints.

## Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/storage/upload` | Upload a single file |
| POST | `/storage/upload-multiple` | Upload multiple files (max 10) |
| DELETE | `/storage/delete` | Delete a file |
| GET | `/storage/files/:category/:filename` | Serve/download a file |
| GET | `/storage/info/:category/:filename` | Get file information |
| GET | `/storage/exists/:category/:filename` | Check if file exists |
| GET | `/storage/stats` | Get storage statistics |

## File Categories

Files are automatically organized into subdirectories based on their type:

- `avatars/` - Profile pictures (JPG, PNG, GIF, WebP)
- `credentials/` - Doctor credentials (PDF, DOC, DOCX)
- `records/` - Medical records (DICOM)
- `others/` - Other file types

## Testing with Postman

### Upload File
1. Method: POST
2. URL: `http://localhost:3001/api/v1/storage/upload`
3. Body: form-data
4. Key: `file` (type: File)
5. Value: Select your file

### Delete File
1. Method: DELETE
2. URL: `http://localhost:3001/api/v1/storage/delete`
3. Body: raw JSON
```json
{
  "filename": "1706095200000-abc123-profile.jpg",
  "category": "avatars"
}
```

## Using in Your Code

### In a Controller

```typescript
import { Controller, Post, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { StorageService } from './modules/storage';

@Controller('doctors')
export class DoctorController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload-avatar')
  @UseInterceptors(FileInterceptor('file'))
  async uploadAvatar(@UploadedFile() file: Express.Multer.File) {
    const result = await this.storageService.processUploadedFile(file);
    return result;
  }
}
```

### In a Service

```typescript
import { Injectable } from '@nestjs/common';
import { StorageService, FileCategory } from './modules/storage';

@Injectable()
export class DoctorService {
  constructor(private readonly storageService: StorageService) {}

  async updateAvatar(file: Express.Multer.File) {
    return await this.storageService.processUploadedFile(file);
  }

  async deleteAvatar(filename: string) {
    return await this.storageService.deleteFile(filename, FileCategory.AVATAR);
  }
}
```

## Supported File Types

### Images (Max 10MB)
- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- WebP (.webp)

### Documents (Max 50MB)
- PDF (.pdf)
- Microsoft Word (.doc, .docx)

### Medical (Max 100MB)
- DICOM (.dicom, .dcm)

## Directory Structure

```
uploads/
├── avatars/          # User profile pictures
├── credentials/      # Doctor credentials
├── records/          # Medical records
└── others/           # Other files
```

## Common Issues & Solutions

### Issue: "Cannot find module '@nestjs/platform-express'"
**Solution:** The package is already installed. Just restart your dev server.

### Issue: "ENOENT: no such file or directory"
**Solution:** The upload directories are created automatically. If you still get this error, manually create the `uploads` directory in your project root.

### Issue: File size limit exceeded
**Solution:** Increase `MAX_FILE_SIZE` in `.env` file (in bytes).

### Issue: File type not allowed
**Solution:** Check the allowed file types in `constants/file-types.constants.ts`. Only whitelisted MIME types are accepted.

## Security Features

✅ File type validation (whitelist)
✅ File size validation
✅ Unique filename generation (timestamp-uuid-originalname)
✅ Path traversal protection
✅ Sanitized filenames
✅ Comprehensive error handling
✅ Detailed logging

## Production Checklist

Before deploying to production:

- [ ] Update `BASE_URL` in `.env` to production URL
- [ ] Configure appropriate `MAX_FILE_SIZE` limits
- [ ] Set up file backup strategy
- [ ] Configure CDN (optional)
- [ ] Implement rate limiting on upload endpoints
- [ ] Add authentication/authorization to endpoints
- [ ] Set up monitoring and alerts
- [ ] Configure CORS properly
- [ ] Implement virus scanning (optional)
- [ ] Set up log rotation

## Additional Resources

- Full documentation: `README.md`
- Usage examples: `examples/usage.example.ts`
- Tests: `storage.service.spec.ts`

## Need Help?

Check the `examples/usage.example.ts` file for comprehensive usage examples covering:
- Basic file uploads
- Multiple file uploads
- Custom validation
- Database integration
- Bulk operations
- And more!

## Support

For issues or questions, contact the CareBrew development team.

---

**Happy Coding!** 🚀
