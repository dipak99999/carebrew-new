import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PatientJourneyStage } from './entities/patient-journey-stage.entity';
import { JourneyStage, TriggerType } from './entities/patient-journey-stage.entity';

@Injectable()
export class JourneyService {
  constructor(
    @InjectRepository(PatientJourneyStage)
    private readonly journeyRepository: Repository<PatientJourneyStage>,
  ) {}

  /**
   * Create a new journey stage record
   */
  async createStage(
    patientId: string,
    stage: JourneyStage,
    triggeredById?: string,
    triggerType: TriggerType = TriggerType.MANUAL,
    notes?: string,
    metadata?: Record<string, any>,
    associatedEntityType?: string,
    associatedEntityId?: string,
  ): Promise<PatientJourneyStage> {
    // Close any existing open stages for this patient
    await this.closeOpenStages(patientId);

    const journeyStage = this.journeyRepository.create({
      patientId,
      stage,
      enteredAt: new Date(),
      triggeredById,
      triggerType,
      notes,
      metadata,
      associatedEntityType: associatedEntityType as any,
      associatedEntityId,
    });

    return await this.journeyRepository.save(journeyStage);
  }

  /**
   * Get all journey stages for a patient
   */
  async getPatientJourney(
    patientId: string,
    options?: {
      limit?: number;
      offset?: number;
    },
  ): Promise<{
    stages: PatientJourneyStage[];
    total: number;
  }> {
    const queryBuilder = this.journeyRepository
      .createQueryBuilder('journey')
      .leftJoinAndSelect('journey.triggeredBy', 'triggeredBy')
      .where('journey.patientId = :patientId', { patientId })
      .orderBy('journey.enteredAt', 'DESC');

    const total = await queryBuilder.getCount();

    if (options?.limit) {
      queryBuilder.take(options.limit);
    }

    if (options?.offset) {
      queryBuilder.skip(options.offset);
    }

    const stages = await queryBuilder.getMany();

    return { stages, total };
  }

  /**
   * Update a journey stage (set exit time and notes)
   */
  async updateStage(
    stageId: string,
    updates: {
      exitedAt?: Date;
      notes?: string;
      metadata?: Record<string, any>;
    },
  ): Promise<PatientJourneyStage> {
    const stage = await this.journeyRepository.findOne({
      where: { id: stageId },
    });

    if (!stage) {
      throw new NotFoundException(`Journey stage with ID ${stageId} not found`);
    }

    if (updates.exitedAt) {
      stage.exitedAt = updates.exitedAt;
    }

    if (updates.notes !== undefined) {
      stage.notes = updates.notes;
    }

    if (updates.metadata) {
      stage.metadata = {
        ...stage.metadata,
        ...updates.metadata,
      };
    }

    return await this.journeyRepository.save(stage);
  }

  /**
   * Get the current active stage for a patient
   */
  async getCurrentStage(patientId: string): Promise<PatientJourneyStage | null> {
    return await this.journeyRepository.findOne({
      where: {
        patientId,
        exitedAt: null as any,
      },
      order: {
        enteredAt: 'DESC',
      },
    });
  }

  /**
   * Get journey statistics for a patient
   */
  async getPatientJourneyStats(patientId: string): Promise<{
    totalStages: number;
    currentStage: JourneyStage | null;
    averageDurationMinutes: number;
    stageHistory: Array<{
      stage: JourneyStage;
      count: number;
      totalDurationMinutes: number;
    }>;
  }> {
    const stages = await this.journeyRepository.find({
      where: { patientId },
      order: { enteredAt: 'ASC' },
    });

    const totalStages = stages.length;
    const currentStageRecord = await this.getCurrentStage(patientId);
    const currentStage = currentStageRecord?.stage || null;

    // Calculate average duration (only for completed stages)
    const completedStages = stages.filter((s) => s.exitedAt !== null);
    const totalDuration = completedStages.reduce(
      (sum, s) => sum + (s.durationMinutes || 0),
      0,
    );
    const averageDurationMinutes =
      completedStages.length > 0 ? totalDuration / completedStages.length : 0;

    // Group by stage
    const stageMap = new Map<
      JourneyStage,
      { count: number; totalDuration: number }
    >();

    for (const stage of stages) {
      const existing = stageMap.get(stage.stage) || {
        count: 0,
        totalDuration: 0,
      };
      stageMap.set(stage.stage, {
        count: existing.count + 1,
        totalDuration: existing.totalDuration + (stage.durationMinutes || 0),
      });
    }

    const stageHistory = Array.from(stageMap.entries()).map(
      ([stage, data]) => ({
        stage,
        count: data.count,
        totalDurationMinutes: data.totalDuration,
      }),
    );

    return {
      totalStages,
      currentStage,
      averageDurationMinutes: Math.round(averageDurationMinutes),
      stageHistory,
    };
  }

  /**
   * Close all open stages for a patient
   */
  private async closeOpenStages(patientId: string): Promise<void> {
    await this.journeyRepository
      .createQueryBuilder()
      .update(PatientJourneyStage)
      .set({ exitedAt: new Date() })
      .where('patientId = :patientId', { patientId })
      .andWhere('exitedAt IS NULL')
      .execute();
  }

  /**
   * Delete all journey stages for a patient
   */
  async deletePatientJourney(patientId: string): Promise<void> {
    await this.journeyRepository.delete({ patientId });
  }
}
