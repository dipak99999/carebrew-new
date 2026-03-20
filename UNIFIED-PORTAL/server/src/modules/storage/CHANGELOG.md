# Changelog

All notable changes to the Storage Module will be documented in this file.

## [1.0.0] - 2026-01-24

### Added
- Initial release of Storage Module
- Local file storage support
- File upload functionality (single and multiple)
- File deletion functionality
- File validation (type and size)
- Unique filename generation using timestamp-uuid-originalname pattern
- Automatic subdirectory organization (avatars/, credentials/, records/, others/)
- Support for multiple file types:
  - Images: JPG, JPEG, PNG, GIF, WebP
  - Documents: PDF, DOC, DOCX
  - Medical: DICOM
- RESTful API endpoints:
  - POST /storage/upload - Upload single file
  - POST /storage/upload-multiple - Upload multiple files
  - DELETE /storage/delete - Delete file
  - GET /storage/files/:category/:filename - Serve file
  - GET /storage/info/:category/:filename - Get file info
  - GET /storage/exists/:category/:filename - Check file existence
  - GET /storage/stats - Get storage statistics
- File streaming for efficient file serving
- Comprehensive error handling and logging
- TypeScript interfaces and DTOs
- Custom decorators for file uploads:
  - @ApiFile
  - @ApiFiles
  - @ApiAvatarUpload
  - @ApiCredentialUpload
  - @ApiMedicalRecordUpload
- Utility functions:
  - generateUniqueFilename
  - sanitizeFilename
  - formatBytes
  - getMimeTypeFromExtension
  - getExtensionFromMimeType
  - isImageFile
  - isDocumentFile
  - isMedicalFile
  - isValidFilename
  - generateFileUrl
- File validators:
  - validateFileType
  - validateFileSize
  - validateImageFile
  - validateDocumentFile
  - validateMedicalFile
  - validateMultipleFiles
  - validateFileExtension
- Comprehensive test suite
- Swagger/OpenAPI documentation
- Usage examples and documentation
- Quick start guide
- .gitignore configuration for uploads directory

### Security
- File type whitelist validation
- File size limits
- Path traversal protection
- Filename sanitization
- UUID-based unique naming to prevent collisions

### Configuration
- Environment variable support:
  - STORAGE_TYPE (default: local)
  - UPLOAD_PATH (default: ./uploads)
  - MAX_FILE_SIZE (default: 52428800 bytes / 50MB)
  - BASE_URL (for generating file URLs)
  - API_PREFIX (for generating file URLs)

### Documentation
- README.md - Comprehensive documentation
- QUICKSTART.md - Quick start guide
- CHANGELOG.md - Version history
- examples/usage.example.ts - Code examples
- Inline code comments and JSDoc

## [Future] - Planned Features

### To Be Implemented
- [ ] Cloud storage support (AWS S3, Google Cloud Storage, Azure Blob Storage)
- [ ] Image optimization and resizing
- [ ] Thumbnail generation for images
- [ ] File compression
- [ ] Virus scanning integration
- [ ] CDN integration
- [ ] File metadata storage in database
- [ ] Access control and permissions
- [ ] File versioning
- [ ] Duplicate file detection using file hashes
- [ ] Temporary file cleanup
- [ ] File expiration/TTL
- [ ] Progress tracking for large file uploads
- [ ] Resumable uploads
- [ ] File preview generation
- [ ] Watermarking for images
- [ ] File encryption at rest
- [ ] Audit logging
- [ ] Storage quota management
- [ ] Bulk upload/download with ZIP support
- [ ] WebP conversion for images
- [ ] Video file support
- [ ] Audio file support
- [ ] Archive file support (ZIP, RAR, 7Z)

---

## Version History

- **1.0.0** (2026-01-24) - Initial release with local file storage support

---

## Upgrade Guide

### From 0.x to 1.0.0
This is the initial release. No upgrade needed.

---

## Breaking Changes

### 1.0.0
None - Initial release

---

## Contributors

- CareBrew Development Team

---

## License

Proprietary - CareBrew Team
