import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClinicalNote } from './entities/clinical-note.entity';
import { PatientCase } from '../cases/entities/patient-case.entity';
import { TimelineEvent, EventType, EventCategory } from '../timeline/entities/timeline-event.entity';
import {
  CreateClinicalNoteDto,
  UpdateClinicalNoteDto,
  QueryClinicalNotesDto,
} from './dto';

@Injectable()
export class ClinicalNotesService {
  constructor(
    @InjectRepository(ClinicalNote)
    private readonly noteRepository: Repository<ClinicalNote>,
    @InjectRepository(PatientCase)
    private readonly caseRepository: Repository<PatientCase>,
    @InjectRepository(TimelineEvent)
    private readonly timelineRepository: Repository<TimelineEvent>,
  ) {}

  /**
   * Create a new clinical note
   */
  async create(createNoteDto: CreateClinicalNoteDto, doctorId?: string): Promise<ClinicalNote> {
    const patientCase = await this.caseRepository.findOne({
      where: { id: createNoteDto.patientCaseId },
    });

    if (!patientCase) {
      throw new NotFoundException(`Case with ID ${createNoteDto.patientCaseId} not found`);
    }

    const note = new ClinicalNote();
    note.patientCaseId = createNoteDto.patientCaseId;
    note.title = createNoteDto.title;
    note.subjective = createNoteDto.subjective;
    note.objective = createNoteDto.objective;
    note.assessment = createNoteDto.assessment;
    note.plan = createNoteDto.plan;
    note.diagnosis = createNoteDto.diagnosis;
    note.treatmentRecommendations = createNoteDto.treatmentRecommendations;
    note.doctorId = doctorId;

    const savedNote = await this.noteRepository.save(note);

    // Create timeline event
    await this.createTimelineEvent(
      createNoteDto.patientCaseId,
      EventType.CLINICAL_NOTE_ADDED,
      'Clinical Note Added',
      `Clinical note "${createNoteDto.title}" was added`,
      doctorId,
      { noteId: savedNote.id },
    );

    return savedNote;
  }

  /**
   * Find all clinical notes
   */
  async findAll(query: QueryClinicalNotesDto): Promise<{ data: ClinicalNote[]; total: number; page: number; limit: number }> {
    const {
      patientCaseId,
      noteType,
      search,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.noteRepository
      .createQueryBuilder('note')
      .leftJoinAndSelect('note.patientCase', 'patientCase')
      .leftJoinAndSelect('note.doctor', 'doctor');

    if (patientCaseId) {
      queryBuilder.andWhere('note.patientCaseId = :patientCaseId', { patientCaseId });
    }

    if (noteType) {
      queryBuilder.andWhere('note.noteType = :noteType', { noteType });
    }

    if (search) {
      queryBuilder.andWhere(
        '(note.title LIKE :search OR note.content LIKE :search)',
        { search: `%${search}%` },
      );
    }

    const allowedSortFields = ['createdAt', 'updatedAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`note.${sortField}`, sortOrder);

    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return { data, total, page, limit };
  }

  /**
   * Get a single clinical note
   */
  async findOne(id: string): Promise<ClinicalNote> {
    const note = await this.noteRepository.findOne({
      where: { id },
      relations: ['patientCase', 'doctor'],
    });

    if (!note) {
      throw new NotFoundException(`Clinical note with ID ${id} not found`);
    }

    return note;
  }

  /**
   * Update a clinical note
   */
  async update(id: string, updateNoteDto: UpdateClinicalNoteDto, doctorId?: string): Promise<ClinicalNote> {
    const note = await this.findOne(id);

    Object.assign(note, updateNoteDto);

    const updatedNote = await this.noteRepository.save(note);

    // Create timeline event
    await this.createTimelineEvent(
      note.patientCaseId,
      EventType.CLINICAL_NOTE_UPDATED,
      'Clinical Note Updated',
      `Clinical note "${note.title}" was updated`,
      doctorId,
      { noteId: id },
    );

    return updatedNote;
  }

  /**
   * Get notes by case
   */
  async getNotesByCase(caseId: string): Promise<ClinicalNote[]> {
    return this.noteRepository.find({
      where: { patientCaseId: caseId },
      relations: ['doctor'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Soft delete a clinical note
   */
  async remove(id: string, doctorId?: string): Promise<void> {
    const note = await this.findOne(id);
    await this.noteRepository.softDelete(id);

    // Create timeline event
    await this.createTimelineEvent(
      note.patientCaseId,
      EventType.SYSTEM_NOTE,
      'Clinical Note Deleted',
      `Clinical note "${note.title}" was deleted`,
      doctorId,
      { noteId: id },
      EventCategory.CLINICAL,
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
    eventCategory: EventCategory = EventCategory.CLINICAL,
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
