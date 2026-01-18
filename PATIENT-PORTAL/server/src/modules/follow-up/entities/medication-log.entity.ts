import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum LogStatus {
  TAKEN = 'taken',
  MISSED = 'missed',
  SKIPPED = 'skipped',
  RESCHEDULED = 'rescheduled',
}

@Entity('medication_logs')
@Index(['medicationId', 'scheduledAt'])
export class MedicationLog extends BaseEntity {
  @Column({ type: 'uuid' })
  medicationId: string;

  @Column({ type: 'uuid' })
  patientId: string;

  @Column({ type: 'timestamp' })
  scheduledAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  takenAt: Date;

  @Column({
    type: 'enum',
    enum: LogStatus,
  })
  status: LogStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'json', nullable: true })
  metadata: any;
}
