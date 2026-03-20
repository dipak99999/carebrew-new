import {
  Controller,
  Post,
  Delete,
  Get,
  Body,
  Param,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  BadRequestException,
  HttpStatus,
  HttpCode,
  Query,
  Res,
  NotFoundException,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
  ApiBody,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { Response } from 'express';
import { StorageService } from './storage.service';
import { DeleteFileDto } from './dto/upload-file.dto';
import {
  FileUploadResponse,
  MultipleFileUploadResponse,
  FileDeleteResponse,
  FileCategory,
} from './interfaces/uploaded-file.interface';
import { createReadStream, existsSync } from 'fs';
import { join } from 'path';

@ApiTags('Storage')
@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload a single file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'File to upload',
        },
        category: {
          type: 'string',
          enum: Object.values(FileCategory),
          description: 'File category (optional)',
        },
        description: {
          type: 'string',
          description: 'File description (optional)',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'File uploaded successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid file or file type not allowed',
  })
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<FileUploadResponse> {
    try {
      if (!file) {
        throw new BadRequestException('No file provided');
      }

      const uploadedFile = await this.storageService.processUploadedFile(file);

      return {
        success: true,
        message: 'File uploaded successfully',
        file: uploadedFile,
      };
    } catch (error) {
      return {
        success: false,
        message: 'File upload failed',
        error: error.message,
      };
    }
  }

  @Post('upload-multiple')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FilesInterceptor('files', 10)) // Max 10 files
  @ApiOperation({ summary: 'Upload multiple files' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'Files to upload (max 10)',
        },
      },
      required: ['files'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Files uploaded successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid files or file types not allowed',
  })
  async uploadMultipleFiles(
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<MultipleFileUploadResponse> {
    try {
      if (!files || files.length === 0) {
        throw new BadRequestException('No files provided');
      }

      if (files.length > 10) {
        throw new BadRequestException('Maximum 10 files allowed');
      }

      const uploadedFiles = await this.storageService.processUploadedFiles(files);

      return {
        success: true,
        message: `${uploadedFiles.length} files uploaded successfully`,
        files: uploadedFiles,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Files upload failed',
        error: error.message,
      };
    }
  }

  @Delete('delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a file' })
  @ApiBody({ type: DeleteFileDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'File deleted successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'File not found',
  })
  async deleteFile(@Body() deleteFileDto: DeleteFileDto): Promise<FileDeleteResponse> {
    try {
      return await this.storageService.deleteFile(
        deleteFileDto.filename,
        deleteFileDto.category,
      );
    } catch (error) {
      return {
        success: false,
        message: 'File deletion failed',
        error: error.message,
      };
    }
  }

  @Get('files/:category/:filename')
  @ApiOperation({ summary: 'Serve a file' })
  @ApiParam({
    name: 'category',
    enum: FileCategory,
    description: 'File category',
  })
  @ApiParam({
    name: 'filename',
    description: 'Filename to retrieve',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'File served successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'File not found',
  })
  async serveFile(
    @Param('category') category: FileCategory,
    @Param('filename') filename: string,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const filePath = this.storageService.getFilePath(filename, category);

      if (!existsSync(filePath)) {
        throw new NotFoundException('File not found');
      }

      const fileInfo = this.storageService.getFileInfo(filename, category);

      if (!fileInfo) {
        throw new NotFoundException('File not found');
      }

      // Set appropriate headers
      res.setHeader('Content-Type', fileInfo.mimeType);
      res.setHeader('Content-Length', fileInfo.size);
      res.setHeader('Content-Disposition', `inline; filename="${fileInfo.originalName}"`);

      // Stream the file
      const fileStream = createReadStream(filePath);
      fileStream.pipe(res);
    } catch (error) {
      if (error instanceof NotFoundException) {
        res.status(HttpStatus.NOT_FOUND).json({
          success: false,
          message: 'File not found',
        });
      } else {
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          success: false,
          message: 'Error serving file',
          error: error.message,
        });
      }
    }
  }

  @Get('info/:category/:filename')
  @ApiOperation({ summary: 'Get file information' })
  @ApiParam({
    name: 'category',
    enum: FileCategory,
    description: 'File category',
  })
  @ApiParam({
    name: 'filename',
    description: 'Filename to get info for',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'File information retrieved successfully',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'File not found',
  })
  async getFileInfo(
    @Param('category') category: FileCategory,
    @Param('filename') filename: string,
  ) {
    try {
      const fileInfo = this.storageService.getFileInfo(filename, category);

      if (!fileInfo) {
        throw new NotFoundException('File not found');
      }

      return {
        success: true,
        message: 'File information retrieved successfully',
        file: fileInfo,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to get file information',
        error: error.message,
      };
    }
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get storage statistics' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Storage statistics retrieved successfully',
  })
  async getStorageStats() {
    try {
      const stats = this.storageService.getStorageStats();

      return {
        success: true,
        message: 'Storage statistics retrieved successfully',
        stats,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to get storage statistics',
        error: error.message,
      };
    }
  }

  @Get('exists/:category/:filename')
  @ApiOperation({ summary: 'Check if file exists' })
  @ApiParam({
    name: 'category',
    enum: FileCategory,
    description: 'File category',
  })
  @ApiParam({
    name: 'filename',
    description: 'Filename to check',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'File existence check completed',
  })
  async checkFileExists(
    @Param('category') category: FileCategory,
    @Param('filename') filename: string,
  ) {
    try {
      const exists = this.storageService.fileExists(filename, category);

      return {
        success: true,
        message: exists ? 'File exists' : 'File does not exist',
        exists,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to check file existence',
        error: error.message,
      };
    }
  }
}
