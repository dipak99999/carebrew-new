import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Hospital } from '../../hospitals/entities/hospital.entity';
import { ScheduledTreatment } from '../../scheduled-treatments/entities/scheduled-treatment.entity';
import { Patient } from '../../patients/entities/patient.entity';
import { TeamMember } from '../../team-members/entities/team-member.entity';

export enum CommissionStatus {
  PENDING = 'pending',
  DUE = 'due',
  APPROVED = 'approved',
  PAID = 'paid',
}

export enum CommissionType {
  PERCENTAGE = 'percentage',
  FLAT = 'flat',
  TIERED = 'tiered',
}

@Entity('commission_records')
@Index(['agencyId', 'status'])
@Index(['agencyId', 'hospitalId'])
@Index(['hospitalId', 'status'])
export class CommissionRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  agencyId: string;

  @Column('uuid')
  hospitalId: string;

  @ManyToOne(() => Hospital)
  @JoinColumn({ name: 'hospitalId' })
  hospital: Hospital;

  @Column('uuid')
  scheduledTreatmentId: string;

  @ManyToOne(() => ScheduledTreatment)
  @JoinColumn({ name: 'scheduledTreatmentId' })
  scheduledTreatment: ScheduledTreatment;

  @Column('uuid')
  patientId: string;

  @ManyToOne(() => Patient)
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column('decimal', { precision: 10, scale: 2 })
  treatmentCost: number;

  @Column('decimal', { precision: 5, scale: 2 })
  commissionRate: number;

  @Column('decimal', { precision: 10, scale: 2 })
  commissionAmount: number;

  @Column({
    type: 'enum',
    enum: CommissionType,
    default: CommissionType.PERCENTAGE,
  })
  commissionType: CommissionType;

  @Column({
    type: 'enum',
    enum: CommissionStatus,
    default: CommissionStatus.PENDING,
  })
  status: CommissionStatus;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  calculatedAt: Date;

  @Column({ type: 'date', nullable: true })
  dueDate: Date;

  @Column('uuid', { nullable: true })
  approvedBy: string;

  @ManyToOne(() => TeamMember, { nullable: true })
  @JoinColumn({ name: 'approvedBy' })
  approvedByUser: TeamMember;

  @Column({ type: 'timestamp', nullable: true })
  approvedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  paidAt: Date;

  @Column({ nullable: true })
  paymentReference: string;

  @Column('text', { nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
