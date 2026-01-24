import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ClaimDocument,
  DocumentStatus,
  DocumentType,
} from '../claims/entities/claim-document.entity';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(ClaimDocument)
    private readonly claimDocumentRepository: Repository<ClaimDocument>,
    private readonly storageService: StorageService,
  ) {}

  async uploadDocument(
    file: Express.Multer.File,
    claimId: string,
    documentType: DocumentType,
    userId: string,
  ): Promise<ClaimDocument> {
    try {
      // Upload file to storage
      const folder = `claims/${claimId}`;
      const fileUrl = await this.storageService.uploadFile(file, folder);

      // Create document record
      const document = this.claimDocumentRepository.create({
        claimId,
        documentType,
        fileName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype,
        fileUrl,
        uploadedById: userId,
        status: DocumentStatus.PENDING,
      });

      return await this.claimDocumentRepository.save(document);
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to upload document: ${error.message}`,
      );
    }
  }

  async getDocument(id: string): Promise<ClaimDocument> {
    const document = await this.claimDocumentRepository.findOne({
      where: { id },
      relations: ['claim', 'uploadedBy', 'verifiedBy'],
    });

    if (!document) {
      throw new NotFoundException(`Document with ID ${id} not found`);
    }

    return document;
  }

  async getClaimDocuments(claimId: string): Promise<ClaimDocument[]> {
    return await this.claimDocumentRepository.find({
      where: { claimId },
      relations: ['uploadedBy', 'verifiedBy'],
      order: { uploadedAt: 'DESC' },
    });
  }

  async verifyDocument(
    id: string,
    userId: string,
    notes?: string,
  ): Promise<ClaimDocument> {
    const document = await this.getDocument(id);

    document.status = DocumentStatus.VERIFIED;
    document.verifiedById = userId;
    document.verifiedAt = new Date();

    return await this.claimDocumentRepository.save(document);
  }

  async deleteDocument(id: string): Promise<void> {
    const document = await this.getDocument(id);

    try {
      // Delete file from storage
      await this.storageService.deleteFile(document.fileUrl);

      // Delete document record
      await this.claimDocumentRepository.remove(document);
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to delete document: ${error.message}`,
      );
    }
  }
}
