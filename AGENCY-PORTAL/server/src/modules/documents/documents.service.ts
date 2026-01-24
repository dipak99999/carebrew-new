import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Document, DocumentType } from './entities/document.entity';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { QueryDocumentsDto } from './dto/query-documents.dto';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(Document)
    private documentsRepository: Repository<Document>,
  ) {}

  async create(
    createDocumentDto: CreateDocumentDto,
    agencyId: string,
    uploadedBy: string,
  ): Promise<Document> {
    const document = this.documentsRepository.create({
      ...createDocumentDto,
      agencyId,
      uploadedBy,
    });

    return await this.documentsRepository.save(document);
  }

  async findAll(
    queryDto: QueryDocumentsDto,
    agencyId: string,
  ): Promise<{ data: Document[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 20, patientId, documentType, status, search } = queryDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.documentsRepository
      .createQueryBuilder('document')
      .leftJoinAndSelect('document.patient', 'patient')
      .leftJoinAndSelect('document.uploadedByUser', 'uploadedByUser')
      .where('document.agencyId = :agencyId', { agencyId });

    if (patientId) {
      queryBuilder.andWhere('document.patientId = :patientId', { patientId });
    }

    if (documentType) {
      queryBuilder.andWhere('document.documentType = :documentType', { documentType });
    }

    if (status) {
      queryBuilder.andWhere('document.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        '(document.documentName LIKE :search OR document.fileName LIKE :search OR document.description LIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [data, total] = await queryBuilder
      .orderBy('document.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string, agencyId: string): Promise<Document> {
    const document = await this.documentsRepository.findOne({
      where: { id, agencyId },
      relations: ['patient', 'uploadedByUser'],
    });

    if (!document) {
      throw new NotFoundException(`Document with ID ${id} not found`);
    }

    return document;
  }

  async update(
    id: string,
    updateDocumentDto: UpdateDocumentDto,
    agencyId: string,
  ): Promise<Document> {
    const document = await this.findOne(id, agencyId);

    Object.assign(document, updateDocumentDto);

    return await this.documentsRepository.save(document);
  }

  async remove(id: string, agencyId: string): Promise<void> {
    const document = await this.findOne(id, agencyId);
    await this.documentsRepository.remove(document);
  }

  async share(
    id: string,
    teamMemberIds: string[],
    agencyId: string,
    sharedBy: string,
  ): Promise<Document> {
    const document = await this.findOne(id, agencyId);

    // Merge existing sharedWith array with new team members
    const existingSharedWith = document.sharedWith || [];
    const updatedSharedWith = [...new Set([...existingSharedWith, ...teamMemberIds])];

    document.sharedWith = updatedSharedWith;

    // Log the share action
    const accessLog = document.accessLog || [];
    accessLog.push({
      userId: sharedBy,
      userName: 'System', // This should be fetched from the user service
      accessedAt: new Date(),
      action: `Shared with ${teamMemberIds.length} team member(s)`,
    });
    document.accessLog = accessLog;

    return await this.documentsRepository.save(document);
  }

  async getByPatient(patientId: string, agencyId: string): Promise<Document[]> {
    return await this.documentsRepository.find({
      where: { patientId, agencyId },
      relations: ['uploadedByUser'],
      order: { createdAt: 'DESC' },
    });
  }

  async getByType(
    documentType: DocumentType,
    agencyId: string,
  ): Promise<Document[]> {
    return await this.documentsRepository.find({
      where: { documentType, agencyId },
      relations: ['patient', 'uploadedByUser'],
      order: { createdAt: 'DESC' },
    });
  }
}
