import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { join } from 'path';
import { unlink, existsSync, statSync, mkdirSync } from 'fs';
import { promisify } from 'util';
import {
  UploadedFile,
  FileCategory,
  FileDeleteResponse,
} from './interfaces/uploaded-file.interface';

const unlinkAsync = promisify(unlink);

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly uploadPath: string;
  private readonly storageType: string;
  private readonly maxFileSize: number;

  constructor(private readonly configService: ConfigService) {
    this.uploadPath = this.configService.get<string>('UPLOAD_PATH') || './uploads';
    this.storageType = this.configService.get<string>('STORAGE_TYPE') || 'local';
    this.maxFileSize = parseInt(
      this.configService.get<string>('MAX_FILE_SIZE') || '52428800',
      10,
    );

    // Ensure upload directories exist
    this.ensureUploadDirectories();

    this.logger.log(`Storage service initialized with type: ${this.storageType}`);
    this.logger.log(`Upload path: ${this.uploadPath}`);
    this.logger.log(`Max file size: ${this.maxFileSize} bytes (${this.formatBytes(this.maxFileSize)})`);
  }

  /**
   * Ensure all required upload directories exist
   */
  private ensureUploadDirectories(): void {
    const subdirectories = Object.values(FileCategory);

    // Create main upload directory
    if (!existsSync(this.uploadPath)) {
      mkdirSync(this.uploadPath, { recursive: true });
      this.logger.log(`Created upload directory: ${this.uploadPath}`);
    }

    // Create subdirectories
    subdirectories.forEach((dir) => {
      const dirPath = join(this.uploadPath, dir);
      if (!existsSync(dirPath)) {
        mkdirSync(dirPath, { recursive: true });
        this.logger.log(`Created subdirectory: ${dirPath}`);
      }
    });
  }

  /**
   * Process uploaded file and return file information
   */
  async processUploadedFile(file: Express.Multer.File): Promise<UploadedFile> {
    try {
      if (!file) {
        throw new BadRequestException('No file provided');
      }

      this.logger.log(`Processing uploaded file: ${file.originalname}`);

      // Validate file size
      if (file.size > this.maxFileSize) {
        throw new BadRequestException(
          `File size exceeds maximum allowed size of ${this.formatBytes(this.maxFileSize)}`,
        );
      }

      // Get relative path from uploads directory
      const relativePath = file.path.replace(this.uploadPath, '').replace(/\\/g, '/');
      const url = this.getFileUrl(relativePath);

      const uploadedFile: UploadedFile = {
        filename: file.filename,
        originalName: file.originalname,
        path: file.path,
        url,
        size: file.size,
        mimeType: file.mimetype,
      };

      this.logger.log(`File uploaded successfully: ${file.filename}`);
      return uploadedFile;
    } catch (error) {
      this.logger.error(`Error processing uploaded file: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Process multiple uploaded files
   */
  async processUploadedFiles(files: Express.Multer.File[]): Promise<UploadedFile[]> {
    try {
      if (!files || files.length === 0) {
        throw new BadRequestException('No files provided');
      }

      this.logger.log(`Processing ${files.length} uploaded files`);

      const uploadedFiles = await Promise.all(
        files.map((file) => this.processUploadedFile(file)),
      );

      this.logger.log(`Successfully processed ${uploadedFiles.length} files`);
      return uploadedFiles;
    } catch (error) {
      this.logger.error(`Error processing uploaded files: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Delete a file from storage
   */
  async deleteFile(filename: string, category: FileCategory): Promise<FileDeleteResponse> {
    try {
      this.logger.log(`Attempting to delete file: ${filename} from category: ${category}`);

      const filePath = join(this.uploadPath, category, filename);

      // Check if file exists
      if (!existsSync(filePath)) {
        throw new NotFoundException(`File not found: ${filename}`);
      }

      // Delete the file
      await unlinkAsync(filePath);

      this.logger.log(`File deleted successfully: ${filename}`);
      return {
        success: true,
        message: 'File deleted successfully',
      };
    } catch (error) {
      this.logger.error(`Error deleting file: ${error.message}`, error.stack);

      if (error instanceof NotFoundException) {
        throw error;
      }

      throw new InternalServerErrorException('Failed to delete file');
    }
  }

  /**
   * Delete multiple files from storage
   */
  async deleteFiles(
    files: Array<{ filename: string; category: FileCategory }>,
  ): Promise<FileDeleteResponse> {
    try {
      this.logger.log(`Attempting to delete ${files.length} files`);

      const deletePromises = files.map((file) =>
        this.deleteFile(file.filename, file.category),
      );

      await Promise.all(deletePromises);

      this.logger.log(`Successfully deleted ${files.length} files`);
      return {
        success: true,
        message: `Successfully deleted ${files.length} files`,
      };
    } catch (error) {
      this.logger.error(`Error deleting files: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to delete some or all files');
    }
  }

  /**
   * Get file URL
   */
  getFileUrl(relativePath: string): string {
    const baseUrl = this.configService.get<string>('BASE_URL') || 'http://localhost:3001';
    const apiPrefix = this.configService.get<string>('API_PREFIX') || 'api/v1';

    // Ensure relativePath starts with /
    const cleanPath = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;

    return `${baseUrl}/${apiPrefix}/storage/files${cleanPath}`;
  }

  /**
   * Check if file exists
   */
  fileExists(filename: string, category: FileCategory): boolean {
    const filePath = join(this.uploadPath, category, filename);
    return existsSync(filePath);
  }

  /**
   * Get file path
   */
  getFilePath(filename: string, category: FileCategory): string {
    return join(this.uploadPath, category, filename);
  }

  /**
   * Get file information
   */
  getFileInfo(filename: string, category: FileCategory): UploadedFile | null {
    try {
      const filePath = this.getFilePath(filename, category);

      if (!existsSync(filePath)) {
        return null;
      }

      const stats = statSync(filePath);
      const relativePath = `/${category}/${filename}`;

      return {
        filename,
        originalName: filename,
        path: filePath,
        url: this.getFileUrl(relativePath),
        size: stats.size,
        mimeType: this.getMimeType(filename),
      };
    } catch (error) {
      this.logger.error(`Error getting file info: ${error.message}`, error.stack);
      return null;
    }
  }

  /**
   * Get MIME type from filename
   */
  private getMimeType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      dicom: 'application/dicom',
    };

    return mimeTypes[ext || ''] || 'application/octet-stream';
  }

  /**
   * Format bytes to human-readable format
   */
  private formatBytes(bytes: number, decimals = 2): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  /**
   * Validate file type
   */
  validateFileType(mimetype: string, allowedTypes: string[]): boolean {
    return allowedTypes.includes(mimetype);
  }

  /**
   * Validate file size
   */
  validateFileSize(size: number, maxSize?: number): boolean {
    const limit = maxSize || this.maxFileSize;
    return size <= limit;
  }

  /**
   * Get storage statistics
   */
  getStorageStats(): {
    storageType: string;
    uploadPath: string;
    maxFileSize: string;
    categories: string[];
  } {
    return {
      storageType: this.storageType,
      uploadPath: this.uploadPath,
      maxFileSize: this.formatBytes(this.maxFileSize),
      categories: Object.values(FileCategory),
    };
  }
}
