# Storage Module

A production-ready file upload and management module for the Doctor Portal backend.

## Features

- **Local File Storage**: Upload files to local filesystem with organized subdirectories
- **File Validation**: Validate file types and sizes before upload
- **Unique Filenames**: Generate unique filenames using timestamp-uuid-originalname pattern
- **Multiple File Types**: Support for images, documents, and medical files
- **File Management**: Upload, delete, retrieve, and get file information
- **Subdirectory Organization**: Automatic organization into avatars/, credentials/, and records/
- **Error Handling**: Comprehensive error handling with detailed logging
- **REST API**: RESTful endpoints for all file operations

## Supported File Types

### Images (avatars/)
- JPEG (.jpg, .jpeg)
- PNG (.png)
- GIF (.gif)
- WebP (.webp)

### Documents (credentials/)
- PDF (.pdf)
- Microsoft Word (.doc, .docx)

### Medical Files (records/)
- DICOM (.dicom)

## Environment Variables

```env
STORAGE_TYPE=local
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=52428800  # 50MB in bytes
BASE_URL=http://localhost:3001
```

## Installation

The module is already configured. Ensure the following dependencies are installed:

```bash
npm install multer @types/multer uuid @types/uuid
```

## Usage

### Import the Module

Add the StorageModule to your AppModule:

```typescript
import { StorageModule } from './modules/storage';

@Module({
  imports: [
    // ... other modules
    StorageModule,
  ],
})
export class AppModule {}
```

### API Endpoints

#### Upload Single File

```http
POST /api/v1/storage/upload
Content-Type: multipart/form-data

{
  "file": <binary>,
  "category": "avatars",  // optional
  "description": "Profile picture"  // optional
}
```

Response:
```json
{
  "success": true,
  "message": "File uploaded successfully",
  "file": {
    "filename": "1706095200000-abc123-profile.jpg",
    "originalName": "profile.jpg",
    "path": "/path/to/uploads/avatars/1706095200000-abc123-profile.jpg",
    "url": "http://localhost:3001/api/v1/storage/files/avatars/1706095200000-abc123-profile.jpg",
    "size": 102400,
    "mimeType": "image/jpeg"
  }
}
```

#### Upload Multiple Files

```http
POST /api/v1/storage/upload-multiple
Content-Type: multipart/form-data

{
  "files": [<binary>, <binary>, ...]  // max 10 files
}
```

#### Delete File

```http
DELETE /api/v1/storage/delete
Content-Type: application/json

{
  "filename": "1706095200000-abc123-profile.jpg",
  "category": "avatars"
}
```

#### Get File

```http
GET /api/v1/storage/files/{category}/{filename}
```

#### Get File Info

```http
GET /api/v1/storage/info/{category}/{filename}
```

#### Check File Exists

```http
GET /api/v1/storage/exists/{category}/{filename}
```

#### Get Storage Stats

```http
GET /api/v1/storage/stats
```

### Using in Other Modules

Inject the StorageService into your services:

```typescript
import { Injectable } from '@nestjs/common';
import { StorageService } from '../storage';

@Injectable()
export class DoctorService {
  constructor(private readonly storageService: StorageService) {}

  async uploadProfilePicture(file: Express.Multer.File) {
    const uploadedFile = await this.storageService.processUploadedFile(file);
    return uploadedFile;
  }

  async deleteProfilePicture(filename: string) {
    await this.storageService.deleteFile(filename, FileCategory.AVATAR);
  }
}
```

### File Upload in Controllers

```typescript
import { Controller, Post, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('doctors')
export class DoctorController {
  @Post('upload-avatar')
  @UseInterceptors(FileInterceptor('file'))
  async uploadAvatar(@UploadedFile() file: Express.Multer.File) {
    const result = await this.storageService.processUploadedFile(file);
    return result;
  }
}
```

## File Naming Convention

Files are automatically renamed using the pattern:
```
{timestamp}-{uuid}-{sanitized-original-name}.{ext}
```

Example:
```
1706095200000-550e8400-e29b-41d4-a716-446655440000-profile-picture.jpg
```

## Directory Structure

```
uploads/
├── avatars/          # User profile pictures
├── credentials/      # Doctor credentials (PDF, DOC, DOCX)
├── records/          # Medical records (DICOM)
└── others/           # Other file types
```

## File Size Limits

- Default: 50MB (52,428,800 bytes)
- Configurable via `MAX_FILE_SIZE` environment variable
- Per-file validation during upload

## Error Handling

The module includes comprehensive error handling:

- `BadRequestException`: Invalid file, missing file, or file type not allowed
- `NotFoundException`: File not found during retrieval or deletion
- `InternalServerErrorException`: Server errors during file operations

All errors are logged with detailed stack traces for debugging.

## Security

- File type validation (whitelist approach)
- File size validation
- Sanitized filenames
- UUID-based unique naming to prevent collisions
- Path traversal protection

## Logging

The module uses NestJS Logger for detailed operation logs:

- File upload start/complete
- File deletion
- Directory creation
- Error events with stack traces

## Future Enhancements

Potential improvements for future versions:

- Image optimization and resizing
- Cloud storage support (AWS S3, Google Cloud Storage)
- File compression
- Virus scanning integration
- CDN integration
- Thumbnail generation for images
- File metadata storage in database
- Access control and permissions

## License

Proprietary - CareBrew Team
