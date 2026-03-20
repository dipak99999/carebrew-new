import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { BadRequestException } from '@nestjs/common';

// Allowed file types
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_DOCUMENT_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
const ALLOWED_MEDICAL_TYPES = ['application/dicom'];

const ALLOWED_FILE_TYPES = [
  ...ALLOWED_IMAGE_TYPES,
  ...ALLOWED_DOCUMENT_TYPES,
  ...ALLOWED_MEDICAL_TYPES,
];

// File type to subdirectory mapping
const getSubdirectory = (mimetype: string): string => {
  if (ALLOWED_IMAGE_TYPES.includes(mimetype)) {
    return 'avatars';
  }
  if (ALLOWED_DOCUMENT_TYPES.includes(mimetype)) {
    return 'credentials';
  }
  if (ALLOWED_MEDICAL_TYPES.includes(mimetype)) {
    return 'records';
  }
  return 'others';
};

// Ensure upload directories exist
const ensureUploadDirectories = () => {
  const uploadPath = process.env.UPLOAD_PATH || './uploads';
  const subdirectories = ['avatars', 'credentials', 'records', 'others'];

  // Create main upload directory
  if (!existsSync(uploadPath)) {
    mkdirSync(uploadPath, { recursive: true });
  }

  // Create subdirectories
  subdirectories.forEach((dir) => {
    const dirPath = join(uploadPath, dir);
    if (!existsSync(dirPath)) {
      mkdirSync(dirPath, { recursive: true });
    }
  });
};

// Initialize directories on module load
ensureUploadDirectories();

export const multerConfig: MulterOptions = {
  storage: diskStorage({
    destination: (req, file, cb) => {
      const uploadPath = process.env.UPLOAD_PATH || './uploads';
      const subdirectory = getSubdirectory(file.mimetype);
      const destination = join(uploadPath, subdirectory);

      // Ensure directory exists
      if (!existsSync(destination)) {
        mkdirSync(destination, { recursive: true });
      }

      cb(null, destination);
    },
    filename: (req, file, cb) => {
      // Generate unique filename: timestamp-uuid-originalname
      const timestamp = Date.now();
      const uuid = uuidv4();
      const ext = extname(file.originalname);
      const nameWithoutExt = file.originalname.replace(ext, '').replace(/[^a-zA-Z0-9]/g, '-');
      const filename = `${timestamp}-${uuid}-${nameWithoutExt}${ext}`;

      cb(null, filename);
    },
  }),
  fileFilter: (req, file, cb) => {
    // Validate file type
    if (!ALLOWED_FILE_TYPES.includes(file.mimetype)) {
      return cb(
        new BadRequestException(
          `File type not allowed. Allowed types: ${ALLOWED_FILE_TYPES.join(', ')}`,
        ),
        false,
      );
    }
    cb(null, true);
  },
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '52428800', 10), // Default 50MB
  },
};

// Export utility functions
export const getAllowedFileTypes = () => ALLOWED_FILE_TYPES;
export const getMaxFileSize = () => parseInt(process.env.MAX_FILE_SIZE || '52428800', 10);
export const isAllowedFileType = (mimetype: string) => ALLOWED_FILE_TYPES.includes(mimetype);
