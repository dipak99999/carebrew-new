import { applyDecorators, UseInterceptors } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes } from '@nestjs/swagger';
import { FileCategory } from '../interfaces/uploaded-file.interface';

/**
 * Decorator for single file upload
 */
export function ApiFile(
  fieldName: string = 'file',
  required: boolean = true,
) {
  return applyDecorators(
    UseInterceptors(FileInterceptor(fieldName)),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      schema: {
        type: 'object',
        required: required ? [fieldName] : [],
        properties: {
          [fieldName]: {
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
      },
    }),
  );
}

/**
 * Decorator for multiple files upload
 */
export function ApiFiles(
  fieldName: string = 'files',
  maxCount: number = 10,
  required: boolean = true,
) {
  return applyDecorators(
    UseInterceptors(FilesInterceptor(fieldName, maxCount)),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      schema: {
        type: 'object',
        required: required ? [fieldName] : [],
        properties: {
          [fieldName]: {
            type: 'array',
            items: {
              type: 'string',
              format: 'binary',
            },
            description: `Files to upload (max ${maxCount})`,
          },
          category: {
            type: 'string',
            enum: Object.values(FileCategory),
            description: 'File category (optional)',
          },
        },
      },
    }),
  );
}

/**
 * Decorator for avatar upload
 */
export function ApiAvatarUpload(fieldName: string = 'avatar') {
  return applyDecorators(
    UseInterceptors(FileInterceptor(fieldName)),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      schema: {
        type: 'object',
        required: [fieldName],
        properties: {
          [fieldName]: {
            type: 'string',
            format: 'binary',
            description: 'Avatar image file (JPG, PNG, GIF, WebP)',
          },
        },
      },
    }),
  );
}

/**
 * Decorator for credential document upload
 */
export function ApiCredentialUpload(fieldName: string = 'credential') {
  return applyDecorators(
    UseInterceptors(FileInterceptor(fieldName)),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      schema: {
        type: 'object',
        required: [fieldName],
        properties: {
          [fieldName]: {
            type: 'string',
            format: 'binary',
            description: 'Credential document (PDF, DOC, DOCX)',
          },
        },
      },
    }),
  );
}

/**
 * Decorator for medical record upload
 */
export function ApiMedicalRecordUpload(fieldName: string = 'record') {
  return applyDecorators(
    UseInterceptors(FileInterceptor(fieldName)),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      schema: {
        type: 'object',
        required: [fieldName],
        properties: {
          [fieldName]: {
            type: 'string',
            format: 'binary',
            description: 'Medical record file (DICOM)',
          },
        },
      },
    }),
  );
}
