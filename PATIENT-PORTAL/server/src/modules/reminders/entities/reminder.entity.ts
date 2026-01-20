import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

export enum ReminderType {
  APPOINTMENT = 'appointment',
  MEDICATION = 'medication',
}

export enum ReminderStatus {
  PENDING = 'pending',
  SENT = 'sent',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

@Entity('reminders')
@Index(['userId', 'type'])
@Index(['scheduledAt', 'status'])
@Index(['isEnabled'])
export class Reminder extends BaseEntity {
  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({
    type: 'enum',
    enum: ReminderType,
  })
  type: ReminderType;

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'timestamp' })
  scheduledAt: Date;

  @Column({ default: true })
  isEnabled: boolean;

  @Column({
    type: 'enum',
    enum: ReminderStatus,
    default: ReminderStatus.PENDING,
  })
  status: ReminderStatus;

  @Column({ default: false })
  emailSent: boolean;

  @Column({ type: 'timestamp', nullable: true })
  emailSentAt: Date;

  @Column({ type: 'int', default: 30 })
  reminderMinutesBefore: number;

  // Reference to appointment or medication
  @Column({ type: 'uuid', nullable: true })
  referenceId: string;

  @Column({ type: 'json', nullable: true })
  metadata: any;

  // Recurrence settings
  @Column({ default: false })
  isRecurring: boolean;

  @Column({ length: 50, nullable: true })
  recurrencePattern: string; // daily, weekly, monthly, custom

  @Column({ type: 'json', nullable: true })
  recurrenceConfig: any; // { days: ['Mon', 'Wed'], times: ['08:00', '20:00'] }

  @Column({ type: 'date', nullable: true })
  recurrenceEndDate: Date;
}
