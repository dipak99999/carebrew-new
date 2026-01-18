import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum ConversationType {
  PATIENT_DOCTOR = 'patient_doctor',
  PATIENT_HOSPITAL = 'patient_hospital',
  PATIENT_AGENCY = 'patient_agency',
  PATIENT_INSURANCE = 'patient_insurance',
}

@Entity('conversations')
@Index(['participant1Id', 'participant2Id'], { unique: true })
export class Conversation extends BaseEntity {
  @Column({ type: 'uuid' })
  participant1Id: string;

  @Column({ length: 255 })
  participant1Name: string;

  @Column({ length: 50 })
  participant1Type: string;

  @Column({ type: 'uuid' })
  participant2Id: string;

  @Column({ length: 255 })
  participant2Name: string;

  @Column({ length: 50 })
  participant2Type: string;

  @Column({
    type: 'enum',
    enum: ConversationType,
  })
  conversationType: ConversationType;

  @Column({ type: 'text', nullable: true })
  lastMessage: string;

  @Column({ type: 'timestamp', nullable: true })
  lastMessageAt: Date;

  @Column({ type: 'int', default: 0 })
  unreadCount: number;

  @Column({ default: false })
  isArchived: boolean;

  @Column({ default: false })
  isMuted: boolean;

  @Column({ type: 'json', nullable: true })
  metadata: any;
}
