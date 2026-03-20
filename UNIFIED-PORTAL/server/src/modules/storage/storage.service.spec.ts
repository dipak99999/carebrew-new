import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { StorageService } from './storage.service';
import { FileCategory } from './interfaces/uploaded-file.interface';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

// Mock fs module
jest.mock('fs');

describe('StorageService', () => {
  let service: StorageService;
  let configService: ConfigService;

  const mockConfigService = {
    get: jest.fn((key: string) => {
      const config = {
        UPLOAD_PATH: './uploads',
        STORAGE_TYPE: 'local',
        MAX_FILE_SIZE: '52428800',
        BASE_URL: 'http://localhost:3001',
        API_PREFIX: 'api/v1',
      };
      return config[key];
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StorageService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<StorageService>(StorageService);
    configService = module.get<ConfigService>(ConfigService);

    // Mock fs functions
    (fs.existsSync as jest.Mock).mockReturnValue(true);
    (fs.mkdirSync as jest.Mock).mockImplementation(() => {});
    (fs.statSync as jest.Mock).mockReturnValue({ size: 1024 });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('processUploadedFile', () => {
    it('should process uploaded file successfully', async () => {
      const mockFile: Express.Multer.File = {
        fieldname: 'file',
        originalname: 'test.jpg',
        encoding: '7bit',
        mimetype: 'image/jpeg',
        size: 1024,
        filename: '123456-uuid-test.jpg',
        path: './uploads/avatars/123456-uuid-test.jpg',
        destination: './uploads/avatars',
        stream: null,
        buffer: Buffer.from(''),
      };

      const result = await service.processUploadedFile(mockFile);

      expect(result).toHaveProperty('filename', '123456-uuid-test.jpg');
      expect(result).toHaveProperty('originalName', 'test.jpg');
      expect(result).toHaveProperty('size', 1024);
      expect(result).toHaveProperty('mimeType', 'image/jpeg');
      expect(result).toHaveProperty('url');
      expect(result.url).toContain('http://localhost:3001/api/v1/storage/files');
    });

    it('should throw BadRequestException if no file provided', async () => {
      await expect(service.processUploadedFile(null)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException if file size exceeds limit', async () => {
      const mockFile: Express.Multer.File = {
        fieldname: 'file',
        originalname: 'large.jpg',
        encoding: '7bit',
        mimetype: 'image/jpeg',
        size: 100000000, // 100MB - exceeds 50MB limit
        filename: '123456-uuid-large.jpg',
        path: './uploads/avatars/123456-uuid-large.jpg',
        destination: './uploads/avatars',
        stream: null,
        buffer: Buffer.from(''),
      };

      await expect(service.processUploadedFile(mockFile)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('processUploadedFiles', () => {
    it('should process multiple uploaded files successfully', async () => {
      const mockFiles: Express.Multer.File[] = [
        {
          fieldname: 'files',
          originalname: 'test1.jpg',
          encoding: '7bit',
          mimetype: 'image/jpeg',
          size: 1024,
          filename: '123456-uuid-test1.jpg',
          path: './uploads/avatars/123456-uuid-test1.jpg',
          destination: './uploads/avatars',
          stream: null,
          buffer: Buffer.from(''),
        },
        {
          fieldname: 'files',
          originalname: 'test2.jpg',
          encoding: '7bit',
          mimetype: 'image/jpeg',
          size: 2048,
          filename: '123456-uuid-test2.jpg',
          path: './uploads/avatars/123456-uuid-test2.jpg',
          destination: './uploads/avatars',
          stream: null,
          buffer: Buffer.from(''),
        },
      ];

      const results = await service.processUploadedFiles(mockFiles);

      expect(results).toHaveLength(2);
      expect(results[0]).toHaveProperty('filename', '123456-uuid-test1.jpg');
      expect(results[1]).toHaveProperty('filename', '123456-uuid-test2.jpg');
    });

    it('should throw BadRequestException if no files provided', async () => {
      await expect(service.processUploadedFiles([])).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('deleteFile', () => {
    it('should delete file successfully', async () => {
      (fs.existsSync as jest.Mock).mockReturnValue(true);
      const unlinkMock = jest.fn().mockResolvedValue(undefined);
      jest.spyOn(fs.promises, 'unlink' as any).mockImplementation(unlinkMock);

      const result = await service.deleteFile('test.jpg', FileCategory.AVATAR);

      expect(result).toEqual({
        success: true,
        message: 'File deleted successfully',
      });
    });

    it('should throw NotFoundException if file does not exist', async () => {
      (fs.existsSync as jest.Mock).mockReturnValue(false);

      await expect(
        service.deleteFile('nonexistent.jpg', FileCategory.AVATAR),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getFileUrl', () => {
    it('should generate correct file URL', () => {
      const url = service.getFileUrl('/avatars/test.jpg');

      expect(url).toBe('http://localhost:3001/api/v1/storage/files/avatars/test.jpg');
    });

    it('should handle relative path without leading slash', () => {
      const url = service.getFileUrl('avatars/test.jpg');

      expect(url).toBe('http://localhost:3001/api/v1/storage/files/avatars/test.jpg');
    });
  });

  describe('fileExists', () => {
    it('should return true if file exists', () => {
      (fs.existsSync as jest.Mock).mockReturnValue(true);

      const exists = service.fileExists('test.jpg', FileCategory.AVATAR);

      expect(exists).toBe(true);
    });

    it('should return false if file does not exist', () => {
      (fs.existsSync as jest.Mock).mockReturnValue(false);

      const exists = service.fileExists('nonexistent.jpg', FileCategory.AVATAR);

      expect(exists).toBe(false);
    });
  });

  describe('getFileInfo', () => {
    it('should return file info if file exists', () => {
      (fs.existsSync as jest.Mock).mockReturnValue(true);
      (fs.statSync as jest.Mock).mockReturnValue({ size: 2048 });

      const info = service.getFileInfo('test.jpg', FileCategory.AVATAR);

      expect(info).toHaveProperty('filename', 'test.jpg');
      expect(info).toHaveProperty('size', 2048);
      expect(info).toHaveProperty('url');
    });

    it('should return null if file does not exist', () => {
      (fs.existsSync as jest.Mock).mockReturnValue(false);

      const info = service.getFileInfo('nonexistent.jpg', FileCategory.AVATAR);

      expect(info).toBeNull();
    });
  });

  describe('getStorageStats', () => {
    it('should return storage statistics', () => {
      const stats = service.getStorageStats();

      expect(stats).toHaveProperty('storageType', 'local');
      expect(stats).toHaveProperty('uploadPath', './uploads');
      expect(stats).toHaveProperty('maxFileSize');
      expect(stats).toHaveProperty('categories');
      expect(stats.categories).toContain(FileCategory.AVATAR);
      expect(stats.categories).toContain(FileCategory.CREDENTIAL);
      expect(stats.categories).toContain(FileCategory.RECORD);
    });
  });

  describe('validateFileType', () => {
    it('should return true for allowed file types', () => {
      const result = service.validateFileType('image/jpeg', [
        'image/jpeg',
        'image/png',
      ]);

      expect(result).toBe(true);
    });

    it('should return false for disallowed file types', () => {
      const result = service.validateFileType('application/exe', [
        'image/jpeg',
        'image/png',
      ]);

      expect(result).toBe(false);
    });
  });

  describe('validateFileSize', () => {
    it('should return true if file size is within limit', () => {
      const result = service.validateFileSize(1024, 2048);

      expect(result).toBe(true);
    });

    it('should return false if file size exceeds limit', () => {
      const result = service.validateFileSize(3072, 2048);

      expect(result).toBe(false);
    });
  });
});
