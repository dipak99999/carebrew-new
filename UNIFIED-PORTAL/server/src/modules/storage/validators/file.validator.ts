import { BadRequestException } from '@nestjs/common';
import {
  ALLOWED_FILE_TYPES,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_DOCUMENT_TYPES,
  ALLOWED_MEDICAL_TYPES,
  MAX_FILE_SIZES,
} from '../constants/file-types.constants';
import { formatBytes } from '../utils/file.utils';

/**
 * Validate file type
 */
export function validateFileType(
  file: Express.Multer.File,
  allowedTypes?: string[],
): void {
  const types = allowedTypes || ALLOWED_FILE_TYPES;

  if (!types.includes(file.mimetype)) {
    throw new BadRequestException(
      `File type not allowed. Allowed types: ${types.join(', ')}`,
    );
  }
}

/**
 * Validate file size
 */
export function validateFileSize(
  file: Express.Multer.File,
  maxSize?: number,
): void {
  const limit = maxSize || MAX_FILE_SIZES.DEFAULT;

  if (file.size > limit) {
    throw new BadRequestException(
      `File size exceeds maximum allowed size of ${formatBytes(limit)}. Your file: ${formatBytes(file.size)}`,
    );
  }
}

/**
 * Validate image file
 */
export function validateImageFile(file: Express.Multer.File): void {
  validateFileType(file, ALLOWED_IMAGE_TYPES);
  validateFileSize(file, MAX_FILE_SIZES.IMAGE);
}

/**
 * Validate document file
 */
export function validateDocumentFile(file: Express.Multer.File): void {
  validateFileType(file, ALLOWED_DOCUMENT_TYPES);
  validateFileSize(file, MAX_FILE_SIZES.DOCUMENT);
}

/**
 * Validate medical file
 */
export function validateMedicalFile(file: Express.Multer.File): void {
  validateFileType(file, ALLOWED_MEDICAL_TYPES);
  validateFileSize(file, MAX_FILE_SIZES.MEDICAL);
}

/**
 * Validate file exists
 */
export function validateFileExists(file: Express.Multer.File): void {
  if (!file) {
    throw new BadRequestException('No file provided');
  }
}

/**
 * Validate multiple files
 */
export function validateMultipleFiles(
  files: Express.Multer.File[],
  maxCount: number = 10,
): void {
  if (!files || files.length === 0) {
    throw new BadRequestException('No files provided');
  }

  if (files.length > maxCount) {
    throw new BadRequestException(`Maximum ${maxCount} files allowed`);
  }

  files.forEach((file, index) => {
    try {
      validateFileExists(file);
      validateFileType(file);
      validateFileSize(file);
    } catch (error) {
      throw new BadRequestException(`File ${index + 1}: ${error.message}`);
    }
  });
}

/**
 * Validate file extension matches MIME type
 */
export function validateFileExtension(file: Express.Multer.File): void {
  const ext = file.originalname.split('.').pop()?.toLowerCase();
  const expectedExts: Record<string, string[]> = {
    'image/jpeg': ['jpg', 'jpeg'],
    'image/png': ['png'],
    'image/gif': ['gif'],
    'image/webp': ['webp'],
    'application/pdf': ['pdf'],
    'application/msword': ['doc'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
    'application/dicom': ['dicom', 'dcm'],
  };

  const expected = expectedExts[file.mimetype];
  if (expected && ext && !expected.includes(ext)) {
    throw new BadRequestException(
      `File extension .${ext} does not match MIME type ${file.mimetype}`,
    );
  }
}

/**
 * Comprehensive file validation
 */
export function validateFile(
  file: Express.Multer.File,
  options?: {
    allowedTypes?: string[];
    maxSize?: number;
    validateExtension?: boolean;
  },
): void {
  validateFileExists(file);
  validateFileType(file, options?.allowedTypes);
  validateFileSize(file, options?.maxSize);

  if (options?.validateExtension) {
    validateFileExtension(file);
  }
}
