/**
 * Allowed file MIME types
 */
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
];

export const ALLOWED_DOCUMENT_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const ALLOWED_MEDICAL_TYPES = ['application/dicom'];

export const ALLOWED_FILE_TYPES = [
  ...ALLOWED_IMAGE_TYPES,
  ...ALLOWED_DOCUMENT_TYPES,
  ...ALLOWED_MEDICAL_TYPES,
];

/**
 * File extensions mapping
 */
export const FILE_EXTENSIONS = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/dicom': ['.dicom', '.dcm'],
};

/**
 * Maximum file sizes per category (in bytes)
 */
export const MAX_FILE_SIZES = {
  IMAGE: 10 * 1024 * 1024, // 10MB
  DOCUMENT: 50 * 1024 * 1024, // 50MB
  MEDICAL: 100 * 1024 * 1024, // 100MB
  DEFAULT: 50 * 1024 * 1024, // 50MB
};

/**
 * File type descriptions for error messages
 */
export const FILE_TYPE_DESCRIPTIONS = {
  IMAGE: 'Images (JPG, PNG, GIF, WebP)',
  DOCUMENT: 'Documents (PDF, DOC, DOCX)',
  MEDICAL: 'Medical files (DICOM)',
};
