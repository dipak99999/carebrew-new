import { Entity, Column, ManyToOne, JoinColumn, Index, Generated } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Patient } from './patient.entity';
import { User } from '../../users/entities/user.entity';

export enum JourneyStage {
  INQUIRY = 'inquiry',
  CONSULTATION_SCHEDULED = 'consultation_scheduled',
  CONSULTATION_COMPLETED = 'consultation_completed',
  DIAGNOSIS = 'diagnosis',
  TREATMENT_PROPOSAL_SENT = 'treatment_proposal_sent',
  TREATMENT_PROPOSAL_APPROVED = 'treatment_proposal_approved',
  PRE_TREATMENT_PREPARATION = 'pre_treatment_preparation',
  TREATMENT_IN_PROGRESS = 'treatment_in_progress',
  TREATMENT_COMPLETED = 'treatment_completed',
  RECOVERY = 'recovery',
  FOLLOW_UP = 'follow_up',
  DISCHARGED = 'discharged',
}

export enum TriggerType {
  MANUAL = 'manual',
  AUTOMATIC = 'automatic',
  SYSTEM = 'system',
}

export enum AssociatedEntityType {
  APPOINTMENT = 'appointment',
  TREATMENT = 'treatment',
  INVOICE = 'invoice',
  PROPOSAL = 'proposal',
  DIAGNOSIS = 'diagnosis',
  OTHER = 'other',
}

@Entity('patient_journey_stages')
@Index(['patientId'])
@Index(['stage'])
@Index(['enteredAt'])
export class PatientJourneyStage extends BaseEntity {
  // Patient Relationship
  @Column({ name: 'patient_id', type: 'uuid' })
  patientId: string;

  @ManyToOne(() => Patient, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  // Journey Stage
  @Column({ type: 'enum', enum: JourneyStage })
  stage: JourneyStage;

  // Timestamps
  @Column({ name: 'entered_at', type: 'timestamp' })
  enteredAt: Date;

  @Column({ name: 'exited_at', type: 'timestamp', nullable: true })
  exitedAt: Date;

  @Column({ name: 'duration_minutes', type: 'int', nullable: true })
  durationMinutes: number; // Computed from enteredAt and exitedAt

  // Associated Entity (Polymorphic Relationship)
  @Column({ name: 'associated_entity_type', type: 'enum', enum: AssociatedEntityType, nullable: true })
  associatedEntityType: AssociatedEntityType;

  @Column({ name: 'associated_entity_id', type: 'uuid', nullable: true })
  associatedEntityId: string;

  // Triggered By
  @Column({ name: 'triggered_by_id', type: 'uuid', nullable: true })
  triggeredById: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'triggered_by_id' })
  triggeredBy: User;

  @Column({ name: 'trigger_type', type: 'enum', enum: TriggerType })
  triggerType: TriggerType;

  // Additional Information
  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'json', nullable: true })
  metadata: {
    [key: string]: any;
  };
}
