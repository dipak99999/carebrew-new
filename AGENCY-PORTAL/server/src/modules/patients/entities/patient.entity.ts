import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { JourneyStatus } from '../../../common/enums/journey-status.enum';
import { TeamMember } from '../../team-members/entities/team-member.entity';
import { PatientJourneyHistory } from './patient-journey-history.entity';

export enum PatientGender {
  MALE = 'Male',
  FEMALE = 'Female',
  OTHER = 'Other',
  PREFER_NOT_TO_SAY = 'Prefer not to say',
}

export enum BloodType {
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-',
}

export enum EmergencyRelation {
  SPOUSE = 'Spouse',
  PARENT = 'Parent',
  CHILD = 'Child',
  SIBLING = 'Sibling',
  FRIEND = 'Friend',
  OTHER = 'Other',
}

export enum ReturnFlexibility {
  FLEXIBLE = 'Flexible',
  ONE_TO_TWO_WEEKS = '1-2 weeks',
  THREE_TO_FOUR_WEEKS = '3-4 weeks',
  ONE_TO_TWO_MONTHS = '1-2 months',
  OPEN_ENDED = 'Open-ended',
}

export enum AccommodationType {
  FIVE_STAR_HOTEL = '5-Star Hotel',
  FOUR_STAR_HOTEL = '4-Star Hotel',
  THREE_STAR_HOTEL = '3-Star Hotel',
  SERVICED_APARTMENT = 'Serviced Apartment',
  HOSPITAL_ACCOMMODATION = 'Hospital Accommodation',
  NO_PREFERENCE = 'No Preference',
}

export enum PatientStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ARCHIVED = 'archived',
}

export enum PatientSource {
  WEBSITE = 'website',
  REFERRAL = 'referral',
  SOCIAL_MEDIA = 'social_media',
  EMAIL = 'email',
  PHONE = 'phone',
  OTHER = 'other',
}

@Entity('patients')
export class Patient extends BaseEntity {
  @Column({ name: 'agency_id' })
  agencyId: string;

  // Personal Information (Tab 1)
  @Column({ name: 'first_name', length: 100 })
  firstName: string;

  @Column({ name: 'last_name', length: 100 })
  lastName: string;

