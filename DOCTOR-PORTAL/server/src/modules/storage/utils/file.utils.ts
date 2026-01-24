import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';

/**
 * Generate unique filename
 * Format: timestamp-uuid-sanitized-original-name.ext
 */
export function generateUniqueFilename(originalName: string): string {
  const timestamp = Date.now();
  const uuid = uuidv4();
  const ext = extname(originalName);
  const nameWithoutExt = originalName
    .replace(ext, '')
    .replace(/[^a-zA-Z0-9]/g, '-')
    .toLowerCase()
    .substring(0, 50); // Limit filename length

  return `${timestamp}-${uuid}-${nameWithoutExt}${ext}`;
}

/**
 * Sanitize filename by removing special characters
 */
export function sanitizeFilename(filename: string): string {
  const ext = extname(filename);
  const nameWithoutExt = filename.replace(ext, '');
  const sanitized = nameWithoutExt.replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
  return `${sanitized}${ext}`;
}

/**
 * Format bytes to human-readable format
 */
export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

/**
 * Get file extension from filename
 */
export function getFileExtension(filename: string): string {
  return extname(filename).toLowerCase();
}

/**
 * Get MIME type from file extension
 */
export function getMimeTypeFromExtension(filename: string): string {
  const ext = getFileExtension(filename);
  const mimeTypes: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
    '.doc': 'application/msword',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.dicom': 'application/dicom',
    '.dcm': 'application/dicom',
  };

  return mimeTypes[ext] || 'application/octet-stream';
}

/**
 * Get file extension from MIME type
 */
export function getExtensionFromMimeType(mimeType: string): string {
  const extensions: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'application/dicom': '.dicom',
  };

  return extensions[mimeType] || '';
}

/**
 * Check if file is an image
 */
export function isImageFile(mimeType: string): boolean {
  return mimeType.startsWith('image/');
}

/**
 * Check if file is a document
 */
export function isDocumentFile(mimeType: string): boolean {
  const documentTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  return documentTypes.includes(mimeType);
}

/**
 * Check if file is a medical file
 */
export function isMedicalFile(mimeType: string): boolean {
  return mimeType === 'application/dicom';
}

/**
 * Validate filename (no path traversal)
 */
export function isValidFilename(filename: string): boolean {
  // Check for path traversal attempts
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    return false;
  }

  // Check for valid characters
  const validPattern = /^[a-zA-Z0-9-_\.]+$/;
  return validPattern.test(filename);
}

/**
 * Generate file URL
 */
export function generateFileUrl(
  baseUrl: string,
  apiPrefix: string,
  category: string,
  filename: string,
): string {
  const cleanBaseUrl = baseUrl.replace(/\/$/, '');
  const cleanApiPrefix = apiPrefix.replace(/^\/|\/$/g, '');
  return `${cleanBaseUrl}/${cleanApiPrefix}/storage/files/${category}/${filename}`;
}

/**
 * Calculate file hash (for future use - duplicate detection)
 */
export async function calculateFileHash(buffer: Buffer): Promise<string> {
  const crypto = await import('crypto');
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

/**
 * Parse file size from string (e.g., "10MB", "50KB")
 */
export function parseFileSize(sizeString: string): number {
  const units: Record<string, number> = {
    B: 1,
    KB: 1024,
    MB: 1024 * 1024,
    GB: 1024 * 1024 * 1024,
    TB: 1024 * 1024 * 1024 * 1024,
  };

  const match = sizeString.match(/^(\d+(?:\.\d+)?)\s*([A-Z]+)$/i);
  if (!match) {
    throw new Error('Invalid file size format');
  }

  const [, size, unit] = match;
  const multiplier = units[unit.toUpperCase()];

  if (!multiplier) {
    throw new Error('Invalid file size unit');
  }

  return parseFloat(size) * multiplier;
}
