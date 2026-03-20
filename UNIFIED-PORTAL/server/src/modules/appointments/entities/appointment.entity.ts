import { Entity, Column, ManyToOne, Index, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Doctor } from '../../doctors/entities/doctor-profile.entity';

export enum AppointmentStatus {
  SCHEDULED = 'scheduled',
  CONFIRMED = 'confirmed',
  RESCHEDULED = 'rescheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show',
  PENDING = 'pending',
}

export enum AppointmentType {
  INITIAL_CONSULTATION = 'initial_consultation',
  FOLLOW_UP = 'follow_up',
  VIDEO_CONSULTATION = 'video_consultation',
  PHONE_CONSULTATION = 'phone_consultation',
  IN_PERSON = 'in_person',
  EMERGENCY = 'emergency',
  ROUTINE_CHECKUP = 'routine_checkup',
  PROCEDURE = 'procedure',
  REVIEW = 'review',
  OTHER = 'other',
}

export enum CancellationReason {
  PATIENT_REQUEST = 'patient_request',
  DOCTOR_UNAVAILABLE = 'doctor_unavailable',
  EMERGENCY = 'emergency',
  WEATHER = 'weather',
  TECHNICAL_ISSUES = 'technical_issues',
  NO_SHOW = 'no_show',
  RESCHEDULED = 'rescheduled',
  OTHER = 'other',
}

export interface PatientInfo {
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientAge?: number;
  patientGender?: string;
}

export interface VideoCallInfo {
  roomId: string;
  roomUrl: string;
  provider: string; // zoom, google_meet, custom, etc.
  meetingPassword?: string;
  hostUrl?: string;
  participantUrl?: string;
  startedAt?: Date;
  endedAt?: Date;
  duration?: number;
  recordingUrl?: string;
}

export interface RescheduleHistory {
  id: string;
  previousDate: Date;
  newDate: Date;
  reason: string;
  rescheduledBy: string;
  rescheduledAt: Date;
}

