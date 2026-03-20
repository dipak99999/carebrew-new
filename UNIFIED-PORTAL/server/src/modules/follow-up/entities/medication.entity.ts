import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

export enum MedicationFrequency {
  ONCE_DAILY = 'once_daily',
  TWICE_DAILY = 'twice_daily',
  THREE_TIMES_DAILY = 'three_times_daily',
  FOUR_TIMES_DAILY = 'four_times_daily',
  AS_NEEDED = 'as_needed',
  CUSTOM = 'custom',
}

export enum MedicationStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  DISCONTINUED = 'discontinued',
  PAUSED = 'paused',
}

@Entity('medications')
@Index(['patientId', 'status'])
export class Medication extends BaseEntity {
  @Column({ type: 'uuid' })
  patientId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient: User;

  @Column({ length: 255 })
  medicationName: string;

  @Column({ length: 100, nullable: true })
  dosage: string;

  @Column({ length: 50, nullable: true })
  form: string; // tablet, capsule, liquid, injection

  @Column({
    type: 'enum',
    enum: MedicationFrequency,
    default: MedicationFrequency.ONCE_DAILY,
  })
  frequency: MedicationFrequency;

  @Column({ type: 'json', nullable: true })
  schedule: any; // { times: ['08:00', '20:00'], days: ['Mon', 'Tue', ...] }

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @Column({ type: 'int', nullable: true })
  durationDays: number;

  @Column({ type: 'text', nullable: true })
  instructions: string;

  @Column({ type: 'text', nullable: true })
  prescribedBy: string;

  @Column({ type: 'text', nullable: true })
  purpose: string;

  @Column({
    type: 'enum',
    enum: MedicationStatus,
    default: MedicationStatus.ACTIVE,
  })
  status: MedicationStatus;

  @Column({ default: true })
  remindersEnabled: boolean;

  @Column({ type: 'int', default: 30 })
  reminderMinutesBefore: number;

  @Column({ type: 'uuid', nullable: true })
  prescriptionRecordId: string;

  @Column({ type: 'uuid', nullable: true })
  treatmentId: string;

  @Column({ type: 'json', nullable: true })
  sideEffects: string[];

  @Column({ type: 'json', nullable: true })
  metadata: any;
}
