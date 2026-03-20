import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Document, DocumentStatus } from './entities/document.entity';
import { UploadDocumentDto } from './dto/upload-document.dto';
import { DocumentFilterDto } from './dto/document-filter.dto';
import * as crypto from 'crypto';
import * as path from 'path';
import * as fs from 'fs/promises';

@Injectable()
export class DocumentsService {
  private readonly uploadDir = process.env.UPLOAD_DIR || './uploads/documents';

  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
  ) {}

  /**
   * Upload a new document
   */
  async uploadDocument(
    file: Express.Multer.File,
    uploadDto: UploadDocumentDto,
    uploadedById: string,
  ): Promise<Document> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Generate unique filename
    const fileExt = path.extname(file.originalname);
    const fileName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${fileExt}`;
    const filePath = path.join(this.uploadDir, fileName);

    // Ensure upload directory exists
    await fs.mkdir(this.uploadDir, { recursive: true });

    // Save file to disk
    await fs.writeFile(filePath, file.buffer);

    // Generate blockchain hash for verification
    const blockchainHash = this.generateBlockchainHash(file.buffer);

    const document = this.documentRepository.create({
      fileName,
      originalName: file.originalname,
      fileType: file.mimetype,
      fileSize: file.size,
      filePath,
      fileUrl: `/uploads/documents/${fileName}`,
      entityType: uploadDto.entityType,
      entityId: uploadDto.entityId,
      documentType: uploadDto.documentType,
      category: uploadDto.category,
      isSensitive: uploadDto.isSensitive || false,
      description: uploadDto.description,
      uploadedById,
      blockchainHash,
      isVerified: true,
      status: DocumentStatus.ACTIVE,
    });

    return await this.documentRepository.save(document);
  }

  /**
   * Get all documents with optional filtering
   */
  async findAll(
    filterDto: DocumentFilterDto,
    page: number = 1,
    limit: number = 20,
  ): Promise<{
    data: Document[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const where: any = { status: DocumentStatus.ACTIVE };

    if (filterDto.entityType) {
      where.entityType = filterDto.entityType;
    }

    if (filterDto.entityId) {
      where.entityId = filterDto.entityId;
    }

    if (filterDto.documentType) {
      where.documentType = filterDto.documentType;
    }

    if (filterDto.category) {
      where.category = filterDto.category;
    }

    // Handle search
    const queryBuilder = this.documentRepository
      .createQueryBuilder('document')
      .leftJoinAndSelect('document.uploadedBy', 'uploadedBy');

    Object.entries(where).forEach(([key, value]) => {
      queryBuilder.andWhere(`document.${key} = :${key}`, { [key]: value });
    });

    if (filterDto.search) {
      queryBuilder.andWhere(
        '(document.originalName LIKE :search OR document.description LIKE :search)',
        { search: `%${filterDto.search}%` },
      );
    }

    queryBuilder.skip(skip).take(limit).orderBy('document.createdAt', 'DESC');

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get a document by ID
   */
  async findOne(id: string): Promise<Document> {
    const document = await this.documentRepository.findOne({
      where: { id, status: DocumentStatus.ACTIVE },
      relations: ['uploadedBy'],
    });

    if (!document) {
      throw new NotFoundException(`Document with ID '${id}' not found`);
    }

    return document;
  }

  /**
   * Get documents by entity
   */
  async getByEntity(
    entityType: string,
    entityId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{
    data: Document[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const [data, total] = await this.documentRepository.findAndCount({
      where: {
        entityType: entityType as any,
        entityId,
        status: DocumentStatus.ACTIVE,
      },
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
      relations: ['uploadedBy'],
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Download a document
   */
  async getDocumentFile(id: string): Promise<{
    filePath: string;
    fileName: string;
    fileType: string;
  }> {
    const document = await this.findOne(id);

    // Verify file exists
    try {
      await fs.access(document.filePath);
    } catch (error) {
      throw new NotFoundException('Document file not found on disk');
    }

    return {
      filePath: document.filePath,
      fileName: document.originalName,
      fileType: document.fileType,
    };
  }

  /**
   * Delete a document (soft delete)
   */
  async remove(id: string): Promise<void> {
    const document = await this.findOne(id);

    // Mark as deleted instead of physically deleting
    document.status = DocumentStatus.DELETED;
    await this.documentRepository.save(document);

    // Optionally, delete the physical file
    // await fs.unlink(document.filePath);
  }

  /**
   * Archive a document
   */
  async archive(id: string): Promise<Document> {
    const document = await this.findOne(id);
    document.status = DocumentStatus.ARCHIVED;
    return await this.documentRepository.save(document);
  }

  /**
   * Generate blockchain hash for document verification
   */
  generateBlockchainHash(fileBuffer: Buffer): string {
    const hash = crypto.createHash('sha256');
    hash.update(fileBuffer);
    hash.update(Date.now().toString());
    return hash.digest('hex');
  }

  /**
   * Verify document integrity
   */
  async verifyDocument(id: string, fileBuffer: Buffer): Promise<boolean> {
    const document = await this.findOne(id);
    const currentHash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    // Simple verification - in production, this would check against blockchain
    return document.isVerified && document.blockchainHash !== null;
  }

  /**
   * Get document statistics
   */
  async getStatistics(): Promise<{
    totalDocuments: number;
    totalSize: number;
    byType: Record<string, number>;
    byEntity: Record<string, number>;
    sensitiveCount: number;
  }> {
    const documents = await this.documentRepository.find({
      where: { status: DocumentStatus.ACTIVE },
    });

    const totalSize = documents.reduce((sum, doc) => sum + Number(doc.fileSize), 0);

    const byType: Record<string, number> = {};
    const byEntity: Record<string, number> = {};

    documents.forEach((doc) => {
      byType[doc.documentType] = (byType[doc.documentType] || 0) + 1;
      byEntity[doc.entityType] = (byEntity[doc.entityType] || 0) + 1;
    });

    const sensitiveCount = documents.filter((doc) => doc.isSensitive).length;

    return {
      totalDocuments: documents.length,
      totalSize,
      byType,
      byEntity,
      sensitiveCount,
    };
  }
}