@Entity('appointments')
@Index(['doctorId', 'scheduledAt'])
@Index(['status'])
@Index(['appointmentType'])
@Index(['scheduledAt'])
@Index(['doctorId', 'status'])
export class Appointment extends BaseEntity {
  // Appointment Identification
  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: AppointmentType,
    default: AppointmentType.INITIAL_CONSULTATION,
  })
  appointmentType: AppointmentType;

  @Column({
    type: 'enum',
    enum: AppointmentStatus,
    default: AppointmentStatus.SCHEDULED,
  })
  status: AppointmentStatus;

  // Doctor Association
  @ManyToOne(() => Doctor, (doctor) => doctor.appointments, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'doctorId' })
  doctor: Doctor;

  @Column({ nullable: true })
  doctorId: string;

  // Patient Information (Denormalized)
  @Column({ type: 'json' })
  patientInfo: PatientInfo;

  @Column({ length: 255 })
  patientName: string;

  @Column({ length: 255, nullable: true })
  patientEmail: string;

  @Column({ length: 20, nullable: true })
  patientPhone: string;

  @Column({ nullable: true })
  patientCaseId: string;

  // Scheduling
  @Column({ type: 'timestamp' })
  scheduledAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  scheduledEndAt: Date;

  @Column({ type: 'int', default: 30 })
  duration: number; // in minutes

  @Column({ length: 50, nullable: true })
  timezone: string;

  // Location
  @Column({ length: 100, nullable: true })
  location: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ length: 50, nullable: true })
  roomNumber: string;

  // Confirmation
  @Column({ default: false })
  isConfirmed: boolean;

  @Column({ type: 'timestamp', nullable: true })
  confirmedAt: Date;

  @Column({ length: 255, nullable: true })
  confirmedBy: string;

  @Column({ default: false })
  reminderSent: boolean;

  @Column({ type: 'timestamp', nullable: true })
  reminderSentAt: Date;

  // Video Call Information
  @Column({ default: false })
  isVideoCall: boolean;

  @Column({ type: 'json', nullable: true })
  videoCallInfo: VideoCallInfo;

  @Column({ type: 'text', nullable: true })
  videoCallUrl: string;

  @Column({ type: 'text', nullable: true })
  videoRoomId: string;

  // Actual Appointment Tracking
  @Column({ type: 'timestamp', nullable: true })
  actualStartTime: Date;

  @Column({ type: 'timestamp', nullable: true })
  actualEndTime: Date;

  @Column({ type: 'int', nullable: true })
  actualDuration: number; // in minutes

  @Column({ type: 'timestamp', nullable: true })
  completedAt: Date;

  // Cancellation
  @Column({ type: 'timestamp', nullable: true })
  cancelledAt: Date;

  @Column({ length: 255, nullable: true })
  cancelledBy: string;

  @Column({
    type: 'enum',
    enum: CancellationReason,
    nullable: true,
  })
  cancellationReason: CancellationReason;

  @Column({ type: 'text', nullable: true })
  cancellationNotes: string;

  @Column({ default: false })
  isNoShow: boolean;

  // Rescheduling
  @Column({ default: false })
  isRescheduled: boolean;

  @Column({ type: 'json', nullable: true })
  rescheduleHistory: RescheduleHistory[];

  @Column({ type: 'int', default: 0 })
  rescheduleCount: number;

  @Column({ type: 'timestamp', nullable: true })
  originalScheduledAt: Date;

  // Medical Information
  @Column({ type: 'text', nullable: true })
  reasonForVisit: string;

  @Column({ type: 'text', nullable: true })
  chiefComplaint: string;

  @Column({ type: 'json', nullable: true })
  symptoms: string[];

  @Column({ type: 'text', nullable: true })
  currentMedications: string;

  @Column({ type: 'text', nullable: true })
  allergies: string;

  @Column({ type: 'text', nullable: true })
  medicalHistory: string;

  // Clinical Notes
  @Column({ type: 'text', nullable: true })
  clinicalNotes: string;

  @Column({ nullable: true })
  clinicalNoteId: string;

  @Column({ type: 'text', nullable: true })
  diagnosis: string;

  @Column({ type: 'text', nullable: true })
  treatmentNotes: string;

  @Column({ type: 'json', nullable: true })
  prescriptions: any[];

  @Column({ type: 'json', nullable: true })
  orderedTests: string[];

  // Follow-up
  @Column({ default: false })
  requiresFollowUp: boolean;

  @Column({ type: 'date', nullable: true })
  followUpDate: Date;

  @Column({ type: 'text', nullable: true })
  followUpInstructions: string;

  @Column({ nullable: true })
  followUpAppointmentId: string;

  // Payment and Billing
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  consultationFee: number;

  @Column({ length: 10, default: 'USD' })
  currency: string;

  @Column({ default: false })
  isPaid: boolean;

  @Column({ type: 'timestamp', nullable: true })
  paidAt: Date;

  @Column({ length: 255, nullable: true })
  paymentMethod: string;

  @Column({ length: 255, nullable: true })
  paymentTransactionId: string;

  @Column({ nullable: true })
  invoiceId: string;

  // Insurance
  @Column({ default: false })
  isInsuranceClaim: boolean;

  @Column({ length: 255, nullable: true })
  insuranceProvider: string;

  @Column({ length: 255, nullable: true })
  insurancePolicyNumber: string;

  @Column({ length: 255, nullable: true })
  insuranceClaimId: string;

  // Documents and Attachments
  @Column({ type: 'json', nullable: true })
  attachments: any[];

  @Column({ type: 'text', nullable: true })
  prescriptionUrl: string;

  @Column({ type: 'text', nullable: true })
  reportUrl: string;

  // Notifications
  @Column({ default: false })
  patientNotified: boolean;

  @Column({ type: 'timestamp', nullable: true })
  patientNotifiedAt: Date;

  @Column({ default: false })
  doctorNotified: boolean;

  @Column({ type: 'timestamp', nullable: true })
  doctorNotifiedAt: Date;

  // Quality and Feedback
  @Column({ type: 'decimal', precision: 3, scale: 1, nullable: true })
  patientRating: number;

  @Column({ type: 'text', nullable: true })
  patientFeedback: string;

  @Column({ type: 'timestamp', nullable: true })
  feedbackReceivedAt: Date;

  // Metadata
  @Column({ type: 'json', nullable: true })
  metadata: any;

  @Column({ type: 'json', nullable: true })
  tags: string[];

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'text', nullable: true })
  internalNotes: string;

  // Creation Information
  @Column({ length: 255, nullable: true })
  createdBy: string;

  @Column({ length: 50, default: 'system' })
  createdSource: string; // web, mobile, api, admin

  // Computed fields
  get isUpcoming(): boolean {
    return (
      new Date(this.scheduledAt) > new Date() &&
      this.status === AppointmentStatus.SCHEDULED
    );
  }

  get isPast(): boolean {
    return new Date(this.scheduledAt) < new Date();
  }

  get canBeCancelled(): boolean {
    return [
      AppointmentStatus.SCHEDULED,
      AppointmentStatus.CONFIRMED,
      AppointmentStatus.PENDING,
    ].includes(this.status);
  }

  get canBeRescheduled(): boolean {
    return this.canBeCancelled;
  }

  get hoursUntilAppointment(): number {
    const now = new Date();
    const scheduled = new Date(this.scheduledAt);
    const diffTime = scheduled.getTime() - now.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60));
  }

  get statusDisplay(): string {
    return this.status.replace('_', ' ').toUpperCase();
  }
}
