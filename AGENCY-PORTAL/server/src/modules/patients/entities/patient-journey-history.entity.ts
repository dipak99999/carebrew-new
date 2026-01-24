import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { JourneyStatus } from '../../../common/enums/journey-status.enum';
import { Patient } from './patient.entity';
import { TeamMember } from '../../team-members/entities/team-member.entity';

@Entity('patient_journey_history')
export class PatientJourneyHistory extends BaseEntity {
  @Column({ name: 'patient_id' })
  patientId: string;

  @Column({
    name: 'from_status',
    type: 'enum',
    enum: JourneyStatus,
    nullable: true,
  })
  fromStatus: JourneyStatus;

  @Column({
    name: 'to_status',
    type: 'enum',
    enum: JourneyStatus,
  })
  toStatus: JourneyStatus;

  @Column({ name: 'changed_by', nullable: true })
  changedBy: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  // Relationships
  @ManyToOne(() => Patient, (patient) => patient.journeyHistory, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'patient_id' })
  patient: Patient;

  @ManyToOne(() => TeamMember, { nullable: true })
  @JoinColumn({ name: 'changed_by' })
  changedByUser: TeamMember;
}
