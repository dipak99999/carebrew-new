import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Provider } from '../../find-care/entities/provider.entity';

export enum TreatmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  NEGOTIATING = 'negotiating',
  DECLINED = 'declined',
  CANCELLED = 'cancelled',
}

@Entity('treatment_plans')
@Index(['patientId', 'status'])
@Index(['providerId', 'status'])
export class TreatmentPlan extends BaseEntity {
  @Column({ length: 255 })
  procedure: string;

  @Column({ type: 'text', nullable: true })
  diagnosis: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  // Patient
  @Column({ type: 'uuid' })
  patientId: string;

  @ManyToOne(() => User, (user) => user.treatments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'patientId' })
  patient: User;

  // Provider
  @Column({ type: 'uuid' })
  providerId: string;

  @ManyToOne(() => Provider, (provider) => provider.treatments)
  @JoinColumn({ name: 'providerId' })
  provider: Provider;

  @Column({ length: 255 })
  hospitalName: string;

  @Column({ length: 255 })
  doctorName: string;

  // Dates
  @Column({ type: 'date', nullable: true })
  proposedDate: Date;

  @Column({ type: 'date', nullable: true })
  confirmedDate: Date;

  @Column({ type: 'date', nullable: true })
  startDate: Date;

  @Column({ type: 'date', nullable: true })
  endDate: Date;

  @Column({ type: 'date', nullable: true })
  completedDate: Date;

  // Cost
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  totalCost: number;

  @Column({ length: 10, default: 'USD' })
  currency: string;

  @Column({ type: 'json', nullable: true })
  costBreakdown: any; // { consultation: 500, surgery: 10000, hospital: 2000, etc }

  // Treatment Details
  @Column({ type: 'json', nullable: true })
  preOpRequirements: string[];

  @Column({ type: 'int', nullable: true })
  hospitalStayDays: number;

  @Column({ type: 'int', nullable: true })
  recoveryDays: number;

  @Column({ type: 'json', nullable: true })
  timeline: any;

  @Column({ type: 'json', nullable: true })
  inclusions: string[];

  @Column({ type: 'json', nullable: true })
  exclusions: string[];

  @Column({ type: 'text', nullable: true })
  terms: string;

  // Blockchain
  @Column({ type: 'text', nullable: true })
  blockchainHash: string;

  @Column({ type: 'text', nullable: true })
  blockchainTransactionId: string;

  @Column({ type: 'text', nullable: true })
  smartContractAddress: string;

  @Column({ type: 'timestamp', nullable: true })
  anchoredAt: Date;

  // Status
  @Column({
    type: 'enum',
    enum: TreatmentStatus,
    default: TreatmentStatus.PENDING,
  })
  status: TreatmentStatus;

  // Negotiation
  @Column({ type: 'json', nullable: true })
  negotiationHistory: any[];

  @Column({ type: 'text', nullable: true })
  patientNotes: string;

  @Column({ type: 'text', nullable: true })
  providerNotes: string;

  // Documents
  @Column({ type: 'json', nullable: true })
  attachedRecordIds: string[];

  @Column({ type: 'json', nullable: true })
  documents: any[]; // consent forms, agreements, etc.

  // Follow-up
  @Column({ type: 'json', nullable: true })
  followUpSchedule: any[];

  @Column({ type: 'text', nullable: true })
  postTreatmentInstructions: string;
}
