/**
 * Storage Module Usage Examples
 *
 * This file demonstrates how to use the Storage Module in various scenarios.
 * DO NOT import this file - it's for reference only.
 */

import { Controller, Post, UseInterceptors, UploadedFile, Body, Delete } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { StorageService } from '../storage.service';
import { FileCategory } from '../interfaces/uploaded-file.interface';
import { ApiFile, ApiAvatarUpload } from '../decorators/file-upload.decorator';
import { validateImageFile, validateDocumentFile } from '../validators/file.validator';

// ============================================================================
// Example 1: Basic File Upload in a Controller
// ============================================================================

@Controller('examples')
export class ExampleController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    // Process the uploaded file
    const result = await this.storageService.processUploadedFile(file);
    return {
      message: 'File uploaded successfully',
      file: result,
    };
  }

  @Delete('delete')
  async deleteFile(@Body() body: { filename: string; category: FileCategory }) {
    await this.storageService.deleteFile(body.filename, body.category);
    return { message: 'File deleted successfully' };
  }
}

// ============================================================================
// Example 2: Using Custom Decorators for Avatar Upload
// ============================================================================

@Controller('doctors')
export class DoctorController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload-avatar')
  @ApiAvatarUpload('avatar') // Custom decorator for avatar uploads
  async uploadAvatar(@UploadedFile() file: Express.Multer.File) {
    // Validate image file
    validateImageFile(file);

    // Process the uploaded file
    const result = await this.storageService.processUploadedFile(file);

    // Here you would typically save the file URL to the doctor's profile in DB
    // await this.doctorService.updateAvatar(doctorId, result.url);

    return {
      message: 'Avatar uploaded successfully',
      avatar: result,
    };
  }

  @Delete('delete-avatar')
  async deleteAvatar(@Body() body: { filename: string }) {
    // Delete from storage
    await this.storageService.deleteFile(body.filename, FileCategory.AVATAR);

    // Here you would typically remove the avatar URL from the doctor's profile in DB
    // await this.doctorService.removeAvatar(doctorId);

    return { message: 'Avatar deleted successfully' };
  }
}

// ============================================================================
// Example 3: Uploading Credentials (Documents)
// ============================================================================

@Controller('credentials')
export class CredentialController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('credential'))
  async uploadCredential(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { credentialType: string; issueDate: string },
  ) {
    // Validate document file
    validateDocumentFile(file);

    // Process the uploaded file
    const result = await this.storageService.processUploadedFile(file);

    // Here you would typically save the credential info to DB
    // const credential = await this.credentialService.create({
    //   type: body.credentialType,
    //   issueDate: body.issueDate,
    //   fileUrl: result.url,
    //   filename: result.filename,
    // });

    return {
      message: 'Credential uploaded successfully',
      file: result,
    };
  }

  @Delete(':id')
  async deleteCredential(@Body() body: { id: string; filename: string }) {
    // Delete from storage
    await this.storageService.deleteFile(body.filename, FileCategory.CREDENTIAL);

    // Here you would typically delete the credential record from DB
    // await this.credentialService.delete(body.id);

    return { message: 'Credential deleted successfully' };
  }
}

// ============================================================================
// Example 4: Uploading Multiple Files
// ============================================================================

@Controller('medical-records')
export class MedicalRecordController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload-multiple')
  @UseInterceptors(FileInterceptor('files'))
  async uploadMultipleRecords(@UploadedFile() files: Express.Multer.File[]) {
    // Process all uploaded files
    const results = await this.storageService.processUploadedFiles(files);

    // Here you would typically save all file URLs to DB
    // const records = await this.recordService.createMany(
    //   results.map(file => ({
    //     fileUrl: file.url,
    //     filename: file.filename,
    //     size: file.size,
    //   }))
    // );

    return {
      message: `${results.length} files uploaded successfully`,
      files: results,
    };
  }
}

// ============================================================================
// Example 5: Using Storage Service Directly in a Service
// ============================================================================

export class DoctorService {
  constructor(private readonly storageService: StorageService) {}

  async updateProfilePicture(doctorId: string, file: Express.Multer.File) {
    // Validate the image file
    validateImageFile(file);

    // Upload the new avatar
    const uploadedFile = await this.storageService.processUploadedFile(file);

    // Get the doctor's current avatar
    // const doctor = await this.doctorRepository.findOne({ where: { id: doctorId } });

    // If doctor has an old avatar, delete it
    // if (doctor.avatar) {
    //   const oldFilename = doctor.avatar.split('/').pop();
    //   await this.storageService.deleteFile(oldFilename, FileCategory.AVATAR);
    // }

    // Update doctor's avatar in database
    // await this.doctorRepository.update(doctorId, {
    //   avatar: uploadedFile.url,
    // });

    return uploadedFile;
  }

