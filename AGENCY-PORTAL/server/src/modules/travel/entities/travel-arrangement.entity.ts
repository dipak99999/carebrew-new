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
import { ScheduledTreatment } from '../../scheduled-treatments/entities/scheduled-treatment.entity';
import { TeamMember } from '../../team-members/entities/team-member.entity';

export enum TravelStatus {
  PLANNING = 'planning',
  CONFIRMED = 'confirmed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

export enum VisaStatus {
  NOT_APPLIED = 'not_applied',
  APPLIED = 'applied',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum AccommodationType {
  HOSPITAL = 'hospital',
  HOTEL = 'hotel',
  APARTMENT = 'apartment',
  GUESTHOUSE = 'guesthouse',
}

@Entity('travel_arrangements')
@Index(['agencyId', 'patientId'])
@Index(['agencyId', 'status'])
export class TravelArrangement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  agencyId: string;

  @Column('uuid')
  patientId: string;

  @ManyToOne(() => Patient)
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column('uuid', { nullable: true })
  scheduledTreatmentId: string;

  @ManyToOne(() => ScheduledTreatment, { nullable: true })
  @JoinColumn({ name: 'scheduledTreatmentId' })
  scheduledTreatment: ScheduledTreatment;

  @Column('uuid')
  coordinatorId: string;

  @ManyToOne(() => TeamMember)
  @JoinColumn({ name: 'coordinatorId' })
  coordinator: TeamMember;

  @Column({
    type: 'enum',
    enum: TravelStatus,
    default: TravelStatus.PLANNING,
  })
  status: TravelStatus;

  // Visa Section
  @Column({ default: false })
  visaRequired: boolean;

  @Column({ nullable: true })
  visaType: string;

  @Column({
    type: 'enum',
    enum: VisaStatus,
    default: VisaStatus.NOT_APPLIED,
  })
  visaStatus: VisaStatus;

  @Column({ type: 'date', nullable: true })
  visaApplicationDate: Date;

  @Column({ type: 'date', nullable: true })
  visaApprovalDate: Date;

  @Column({ type: 'date', nullable: true })
  visaExpiryDate: Date;

  @Column({ nullable: true })
  visaNumber: string;

  @Column({ nullable: true })
  visaDocumentUrl: string;

  @Column('text', { nullable: true })
  visaNotes: string;

  // Outbound Flight Section
  @Column({ nullable: true })
  outboundFlightNumber: string;

  @Column({ nullable: true })
  outboundAirline: string;

  @Column({ type: 'date', nullable: true })
  outboundDepartureDate: Date;

  @Column({ type: 'time', nullable: true })
  outboundDepartureTime: string;

  @Column({ nullable: true })
  outboundDepartureAirport: string;

  @Column({ type: 'date', nullable: true })
  outboundArrivalDate: Date;

  @Column({ type: 'time', nullable: true })
  outboundArrivalTime: string;

  @Column({ nullable: true })
  outboundArrivalAirport: string;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  outboundCost: number;

  // Return Flight Section
  @Column({ nullable: true })
  returnFlightNumber: string;

  @Column({ nullable: true })
  returnAirline: string;

  @Column({ type: 'date', nullable: true })
  returnDepartureDate: Date;

  @Column({ type: 'time', nullable: true })
  returnDepartureTime: string;

  @Column({ nullable: true })
  returnDepartureAirport: string;

  @Column({ type: 'date', nullable: true })
  returnArrivalDate: Date;

  @Column({ type: 'time', nullable: true })
  returnArrivalTime: string;

  @Column({ nullable: true })
  returnArrivalAirport: string;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  returnCost: number;

  @Column({ nullable: true })
  flightBookingReference: string;

  @Column({ nullable: true })
  flightDocumentUrl: string;

  @Column('text', { nullable: true })
  flightNotes: string;

  // Accommodation Section
  @Column({
    type: 'enum',
    enum: AccommodationType,
    nullable: true,
  })
  accommodationType: AccommodationType;

  @Column({ nullable: true })
  accommodationName: string;

  @Column('text', { nullable: true })
  accommodationAddress: string;

  @Column({ type: 'date', nullable: true })
  checkInDate: Date;

  @Column({ type: 'date', nullable: true })
  checkOutDate: Date;

  @Column({ nullable: true })
  roomType: string;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  accommodationCost: number;

  @Column({ nullable: true })
  accommodationBookingReference: string;

  @Column({ nullable: true })
  accommodationContactName: string;

  @Column({ nullable: true })
  accommodationContactPhone: string;

  @Column('text', { nullable: true })
  accommodationNotes: string;

  // Transport Section
  @Column({ default: false })
  airportPickupRequired: boolean;

  @Column({ type: 'date', nullable: true })
  airportPickupDate: Date;

  @Column({ type: 'time', nullable: true })
  airportPickupTime: string;

  @Column({ nullable: true })
  airportPickupDriver: string;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  airportPickupCost: number;

  @Column('text', { nullable: true })
  localTransportArrangements: string;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  transportCost: number;

  @Column('text', { nullable: true })
  transportNotes: string;

  // Costs
  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  totalEstimatedCost: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  totalActualCost: number;

  @Column({ default: 'USD' })
  currency: string;

  // Other
  @Column({ nullable: true })
  itineraryDocumentUrl: string;

  @Column('text', { nullable: true })
  specialRequirements: string;

  @Column('text', { nullable: true })
  internalNotes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