  @Column({ length: 255 })
  email: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ name: 'date_of_birth', type: 'date', nullable: true })
  dateOfBirth: Date;

  @Column({
    type: 'enum',
    enum: PatientGender,
    nullable: true,
  })
  gender: PatientGender;

  @Column({ length: 100, nullable: true })
  nationality: string;

  @Column({ name: 'passport_number', length: 50, nullable: true })
  passportNumber: string;

  @Column({ name: 'passport_expiry', type: 'date', nullable: true })
  passportExpiry: Date;

  // Address
  @Column({ name: 'address_street', length: 255, nullable: true })
  addressStreet: string;

  @Column({ name: 'address_city', length: 100, nullable: true })
  addressCity: string;

  @Column({ name: 'address_state', length: 100, nullable: true })
  addressState: string;

  @Column({ name: 'address_country', length: 100, nullable: true })
  addressCountry: string;

  @Column({ name: 'address_zip', length: 20, nullable: true })
  addressZip: string;

  // Medical Information (Tab 2)
  @Column({
    name: 'blood_type',
    type: 'enum',
    enum: BloodType,
    nullable: true,
  })
  bloodType: BloodType;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  height: number; // in cm

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  weight: number; // in kg

  @Column({ type: 'json', nullable: true })
  allergies: string[];

  @Column({ name: 'chronic_conditions', type: 'json', nullable: true })
  chronicConditions: string[];

  @Column({ name: 'current_medications', type: 'json', nullable: true })
  currentMedications: string[];

  @Column({ name: 'past_surgeries', type: 'json', nullable: true })
  pastSurgeries: string[];

  @Column({ name: 'family_medical_history', type: 'text', nullable: true })
  familyMedicalHistory: string;

  @Column({ name: 'chief_complaint', type: 'text', nullable: true })
  chiefComplaint: string;

  @Column({ name: 'medical_history', type: 'text', nullable: true })
  medicalHistory: string;

  @Column({ name: 'preferred_treatment_type', length: 255, nullable: true })
  preferredTreatmentType: string;

  // Travel Preferences (Tab 3)
  @Column({ name: 'preferred_destinations', type: 'json', nullable: true })
  preferredDestinations: string[];

  @Column({ name: 'travel_budget_min', type: 'decimal', precision: 10, scale: 2, nullable: true })
  travelBudgetMin: number;

  @Column({ name: 'travel_budget_max', type: 'decimal', precision: 10, scale: 2, nullable: true })
  travelBudgetMax: number;

  @Column({ name: 'preferred_departure_city', length: 100, nullable: true })
  preferredDepartureCity: string;

  @Column({ name: 'preferred_departure_date', type: 'date', nullable: true })
  preferredDepartureDate: Date;

  @Column({
    name: 'return_date_flexibility',
    type: 'enum',
    enum: ReturnFlexibility,
    nullable: true,
  })
  returnDateFlexibility: ReturnFlexibility;

  @Column({
    name: 'accommodation_type',
    type: 'enum',
    enum: AccommodationType,
    nullable: true,
  })
  accommodationType: AccommodationType;

  @Column({ name: 'companion_count', default: 0 })
  companionCount: number;

  @Column({ name: 'requires_companion', default: false })
  requiresCompanion: boolean;

  @Column({ name: 'special_requirements', type: 'text', nullable: true })
  specialRequirements: string;

  @Column({ name: 'preferred_travel_month', length: 20, nullable: true })
  preferredTravelMonth: string;

  // Emergency Contact (Tab 4)
  @Column({ name: 'emergency_contact_name', length: 100, nullable: true })
  emergencyContactName: string;

  @Column({ name: 'emergency_contact_phone', length: 20, nullable: true })
  emergencyContactPhone: string;

  @Column({
    name: 'emergency_contact_relation',
    type: 'enum',
    enum: EmergencyRelation,
    nullable: true,
  })
  emergencyContactRelation: EmergencyRelation;

  @Column({ name: 'emergency_contact_email', length: 255, nullable: true })
  emergencyContactEmail: string;

  // Journey Tracking
  @Column({
    name: 'journey_status',
    type: 'enum',
    enum: JourneyStatus,
    default: JourneyStatus.INQUIRY,
  })
  journeyStatus: JourneyStatus;

  @Column({ name: 'journey_stage_changed_at', type: 'timestamp', nullable: true })
  journeyStageChangedAt: Date;

  // Assignment
  @Column({ name: 'assigned_coordinator_id', nullable: true })
  assignedCoordinatorId: string;

  @Column({ name: 'assigned_travel_coordinator_id', nullable: true })
  assignedTravelCoordinatorId: string;

  // Source tracking
  @Column({
    type: 'enum',
    enum: PatientSource,
    default: PatientSource.WEBSITE,
  })
  source: PatientSource;

  @Column({ name: 'source_details', length: 255, nullable: true })
  sourceDetails: string;

  @Column({ name: 'referral_code', length: 50, nullable: true })
  referralCode: string;

  // Notes
  @Column({ name: 'internal_notes', type: 'text', nullable: true })
  internalNotes: string;

  @Column({ type: 'json', nullable: true })
  tags: string[];

  // Status
  @Column({
    type: 'enum',
    enum: PatientStatus,
    default: PatientStatus.ACTIVE,
  })
  status: PatientStatus;

  // Relationships
  @ManyToOne(() => TeamMember, { nullable: true })
  @JoinColumn({ name: 'assigned_coordinator_id' })
  assignedCoordinator: TeamMember;

  @ManyToOne(() => TeamMember, { nullable: true })
  @JoinColumn({ name: 'assigned_travel_coordinator_id' })
  assignedTravelCoordinator: TeamMember;

  @OneToMany(() => PatientJourneyHistory, (history) => history.patient)
  journeyHistory: PatientJourneyHistory[];
}
