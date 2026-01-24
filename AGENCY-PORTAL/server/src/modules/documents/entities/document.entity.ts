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
import { Patient } from '../../patients/entities/patient.entity';
import { TeamMember } from '../../team-members/entities/team-member.entity';

export enum DocumentType {
  MEDICAL_RECORD = 'medical_record',
  VISA = 'visa',
  PASSPORT = 'passport',
  INSURANCE = 'insurance',
  TEST_RESULT = 'test_result',
  PRESCRIPTION = 'prescription',
  TRAVEL_DOCUMENT = 'travel_document',
  OTHER = 'other',
}

export enum DocumentStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  EXPIRED = 'expired',
  ARCHIVED = 'archived',
}

@Entity('documents')
@Index(['agencyId', 'patientId'])
@Index(['agencyId', 'documentType'])
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  agencyId: string;

  @Column('uuid', { nullable: true })
  patientId: string;

  @ManyToOne(() => Patient, { nullable: true })
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column('uuid', { nullable: true })
  treatmentId: string;

  @Column({
    type: 'enum',
    enum: DocumentType,
  })
  documentType: DocumentType;

  @Column()
  documentName: string;

  @Column()
  fileName: string;

  @Column('bigint')
  fileSize: number;

  @Column()
  fileType: string;

  @Column()
  fileUrl: string;

  @Column('uuid')
  uploadedBy: string;

  @ManyToOne(() => TeamMember)
  @JoinColumn({ name: 'uploadedBy' })
  uploadedByUser: TeamMember;

  @Column({ nullable: true })
  category: string;

  @Column('text', { nullable: true })
  description: string;

  @Column({ default: true })
  isEncrypted: boolean;

  @Column({ nullable: true })
  encryptionKey: string;

  @Column({ type: 'timestamp', nullable: true })
  expiryDate: Date;

  @Column({
    type: 'enum',
    enum: DocumentStatus,
    default: DocumentStatus.ACTIVE,
  })
  status: DocumentStatus;

  @Column('simple-array', { nullable: true })
  sharedWith: string[];

  @Column('simple-json', { nullable: true })
  accessLog: Array<{
    userId: string;
    userName: string;
    accessedAt: Date;
    action: string;
  }>;

  @Column('simple-array', { nullable: true })
  tags: string[];

  @Column('text', { nullable: true })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
