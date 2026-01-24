// Base types
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Patient types
export type PatientStatus =
  | 'inquiry'
  | 'documents_pending'
  | 'in_treatment'
  | 'completed'
  | 'cancelled';

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  countryCode: string;
  dateOfBirth?: string;
  gender?: string;
  passportNumber?: string;
  treatmentType: string;
  status: PatientStatus;
  coordinator?: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  hospital?: {
    id: string;
    name: string;
  };
  medicalHistory?: string;
  allergies?: string[];
  currentMedications?: string[];
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };
  createdAt: string;
  updatedAt: string;
  lastUpdated?: string;
  avatar?: string;
}

export interface PatientFilters extends PaginationParams {
  search?: string;
  status?: PatientStatus | 'all';
  country?: string;
  treatmentType?: string;
  coordinatorId?: string;
}

export interface CreatePatientDto {
  name: string;
  email: string;
  phone: string;
  country: string;
  countryCode: string;
  dateOfBirth?: string;
  gender?: string;
  passportNumber?: string;
  treatmentType: string;
  medicalHistory?: string;
  allergies?: string[];
  currentMedications?: string[];
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };
}

export interface UpdatePatientDto extends Partial<CreatePatientDto> {
  status?: PatientStatus;
  coordinatorId?: string;
  hospitalId?: string;
}

// Hospital types
export type HospitalStatus = 'active' | 'inactive' | 'pending';

export interface Hospital {
  id: string;
  name: string;
  country: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  description?: string;
  specialties: string[];
  accreditations: string[];
  status: HospitalStatus;
  rating?: number;
  totalPatients?: number;
  successRate?: number;
  commissionRate?: number;
  logo?: string;
  images?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface HospitalFilters extends PaginationParams {
  search?: string;
  country?: string;
  city?: string;
  specialty?: string;
  status?: HospitalStatus;
}

export interface CreateHospitalDto {
  name: string;
  country: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  description?: string;
  specialties: string[];
  accreditations?: string[];
  commissionRate?: number;
}

export interface UpdateHospitalDto extends Partial<CreateHospitalDto> {
  status?: HospitalStatus;
}

// Treatment types
export type TreatmentStatus =
  | 'requested'
  | 'proposal_sent'
  | 'approved'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface Treatment {
  id: string;
  patientId: string;
  patient: {
    id: string;
    name: string;
    email: string;
  };
  hospitalId: string;
  hospital: {
    id: string;
    name: string;
    country: string;
    city: string;
  };
  treatmentType: string;
  description?: string;
  status: TreatmentStatus;
  estimatedCost?: number;
  actualCost?: number;
  currency?: string;
  startDate?: string;
  endDate?: string;
  duration?: number;
  proposal?: {
    id: string;
    description: string;
    cost: number;
    duration: number;
    sentAt: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface TreatmentFilters extends PaginationParams {
  status?: TreatmentStatus;
  patientId?: string;
  hospitalId?: string;
  treatmentType?: string;
}

export interface CreateTreatmentDto {
  patientId: string;
  hospitalId: string;
  treatmentType: string;
  description?: string;
}

export interface UpdateTreatmentDto extends Partial<CreateTreatmentDto> {
  status?: TreatmentStatus;
  estimatedCost?: number;
  actualCost?: number;
  startDate?: string;
  endDate?: string;
}

// Travel types
export type TravelItemType = 'flight' | 'visa' | 'accommodation' | 'transport';
export type TravelItemStatus = 'pending' | 'confirmed' | 'cancelled';

export interface TravelItem {
  id: string;
  patientId: string;
  patient?: {
    id: string;
    name: string;
  };
  type: TravelItemType;
  status: TravelItemStatus;
  description: string;
  cost?: number;
  currency?: string;
  bookingReference?: string;
  bookingDate?: string;
  travelDate?: string;
  details?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface TravelFilters extends PaginationParams {
  patientId?: string;
  type?: TravelItemType;
  status?: TravelItemStatus;
}

export interface CreateTravelItemDto {
  patientId: string;
  type: TravelItemType;
  description: string;
  cost?: number;
  currency?: string;
  bookingReference?: string;
  bookingDate?: string;
  travelDate?: string;
  details?: Record<string, any>;
}

export interface UpdateTravelItemDto extends Partial<CreateTravelItemDto> {
  status?: TravelItemStatus;
}

// Billing types
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patient: {
    id: string;
    name: string;
    email: string;
  };
  hospitalId?: string;
  hospital?: {
    id: string;
    name: string;
  };
  amount: number;
  currency: string;
  status: InvoiceStatus;
  items: InvoiceItem[];
  dueDate?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Payment {
  id: string;
  invoiceId: string;
  invoice?: Invoice;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod?: string;
  transactionId?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Commission {
  id: string;
  hospitalId: string;
  hospital: {
    id: string;
    name: string;
  };
  amount: number;
  currency: string;
  rate: number;
  baseAmount: number;
  status: 'pending' | 'paid';
  period: string;
  createdAt: string;
  updatedAt: string;
}

export interface BillingFilters extends PaginationParams {
  status?: InvoiceStatus | PaymentStatus;
  patientId?: string;
  hospitalId?: string;
  startDate?: string;
  endDate?: string;
}

// Message types
export type MessageStatus = 'sent' | 'delivered' | 'read';
export type MessageType = 'patient' | 'hospital' | 'internal';

export interface Message {
  id: string;
  senderId: string;
  sender: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  recipientId: string;
  recipient: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  subject?: string;
  message: string;
  type: MessageType;
  status: MessageStatus;
  attachments?: string[];
  createdAt: string;
  updatedAt: string;
  readAt?: string;
}

export interface MessageFilters extends PaginationParams {
  type?: MessageType;
  status?: MessageStatus;
  senderId?: string;
  recipientId?: string;
}

export interface CreateMessageDto {
  recipientId: string;
  subject?: string;
  message: string;
  type?: MessageType;
  attachments?: string[];
}

export interface BroadcastMessageDto {
  recipientIds: string[];
  subject?: string;
  message: string;
  type?: MessageType;
}

// Analytics types
export interface DashboardStats {
  totalPatients: number;
  activePatients: number;
  completedTreatments: number;
  totalRevenue: number;
  pendingInquiries: number;
  upcomingAppointments: number;
  revenueChange?: number;
  patientsChange?: number;
}

export interface PatientAnalytics {
  totalPatients: number;
  byStatus: Record<PatientStatus, number>;
  byCountry: Array<{ country: string; count: number }>;
  byTreatmentType: Array<{ type: string; count: number }>;
  monthlyGrowth: Array<{ month: string; count: number }>;
}

export interface HospitalPerformance {
  hospitalId: string;
  hospitalName: string;
  totalPatients: number;
  completedTreatments: number;
  successRate: number;
  averageCost: number;
  totalRevenue: number;
  commission: number;
}

export interface RevenueAnalytics {
  totalRevenue: number;
  byMonth: Array<{ month: string; amount: number }>;
  byHospital: Array<{ hospitalId: string; hospitalName: string; amount: number }>;
  byTreatmentType: Array<{ type: string; amount: number }>;
  commissionEarned: number;
}

// Settings types
export interface AgencyProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  website?: string;
  description?: string;
  logo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationSettings {
  emailNotifications: boolean;
  smsNotifications: boolean;
  newPatientInquiry: boolean;
  treatmentUpdates: boolean;
  paymentReceived: boolean;
  upcomingAppointments: boolean;
}

// Common types
export interface ApiError {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}
