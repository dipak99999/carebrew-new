import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class StorageService {
  private readonly storageType: string;
  private readonly uploadPath: string;

  constructor(private configService: ConfigService) {
    this.storageType =
      this.configService.get<string>('STORAGE_TYPE') || 'local';
    this.uploadPath =
      this.configService.get<string>('UPLOAD_PATH') || './uploads';
  }

  async uploadFile(
    file: Express.Multer.File,
    folder: string,
  ): Promise<string> {
    if (this.storageType === 'local') {
      return this.uploadFileLocally(file, folder);
    } else if (this.storageType === 's3') {
      return this.uploadFileToS3(file, folder);
    }

    throw new InternalServerErrorException('Invalid storage type configured');
  }

  private async uploadFileLocally(
    file: Express.Multer.File,
    folder: string,
  ): Promise<string> {
    try {
      // Create full path
      const uploadDir = path.join(this.uploadPath, folder);

      // Create directory if it doesn't exist
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      // Generate unique filename
      const timestamp = Date.now();
      const filename = `${timestamp}-${file.originalname}`;
      const filePath = path.join(uploadDir, filename);

      // Write file
      fs.writeFileSync(filePath, file.buffer);

      // Return relative URL
      return `/${folder}/${filename}`;
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to upload file: ${error.message}`,
      );
    }
  }

  private async uploadFileToS3(
    file: Express.Multer.File,
    folder: string,
  ): Promise<string> {
    // TODO: Implement S3 upload using AWS SDK
    // This is a placeholder for S3 implementation
    throw new InternalServerErrorException('S3 storage not yet implemented');
  }

  async deleteFile(fileUrl: string): Promise<void> {
    if (this.storageType === 'local') {
      return this.deleteFileLocally(fileUrl);
    } else if (this.storageType === 's3') {
      return this.deleteFileFromS3(fileUrl);
    }

    throw new InternalServerErrorException('Invalid storage type configured');
  }

  private async deleteFileLocally(fileUrl: string): Promise<void> {
    try {
      const filePath = path.join(this.uploadPath, fileUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to delete file: ${error.message}`,
      );
    }
  }

  private async deleteFileFromS3(fileUrl: string): Promise<void> {
    // TODO: Implement S3 delete using AWS SDK
    throw new InternalServerErrorException(
      'S3 file deletion not yet implemented',
    );
  }

  getFileUrl(key: string): string {
    if (this.storageType === 'local') {
      return `${this.uploadPath}/${key}`;
    } else if (this.storageType === 's3') {
      const bucket = this.configService.get<string>('AWS_S3_BUCKET');
      const region = this.configService.get<string>('AWS_REGION');
      return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
    }

    throw new InternalServerErrorException('Invalid storage type configured');
  }
}