  async deleteProfilePicture(doctorId: string) {
    // Get the doctor's current avatar
    // const doctor = await this.doctorRepository.findOne({ where: { id: doctorId } });

    // if (!doctor.avatar) {
    //   throw new BadRequestException('Doctor has no avatar');
    // }

    // Extract filename from URL
    // const filename = doctor.avatar.split('/').pop();

    // Delete from storage
    // await this.storageService.deleteFile(filename, FileCategory.AVATAR);

    // Update doctor record
    // await this.doctorRepository.update(doctorId, { avatar: null });

    return { message: 'Avatar deleted successfully' };
  }
}

// ============================================================================
// Example 6: Checking File Existence and Getting File Info
// ============================================================================

export class FileManagementService {
  constructor(private readonly storageService: StorageService) {}

  async checkAndGetFileInfo(filename: string, category: FileCategory) {
    // Check if file exists
    const exists = this.storageService.fileExists(filename, category);

    if (!exists) {
      throw new Error('File not found');
    }

    // Get file information
    const fileInfo = this.storageService.getFileInfo(filename, category);

    return fileInfo;
  }

  async getStorageStatistics() {
    // Get storage statistics
    const stats = this.storageService.getStorageStats();

    return {
      ...stats,
      timestamp: new Date().toISOString(),
    };
  }
}

// ============================================================================
// Example 7: Custom Validation Before Upload
// ============================================================================

@Controller('custom-upload')
export class CustomUploadController {
  constructor(private readonly storageService: StorageService) {}

  @Post('with-validation')
  @UseInterceptors(FileInterceptor('file'))
  async uploadWithCustomValidation(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { userId: string; fileType: string },
  ) {
    // Custom validation logic
    if (!file) {
      throw new Error('No file provided');
    }

    // Validate file type based on fileType parameter
    if (body.fileType === 'avatar') {
      validateImageFile(file);
    } else if (body.fileType === 'credential') {
      validateDocumentFile(file);
    }

    // Additional business logic validation
    // const user = await this.userService.findOne(body.userId);
    // if (!user.canUploadFiles) {
    //   throw new Error('User does not have permission to upload files');
    // }

    // Process the upload
    const result = await this.storageService.processUploadedFile(file);

    return {
      message: 'File uploaded with custom validation',
      file: result,
    };
  }
}

// ============================================================================
// Example 8: Bulk File Deletion
// ============================================================================

export class BulkFileService {
  constructor(private readonly storageService: StorageService) {}

  async deleteUserFiles(userId: string) {
    // Get all files associated with the user from DB
    // const userFiles = await this.fileRepository.find({ where: { userId } });

    // Prepare files for deletion
    const filesToDelete = [
      // { filename: 'file1.jpg', category: FileCategory.AVATAR },
      // { filename: 'file2.pdf', category: FileCategory.CREDENTIAL },
      // ... more files
    ];

    // Delete all files
    await this.storageService.deleteFiles(filesToDelete);

    // Delete file records from DB
    // await this.fileRepository.delete({ userId });

    return { message: 'All user files deleted successfully' };
  }
}

// ============================================================================
// Example 9: Integration with Database Entities
// ============================================================================

// Example Entity
/*
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('doctor_credentials')
export class DoctorCredential {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  doctorId: string;

  @Column()
  credentialType: string;

  @Column()
  filename: string;

  @Column()
  fileUrl: string;

  @Column()
  fileSize: number;

  @Column()
  mimeType: string;

  @Column()
  issueDate: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  uploadedAt: Date;
}
*/

// Example Service using the entity
/*
export class CredentialService {
  constructor(
    @InjectRepository(DoctorCredential)
    private credentialRepository: Repository<DoctorCredential>,
    private storageService: StorageService,
  ) {}

  async uploadCredential(
    doctorId: string,
    file: Express.Multer.File,
    credentialType: string,
    issueDate: Date,
  ) {
    // Upload file to storage
    const uploadedFile = await this.storageService.processUploadedFile(file);

    // Save credential info to database
    const credential = this.credentialRepository.create({
      doctorId,
      credentialType,
      filename: uploadedFile.filename,
      fileUrl: uploadedFile.url,
      fileSize: uploadedFile.size,
      mimeType: uploadedFile.mimeType,
      issueDate,
    });

    await this.credentialRepository.save(credential);

    return credential;
  }

  async deleteCredential(id: string) {
    // Get credential from DB
    const credential = await this.credentialRepository.findOne({ where: { id } });

    if (!credential) {
      throw new Error('Credential not found');
    }

    // Delete file from storage
    await this.storageService.deleteFile(
      credential.filename,
      FileCategory.CREDENTIAL,
    );

    // Delete record from DB
    await this.credentialRepository.delete(id);

    return { message: 'Credential deleted successfully' };
  }
}
*/

// ============================================================================
// Notes:
// - Always validate files before processing
// - Handle errors appropriately
// - Clean up old files when updating
// - Store file metadata in database
// - Use transactions when dealing with both storage and database operations
// - Implement proper access control
// - Log all file operations for audit trail
// ============================================================================
