import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PatientRecord } from './entities/patient-record.entity';
import { PatientCase } from '../cases/entities/patient-case.entity';
import { TimelineEvent, EventType, EventCategory } from '../timeline/entities/timeline-event.entity';
import { EmailService } from '@/common/services/email.service';
import {
  CreateRecordDto,
  UpdateRecordDto,
  VerifyRecordDto,
  QueryRecordsDto,
  RequestAdditionalRecordsDto,
  VerificationStatus,
} from './dto';

@Injectable()
export class RecordsService {
  constructor(
    @InjectRepository(PatientRecord)
    private readonly recordRepository: Repository<PatientRecord>,
    @InjectRepository(PatientCase)
    private readonly caseRepository: Repository<PatientCase>,
    @InjectRepository(TimelineEvent)
    private readonly timelineRepository: Repository<TimelineEvent>,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Create a new patient record
   */
  async create(createRecordDto: CreateRecordDto, doctorId?: string): Promise<PatientRecord> {
    // Verify the case exists
    const patientCase = await this.caseRepository.findOne({
      where: { id: createRecordDto.patientCaseId },
    });

    if (!patientCase) {
      throw new NotFoundException(`Case with ID ${createRecordDto.patientCaseId} not found`);
    }

    const record = new PatientRecord();
    record.patientCaseId = createRecordDto.patientCaseId;
    record.title = createRecordDto.title;
    record.description = createRecordDto.description;
    record.recordType = createRecordDto.recordType as any;
    record.fileName = createRecordDto.fileName;
    record.fileUrl = createRecordDto.fileUrl;
    record.mimeType = createRecordDto.mimeType;
    record.fileSize = createRecordDto.fileSize;
    record.isConfidential = createRecordDto.isConfidential ?? false;
    record.notes = createRecordDto.notes;
    record.tags = createRecordDto.tags;
    record.metadata = createRecordDto.metadata;
    record.uploadedById = doctorId;
    record.verificationStatus = VerificationStatus.PENDING;

    const savedRecord = await this.recordRepository.save(record);

    // Update case records count
    await this.caseRepository.increment(
      { id: createRecordDto.patientCaseId },
      'recordsCount',
      1,
    );

    // Create timeline event
    await this.createTimelineEvent(
      createRecordDto.patientCaseId,
      EventType.DOCUMENT_UPLOADED,
      'Document Uploaded',
      `Document "${createRecordDto.title}" was uploaded`,
      doctorId,
      { recordId: savedRecord.id, recordType: createRecordDto.recordType },
      EventCategory.DOCUMENT,
    );

    return savedRecord;
  }

  /**
   * Find all records with filters and pagination
   */
  async findAll(query: QueryRecordsDto): Promise<{ data: PatientRecord[]; total: number; page: number; limit: number }> {
    const {
      patientCaseId,
      recordType,
      category,
      verificationStatus,
      isConfidential,
      search,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.recordRepository
      .createQueryBuilder('record')
      .leftJoinAndSelect('record.patientCase', 'patientCase');

    // Filters
    if (patientCaseId) {
      queryBuilder.andWhere('record.patientCaseId = :patientCaseId', { patientCaseId });
    }

    if (recordType) {
      queryBuilder.andWhere('record.recordType = :recordType', { recordType });
    }

    if (category) {
      queryBuilder.andWhere('record.category = :category', { category });
    }

    if (verificationStatus) {
      queryBuilder.andWhere('record.verificationStatus = :verificationStatus', { verificationStatus });
    }

    if (isConfidential !== undefined) {
      queryBuilder.andWhere('record.isConfidential = :isConfidential', { isConfidential });
    }

    // Search
    if (search) {
      queryBuilder.andWhere(
        '(record.title LIKE :search OR record.description LIKE :search OR record.fileName LIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Sorting
    const allowedSortFields = ['createdAt', 'updatedAt', 'title', 'recordType'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`record.${sortField}`, sortOrder);

    // Pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
    };
  }

  /**
   * Get a single record by ID
   */
  async findOne(id: string): Promise<PatientRecord> {
    const record = await this.recordRepository.findOne({
      where: { id },
      relations: ['patientCase'],
    });

    if (!record) {
      throw new NotFoundException(`Record with ID ${id} not found`);
    }

    return record;
  }

  /**
   * Update a record
   */
  async update(id: string, updateRecordDto: UpdateRecordDto, doctorId?: string): Promise<PatientRecord> {
    const record = await this.findOne(id);

    Object.assign(record, updateRecordDto);
    const updatedRecord = await this.recordRepository.save(record);

    // Create timeline event
    await this.createTimelineEvent(
      record.patientCaseId,
      EventType.SYSTEM_NOTE,
      'Document Updated',
      `Document "${record.title}" was updated`,
      doctorId,
      { recordId: id },
      EventCategory.DOCUMENT,
    );

    return updatedRecord;
  }

  /**
   * Verify a record
   */
  async verify(id: string, verifyRecordDto: VerifyRecordDto, doctorId?: string): Promise<PatientRecord> {
    const record = await this.findOne(id);
    const { verificationStatus, verificationNotes, rejectionReason } = verifyRecordDto;

    // Validate rejection reason
    if (verificationStatus === VerificationStatus.FAILED && !rejectionReason) {
      throw new BadRequestException('Rejection reason is required when marking a record as failed');
    }

    record.verificationStatus = verificationStatus;
    record.verificationNotes = verificationNotes;
    record.rejectionReason = rejectionReason;

    if (verificationStatus === VerificationStatus.VERIFIED) {
      record.verifiedAt = new Date();
      record.verifiedById = doctorId;
    } else if (verificationStatus === VerificationStatus.FAILED) {
      record.verificationNotes = verificationNotes
        ? `${verificationNotes}\n\nRejection Reason: ${rejectionReason}`
        : `Rejection Reason: ${rejectionReason}`;
    }

    const updatedRecord = await this.recordRepository.save(record);

    // Create timeline event
    const eventType = verificationStatus === VerificationStatus.VERIFIED
      ? EventType.DOCUMENT_VERIFIED
      : EventType.DOCUMENT_REJECTED;

    const eventTitle = verificationStatus === VerificationStatus.VERIFIED
      ? 'Document Verified'
      : 'Document Verification Failed';

    const eventDescription = verificationStatus === VerificationStatus.VERIFIED
      ? `Document "${record.title}" was verified`
      : `Document "${record.title}" verification failed: ${rejectionReason || 'No reason provided'}`;

    await this.createTimelineEvent(
      record.patientCaseId,
      eventType,
      eventTitle,
      eventDescription,
      doctorId,
      { recordId: id, verificationStatus, rejectionReason },
      EventCategory.DOCUMENT,
    );

    return updatedRecord;
  }

  /**
   * Anchor record to blockchain
   */
  async anchorToBlockchain(id: string, blockchainHash: string, doctorId?: string): Promise<PatientRecord> {
    const record = await this.findOne(id);

    record.blockchainHash = blockchainHash;
    record.blockchainAnchoredAt = new Date();
    record.blockchainAnchored = true;

    const updatedRecord = await this.recordRepository.save(record);

    // Create timeline event
    await this.createTimelineEvent(
      record.patientCaseId,
      EventType.SYSTEM_NOTE,
      'Document Anchored to Blockchain',
      `Document "${record.title}" was anchored to blockchain with hash ${blockchainHash.substring(0, 10)}...`,
      doctorId,
      { recordId: id, blockchainHash },
      EventCategory.SYSTEM,
    );

    return updatedRecord;
  }

  /**
   * Download a record
   */
  async download(id: string): Promise<PatientRecord> {
    const record = await this.findOne(id);

    // Update access log
    const accessEntry = {
      accessedAt: new Date(),
      action: 'download',
    };

    const accessLog = record.accessLog || [];
    accessLog.push(accessEntry);
    record.accessLog = accessLog;

    await this.recordRepository.save(record);

    return record;
  }

  /**
   * Request additional records from patient
   */
  async requestAdditionalRecords(
    requestDto: RequestAdditionalRecordsDto,
    doctorId?: string,
  ): Promise<void> {
    const patientCase = await this.caseRepository.findOne({
      where: { id: requestDto.patientCaseId },
      relations: ['doctor'],
    });

    if (!patientCase) {
      throw new NotFoundException(`Case with ID ${requestDto.patientCaseId} not found`);
    }

    // Send email to patient (this would be the patient's email from the case)
    const patientEmail = patientCase.patientEmail;
    const doctorName = patientCase.doctor
      ? `Dr. ${patientCase.doctor.firstName} ${patientCase.doctor.lastName}`
      : 'Your doctor';

    // Note: This assumes you have an email template for requesting records
    // You can create this template in the email service later
    console.log(`Email would be sent to ${patientEmail} requesting additional documents`);

    // Create timeline event
    await this.createTimelineEvent(
      requestDto.patientCaseId,
      EventType.SYSTEM_NOTE,
      'Additional Records Requested',
      `Doctor requested additional records: ${requestDto.requestTitle}`,
      doctorId,
      {
        requestTitle: requestDto.requestTitle,
        requestedDocuments: requestDto.requestedDocuments,
        urgency: requestDto.urgency,
      },
      EventCategory.DOCUMENT,
    );
  }

  /**
   * Get records by case ID
   */
  async getRecordsByCase(caseId: string): Promise<PatientRecord[]> {
    return this.recordRepository.find({
      where: { patientCaseId: caseId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get record statistics
   */
  async getRecordStats(caseId?: string): Promise<any> {
    const where = caseId ? { patientCaseId: caseId } : {};

    const [
      totalRecords,
      pendingRecords,
      verifiedRecords,
      failedRecords,
      blockchainAnchoredRecords,
    ] = await Promise.all([
      this.recordRepository.count({ where }),
      this.recordRepository.count({ where: { ...where, verificationStatus: VerificationStatus.PENDING } }),
      this.recordRepository.count({ where: { ...where, verificationStatus: VerificationStatus.VERIFIED } }),
      this.recordRepository.count({ where: { ...where, verificationStatus: VerificationStatus.FAILED } }),
      this.recordRepository.count({ where: { ...where, blockchainAnchored: true } }),
    ]);

    return {
      totalRecords,
      pendingRecords,
      verifiedRecords,
      failedRecords,
      blockchainAnchoredRecords,
      verificationRate: totalRecords > 0 ? ((verifiedRecords / totalRecords) * 100).toFixed(2) : 0,
    };
  }

  /**
   * Soft delete a record
   */
  async remove(id: string, doctorId?: string): Promise<void> {
    const record = await this.findOne(id);
    await this.recordRepository.softDelete(id);

    // Decrement case records count
    await this.caseRepository.decrement(
      { id: record.patientCaseId },
      'recordsCount',
      1,
    );

    // Create timeline event
    await this.createTimelineEvent(
      record.patientCaseId,
      EventType.SYSTEM_NOTE,
      'Document Deleted',
      `Document "${record.title}" was deleted`,
      doctorId,
      { recordId: id },
      EventCategory.DOCUMENT,
    );
  }

  /**
   * Create timeline event helper
   */
  private async createTimelineEvent(
    caseId: string,
    eventType: EventType,
    title: string,
    description: string,
    performedBy?: string,
    metadata?: any,
    eventCategory: EventCategory = EventCategory.DOCUMENT,
  ): Promise<void> {
    const timelineEvent = this.timelineRepository.create({
      patientCaseId: caseId,
      eventType,
      eventCategory,
      title,
      description,
      actorId: performedBy || 'system',
      actorType: performedBy ? 'doctor' : 'system',
      actorName: performedBy ? 'Doctor' : 'System',
      doctorId: performedBy,
      metadata,
      isSystemGenerated: !performedBy,
    });

    await this.timelineRepository.save(timelineEvent);
  }
}
