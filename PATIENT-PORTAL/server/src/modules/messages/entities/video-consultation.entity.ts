import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum ConsultationStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  MISSED = 'missed',
}

@Entity('video_consultations')
@Index(['patientId', 'status'])
export class VideoConsultation extends BaseEntity {
  @Column({ type: 'uuid' })
  patientId: string;

  @Column({ type: 'uuid' })
  providerId: string;

  @Column({ length: 255 })
  providerName: string;

  @Column({ length: 100 })
  providerSpecialty: string;

  @Column({ type: 'timestamp' })
  scheduledAt: Date;

  @Column({ type: 'int', default: 30 })
  durationMinutes: number;

  @Column({ type: 'timestamp', nullable: true })
  startedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  endedAt: Date;

  @Column({ type: 'text', nullable: true })
  roomId: string;

  @Column({ type: 'text', nullable: true })
  patientToken: string;

  @Column({ type: 'text', nullable: true })
  providerToken: string;

  @Column({
    type: 'enum',
    enum: ConsultationStatus,
    default: ConsultationStatus.SCHEDULED,
  })
  status: ConsultationStatus;

  @Column({ type: 'text', nullable: true })
  purpose: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'text', nullable: true })
  recordingUrl: string;

  @Column({ default: false })
  recordingEnabled: boolean;

  @Column({ type: 'json', nullable: true })
  metadata: any;
}
