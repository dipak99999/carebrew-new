import { Entity, Column, ManyToOne, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Doctor } from '../../doctors/entities/doctor-profile.entity';

export enum DayOfWeek {
  SUNDAY = 0,
  MONDAY = 1,
  TUESDAY = 2,
  WEDNESDAY = 3,
  THURSDAY = 4,
  FRIDAY = 5,
  SATURDAY = 6,
}

export enum SlotStatus {
  AVAILABLE = 'available',
  BOOKED = 'booked',
  BLOCKED = 'blocked',
  UNAVAILABLE = 'unavailable',
}

export enum RecurrenceType {
  NONE = 'none',
  WEEKLY = 'weekly',
  BIWEEKLY = 'biweekly',
  MONTHLY = 'monthly',
  CUSTOM = 'custom',
}

export interface TimeSlot {
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  duration: number; // in minutes
  isAvailable: boolean;
  appointmentId?: string;
  reason?: string;
}

export interface RecurrencePattern {
  type: RecurrenceType;
  interval: number;
  daysOfWeek?: number[];
  endDate?: Date;
  occurrences?: number;
}

export interface BlockedPeriod {
  id: string;
  startDate: Date;
  endDate: Date;
  reason: string;
  type: 'vacation' | 'personal' | 'conference' | 'emergency' | 'other';
}

