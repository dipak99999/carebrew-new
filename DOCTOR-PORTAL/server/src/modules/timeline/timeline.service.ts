import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TimelineEvent } from './entities/timeline-event.entity';
import { PatientCase } from '../cases/entities/patient-case.entity';
import { QueryTimelineDto } from './dto';

@Injectable()
export class TimelineService {
  constructor(
    @InjectRepository(TimelineEvent)
    private readonly timelineRepository: Repository<TimelineEvent>,
    @InjectRepository(PatientCase)
    private readonly caseRepository: Repository<PatientCase>,
  ) {}

  /**
   * Find all timeline events with filters and pagination
   */
  async findAll(query: QueryTimelineDto): Promise<{ data: TimelineEvent[]; total: number; page: number; limit: number }> {
    const {
      patientCaseId,
      eventType,
      eventCategory,
      actorType,
      isVisibleToPatient,
      isVisibleToDoctor,
      isFlagged,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const queryBuilder = this.timelineRepository
      .createQueryBuilder('timeline')
      .leftJoinAndSelect('timeline.patientCase', 'patientCase')
      .leftJoinAndSelect('timeline.doctor', 'doctor')
      .select([
        'timeline',
        'patientCase.id',
        'patientCase.caseNumber',
        'patientCase.title',
        'patientCase.patientName',
        'doctor.id',
        'doctor.firstName',
        'doctor.lastName',
        'doctor.avatar',
      ]);

    // Filters
    if (patientCaseId) {
      queryBuilder.andWhere('timeline.patientCaseId = :patientCaseId', { patientCaseId });
    }

    if (eventType) {
      queryBuilder.andWhere('timeline.eventType = :eventType', { eventType });
    }

    if (eventCategory) {
      queryBuilder.andWhere('timeline.eventCategory = :eventCategory', { eventCategory });
    }

    if (actorType) {
      queryBuilder.andWhere('timeline.actorType = :actorType', { actorType });
    }

    if (isVisibleToPatient !== undefined) {
      queryBuilder.andWhere('timeline.isVisibleToPatient = :isVisibleToPatient', { isVisibleToPatient });
    }

    if (isVisibleToDoctor !== undefined) {
      queryBuilder.andWhere('timeline.isVisibleToDoctor = :isVisibleToDoctor', { isVisibleToDoctor });
    }

    if (isFlagged !== undefined) {
      queryBuilder.andWhere('timeline.isFlagged = :isFlagged', { isFlagged });
    }

    // Sorting
    const allowedSortFields = ['createdAt', 'occurredAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    queryBuilder.orderBy(`timeline.${sortField}`, sortOrder);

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
   * Get a single timeline event by ID
   */
  async findOne(id: string): Promise<TimelineEvent> {
    const timelineEvent = await this.timelineRepository.findOne({
      where: { id },
      relations: ['patientCase', 'doctor'],
    });

    if (!timelineEvent) {
      throw new NotFoundException(`Timeline event with ID ${id} not found`);
    }

    return timelineEvent;
  }

  /**
   * Get timeline events for a specific case
   */
  async getTimelineByCase(caseId: string): Promise<TimelineEvent[]> {
    // Verify case exists
    const patientCase = await this.caseRepository.findOne({
      where: { id: caseId },
    });

    if (!patientCase) {
      throw new NotFoundException(`Case with ID ${caseId} not found`);
    }

    return this.timelineRepository.find({
      where: { patientCaseId: caseId },
      relations: ['doctor'],
      order: { occurredAt: 'DESC' },
    });
  }

  /**
   * Get timeline statistics
   */
  async getTimelineStats(caseId?: string): Promise<any> {
    const where = caseId ? { patientCaseId: caseId } : {};

    const [
      totalEvents,
      systemEvents,
      doctorEvents,
      flaggedEvents,
    ] = await Promise.all([
      this.timelineRepository.count({ where }),
      this.timelineRepository.count({ where: { ...where, actorType: 'system' } }),
      this.timelineRepository.count({ where: { ...where, actorType: 'doctor' } }),
      this.timelineRepository.count({ where: { ...where, isFlagged: true } }),
    ]);

    return {
      totalEvents,
      systemEvents,
      doctorEvents,
      flaggedEvents,
    };
  }

  /**
   * Mark timeline event as viewed
   */
  async markAsViewed(id: string): Promise<TimelineEvent> {
    const timelineEvent = await this.findOne(id);

    timelineEvent.isViewed = true;
    timelineEvent.viewedAt = new Date();
    timelineEvent.viewCount = (timelineEvent.viewCount || 0) + 1;
    timelineEvent.lastViewedAt = new Date();

    return this.timelineRepository.save(timelineEvent);
  }
}
