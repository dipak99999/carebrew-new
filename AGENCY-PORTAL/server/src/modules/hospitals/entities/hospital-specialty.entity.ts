import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Hospital } from './hospital.entity';

export enum ProcedureCategory {
  ORTHOPEDIC = 'orthopedic',
  CARDIAC = 'cardiac',
  ONCOLOGY = 'oncology',
  COSMETIC = 'cosmetic',
  DENTAL = 'dental',
  FERTILITY = 'fertility',
  OPHTHALMOLOGY = 'ophthalmology',
  NEUROLOGY = 'neurology',
  BARIATRIC = 'bariatric',
  TRANSPLANT = 'transplant',
  DERMATOLOGY = 'dermatology',
  ENT = 'ent',
  GASTROENTEROLOGY = 'gastroenterology',
  UROLOGY = 'urology',
  GENERAL_SURGERY = 'general_surgery',
  OTHER = 'other',
}

@Entity('hospital_specialties')
@Index(['hospitalId', 'category'])
export class HospitalSpecialty extends BaseEntity {
  // Hospital Relationship
  @Column({ type: 'uuid' })
  hospitalId: string;

  @ManyToOne(() => Hospital, (hospital) => hospital.proceduresList, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'hospitalId' })
  hospital: Hospital;

  // Procedure Information
  @Column({ length: 255 })
  procedureName: string;

  @Column({ type: 'enum', enum: ProcedureCategory })
  category: ProcedureCategory;

  @Column({ type: 'text', nullable: true })
  description?: string;

  // Pricing
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    comment: 'Minimum price in USD',
  })
  priceMin?: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    comment: 'Maximum price in USD',
  })
  priceMax?: number;

  @Column({ length: 10, default: 'USD' })
  currency: string;

  // Duration & Recovery
  @Column({ type: 'int', nullable: true, comment: 'Duration in minutes' })
  durationMinutes?: number;

  @Column({ type: 'int', nullable: true, comment: 'Hospital stay in days' })
  hospitalStayDays?: number;

  @Column({
    type: 'int',
    nullable: true,
    comment: 'Recovery time in days',
  })
  recoveryDays?: number;

  // Success Rate & Statistics
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
    comment: 'Success rate percentage',
  })
  successRate?: number;

  @Column({ type: 'int', default: 0, comment: 'Annual procedure count' })
  annualProcedureCount: number;

  // Availability
  @Column({ type: 'boolean', default: true })
  isAvailable: boolean;

  @Column({ type: 'int', nullable: true, comment: 'Waiting time in days' })
  waitingTimeDays?: number;

  // Additional Information
  @Column({
    type: 'simple-array',
    nullable: true,
    comment: 'Required pre-procedure tests',
  })
  requiredTests?: string[];

  @Column({
    type: 'simple-array',
    nullable: true,
    comment: 'Package inclusions',
  })
  packageInclusions?: string[];

  @Column({
    type: 'simple-array',
    nullable: true,
    comment: 'Package exclusions',
  })
  packageExclusions?: string[];

  @Column({ type: 'text', nullable: true })
  notes?: string;
}