@Entity('doctor_availability')
@Index(['doctorId', 'dayOfWeek'])
@Index(['doctorId', 'date'])
@Index(['doctorId', 'isActive'])
@Index(['date'])
export class DoctorAvailability extends BaseEntity {
  // Doctor Association
  @ManyToOne(() => Doctor, (doctor) => doctor.availability, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  @Column()
  doctorId: string;

  // Schedule Type
  @Column({ default: true })
  isRecurring: boolean;

  @Column({ default: false })
  isOverride: boolean; // For specific date overrides

  @Column({ default: false })
  isException: boolean; // For exceptions to recurring schedule

  // Day and Date Information
  @Column({
    type: 'enum',
    enum: DayOfWeek,
    nullable: true,
  })
  dayOfWeek: DayOfWeek;

  @Column({ type: 'date', nullable: true })
  date: Date; // For specific date availability

  // Time Range
  @Column({ type: 'time' })
  startTime: string; // HH:MM:SS format

  @Column({ type: 'time' })
  endTime: string; // HH:MM:SS format

  @Column({ type: 'int', default: 30 })
  slotDuration: number; // in minutes

  @Column({ type: 'int', default: 0 })
  breakDuration: number; // in minutes between slots

  // Status
  @Column({ default: true })
  isActive: boolean;

  @Column({ default: true })
  isAvailable: boolean;

  @Column({
    type: 'enum',
    enum: SlotStatus,
    default: SlotStatus.AVAILABLE,
  })
  status: SlotStatus;

  // Capacity
  @Column({ type: 'int', default: 1 })
  maxAppointments: number;

  @Column({ type: 'int', default: 0 })
  bookedAppointments: number;

  @Column({ type: 'int', default: 0 })
  remainingSlots: number;

  // Consultation Type
  @Column({ type: 'json', nullable: true })
  consultationTypes: string[]; // video, in-person, phone

  @Column({ default: true })
  allowVideoConsultation: boolean;

  @Column({ default: false })
  allowInPersonConsultation: boolean;

  @Column({ default: false })
  allowPhoneConsultation: boolean;

  // Location
  @Column({ length: 255, nullable: true })
  location: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ length: 100, nullable: true })
  clinicName: string;

  @Column({ length: 50, nullable: true })
  roomNumber: string;

  // Recurrence
  @Column({ type: 'json', nullable: true })
  recurrencePattern: RecurrencePattern;

  @Column({ type: 'date', nullable: true })
  recurrenceStartDate: Date;

  @Column({ type: 'date', nullable: true })
  recurrenceEndDate: Date;

  @Column({ default: false })
  hasRecurrenceEnd: boolean;

  // Break Times
  @Column({ default: false })
  hasBreak: boolean;

  @Column({ type: 'time', nullable: true })
  breakStartTime: string;

  @Column({ type: 'time', nullable: true })
  breakEndTime: string;

  @Column({ type: 'json', nullable: true })
  breakTimes: TimeSlot[];

  // Time Slots
  @Column({ type: 'json', nullable: true })
  timeSlots: TimeSlot[];

  @Column({ type: 'int', default: 0 })
  totalSlots: number;

  @Column({ type: 'int', default: 0 })
  availableSlots: number;

  @Column({ type: 'int', default: 0 })
  bookedSlots: number;

  // Blocking
  @Column({ default: false })
  isBlocked: boolean;

  @Column({ type: 'timestamp', nullable: true })
  blockedAt: Date;

  @Column({ length: 255, nullable: true })
  blockedBy: string;

  @Column({ type: 'text', nullable: true })
  blockReason: string;

  @Column({ type: 'json', nullable: true })
  blockedPeriods: BlockedPeriod[];

  // Buffer Times
  @Column({ type: 'int', default: 0 })
  bufferBefore: number; // minutes before first appointment

  @Column({ type: 'int', default: 0 })
  bufferAfter: number; // minutes after last appointment

  @Column({ type: 'int', default: 0 })
  bufferBetween: number; // minutes between appointments

  // Booking Settings
  @Column({ type: 'int', default: 0 })
  advanceBookingDays: number; // how far in advance can patients book

  @Column({ type: 'int', default: 0 })
  minimumNoticeHours: number; // minimum notice required for booking

  @Column({ default: true })
  allowSameDayBooking: boolean;

  @Column({ default: true })
  allowRescheduling: boolean;

  @Column({ default: true })
  allowCancellation: boolean;

  @Column({ type: 'int', default: 24 })
  cancellationNoticeHours: number;

  // Pricing
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  consultationFee: number;

  @Column({ length: 10, default: 'USD' })
  currency: string;

  @Column({ default: false })
  hasSpecialPricing: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  specialPrice: number;

  @Column({ type: 'text', nullable: true })
  pricingNotes: string;

  // Preferences
  @Column({ length: 50, nullable: true })
  preferredTimeZone: string;

  @Column({ default: true })
  sendReminders: boolean;

  @Column({ type: 'int', default: 24 })
  reminderHoursBefore: number;

  @Column({ default: true })
  sendConfirmations: boolean;

  @Column({ default: true })
  autoAcceptBookings: boolean;

  // Notes and Instructions
  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'text', nullable: true })
  patientInstructions: string;

  @Column({ type: 'text', nullable: true })
  internalNotes: string;

  @Column({ type: 'text', nullable: true })
  preparationInstructions: string;

  // Metadata
  @Column({ type: 'json', nullable: true })
  metadata: any;

  @Column({ type: 'json', nullable: true })
  tags: string[];

  @Column({ length: 100, nullable: true })
  category: string;

  // Versioning
  @Column({ type: 'int', default: 1 })
  version: number;

  @Column({ type: 'timestamp', nullable: true })
  effectiveFrom: Date;

  @Column({ type: 'timestamp', nullable: true })
  effectiveUntil: Date;

  @Column({ default: false })
  isTemplate: boolean;

  @Column({ length: 255, nullable: true })
  templateName: string;

  // Statistics
  @Column({ type: 'int', default: 0 })
  totalBookings: number;

  @Column({ type: 'int', default: 0 })
  totalCancellations: number;

  @Column({ type: 'int', default: 0 })
  totalNoShows: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  utilizationRate: number; // percentage

  @Column({ type: 'timestamp', nullable: true })
  lastBookedAt: Date;

  // Creation and Modification
  @Column({ length: 255, nullable: true })
  createdBy: string;

  @Column({ length: 255, nullable: true })
  lastModifiedBy: string;

  @Column({ type: 'timestamp', nullable: true })
  lastModifiedAt: Date;

  // Computed fields
  get dayName(): string {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[this.dayOfWeek];
  }

  get durationInMinutes(): number {
    if (!this.startTime || !this.endTime) return 0;
    const [startHour, startMin] = this.startTime.split(':').map(Number);
    const [endHour, endMin] = this.endTime.split(':').map(Number);
    return (endHour * 60 + endMin) - (startHour * 60 + startMin);
  }

  get isFullyBooked(): boolean {
    return this.bookedAppointments >= this.maxAppointments;
  }

  get hasAvailableSlots(): boolean {
    return this.availableSlots > 0;
  }

  get utilizationPercentage(): number {
    if (this.totalSlots === 0) return 0;
    return Number(((this.bookedSlots / this.totalSlots) * 100).toFixed(2));
  }

  get isPastDate(): boolean {
    if (!this.date) return false;
    return new Date(this.date) < new Date();
  }

  get isFutureDate(): boolean {
    if (!this.date) return true; // Recurring schedules are always future
    return new Date(this.date) >= new Date();
  }
}
