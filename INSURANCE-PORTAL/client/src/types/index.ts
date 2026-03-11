// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  timestamp: string;
}

// User Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'claims_reviewer' | 'analyst' | 'compliance_officer' | 'payment_processor';
  phone?: string;
  department?: string;
  isActive: boolean;
  isEmailVerified: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

// Claim Types
export type ClaimStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'pending_documents'
  | 'verified'
  | 'approved'
  | 'rejected'
  | 'disputed'
  | 'paid';

export type ClaimType =
  | 'inpatient'
  | 'outpatient'
  | 'emergency'
  | 'dental'
  | 'vision'
  | 'pharmacy'
  | 'lab_test'
  | 'other';

export type ClaimPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Claim {
  id: string;
  claimNumber: string;
  claimId?: string; // Alias for claimNumber for backwards compatibility
  patientId: string;
  patientName?: string;
  policyNumber: string;
  providerId: string;
  providerName?: string;
  hospitalName?: string;
  claimType: ClaimType;
  status: ClaimStatus;
  priority: ClaimPriority;
  claimedAmount: number;
  amount?: number; // Alias for claimedAmount
  approvedAmount?: number;
  deductible: number;
  coInsurance: number;
  diagnosisCode: string;
  diagnosisDescription?: string;
  procedure?: string; // Alias for procedureDescription
  procedureCode?: string;
  procedureDescription?: string;
  treatmentDate: string;
  submittedAt: string;
  assignedTo?: string;
  assignedToName?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  approvedAt?: string;
  approvedBy?: string;
  rejectionReason?: string;
  notes?: string;
  fraudScore?: number;
  blockchainHash?: string;
  blockchainVerified?: boolean;
  documents?: ClaimDocument[];
  createdAt: string;
  updatedAt: string;
}

export interface ClaimDocument {
  id: string;
  claimId: string;
  documentType: 'medical_bill' | 'prescription' | 'lab_report' | 'discharge_summary' | 'id_proof' | 'other';
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface ClaimTimeline {
  id: string;
  claimId: string;
  action: string;
  description: string;
  performedBy: string;
  performedByName?: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface ClaimFilters {
  status?: ClaimStatus | ClaimStatus[];
  claimType?: ClaimType;
  priority?: ClaimPriority;
  providerId?: string;
  assignedTo?: string;
  minAmount?: number;
  maxAmount?: number;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  limit?: number;
}

// Fraud Detection Types
export type FraudAlertSeverity = 'low' | 'medium' | 'high' | 'critical';
export type FraudAlertStatus = 'new' | 'investigating' | 'resolved' | 'dismissed';
export type FraudAlertType =
  | 'duplicate_claim'
  | 'amount_anomaly'
  | 'frequency_anomaly'
  | 'provider_risk'
  | 'unverified_provider'
  | 'pattern_match'
  | 'high_risk_score';

export interface FraudAlert {
  id: string;
  claimId: string;
  claim?: Claim;
  alertType: FraudAlertType;
  severity: FraudAlertSeverity;
  status: FraudAlertStatus;
  riskScore: number;
  description: string;
  indicators: string[];
  investigatedBy?: string;
  investigatedByName?: string;
  investigationNotes?: string;
  resolution?: string;
  isFraudulent?: boolean;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FraudPattern {
  id: string;
  patternType: string;
  description: string;
  occurrences: number;
  totalAmount: number;
  riskLevel: FraudAlertSeverity;
  providers: string[];
  lastDetected: string;
}

// Payment Types
export type PaymentStatus =
  | 'pending'
  | 'scheduled'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'on_hold';

export type PaymentMethod = 'bank_transfer' | 'check' | 'upi' | 'other';

export interface Payment {
  id: string;
  claimId: string;
  claim?: Claim;
  paymentNumber: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: PaymentMethod;
  recipientName: string;
  recipientAccountNumber?: string;
  recipientBankName?: string;
  recipientIFSC?: string;
  recipientUPI?: string;
  scheduledDate?: string;
  processedAt?: string;
  processedBy?: string;
  processedByName?: string;
  transactionId?: string;
  referenceNumber?: string;
  notes?: string;
  failureReason?: string;
  reconciliationStatus?: 'pending' | 'reconciled' | 'discrepancy';
  reconciledAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentFilters {
  status?: PaymentStatus | PaymentStatus[];
  method?: PaymentMethod;
  claimId?: string;
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
  page?: number;
  limit?: number;
}

// Provider Types
export type ProviderType = 'hospital' | 'clinic' | 'pharmacy' | 'lab' | 'individual_practitioner';
export type ProviderNetworkStatus = 'in_network' | 'out_of_network' | 'pending' | 'suspended';

export interface Provider {
  id: string;
  name: string;
  providerType: ProviderType;
  registrationNumber: string;
  licenseNumber?: string;
  email: string;
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
  };
  networkStatus: ProviderNetworkStatus;
  isVerified: boolean;
  verifiedAt?: string;
  verificationMethod?: 'blockchain' | 'manual' | 'api';
  blockchainAddress?: string;
  specialties?: string[];
  contractStartDate?: string;
  contractEndDate?: string;
  paymentTerms?: string;
  rating?: number;
  totalClaims: number;
  approvedClaims: number;
  rejectedClaims: number;
  totalClaimAmount: number;
  fraudAlerts: number;
  credentials: ProviderCredential[];
  createdAt: string;
  updatedAt: string;
}

export interface ProviderCredential {
  id: string;
  providerId: string;
  credentialType: string;
  issuer: string;
  number: string;
  issuedDate: string;
  expiryDate?: string;
  isVerified: boolean;
  verificationDate?: string;
  documentUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProviderStatistics {
  totalClaims: number;
  approvedClaims: number;
  rejectedClaims: number;
  pendingClaims: number;
  totalClaimAmount: number;
  approvedAmount: number;
  averageClaimAmount: number;
  averageProcessingTime: number;
  fraudAlerts: number;
  approvalRate: number;
}

// Pre-Authorization Types
export type PreAuthStatus = 'pending' | 'approved' | 'denied' | 'expired';

export interface PreAuthorization {
  id: string;
  authNumber: string;
  patientId: string;
  patientName?: string;
  policyNumber: string;
  providerId: string;
  providerName?: string;
  procedureCode: string;
  procedureDescription: string;
  diagnosisCode: string;
  diagnosisDescription?: string;
  estimatedCost: number;
  approvedAmount?: number;
  status: PreAuthStatus;
  requestedDate: string;
  validFrom?: string;
  validUntil?: string;
  approvedBy?: string;
  denialReason?: string;
  notes?: string;
  medicalNecessityScore?: number;
  coverageAnalysis?: {
    isCovered: boolean;
    coveragePercentage: number;
    estimatedPatientCost: number;
    estimatedInsuranceCost: number;
    limitations?: string[];
  };
  createdAt: string;
  updatedAt: string;
}

// Analytics Types
export interface DashboardStats {
  pendingClaims: number;
  approvedThisMonth: number;
  rejectedThisMonth: number;
  fraudAlerts: number;
  avgProcessingTime: string;
  approvalRate: number;
  disputeRate: number;
  totalClaimValue: number;
  claimsByStatus: Array<{ status: string; count: number; amount: number }>;
  claimsByType: Array<{ type: string; count: number; amount: number }>;
  recentClaims: Claim[];
  fraudAlertsSummary: Array<{ type: string; count: number; severity: string }>;
}

export interface ClaimTrend {
  date: string;
  total: number;
  approved: number;
  rejected: number;
  pending: number;
  amount: number;
}

export interface ProcessingTimeMetrics {
  averageTime: number;
  medianTime: number;
  minTime: number;
  maxTime: number;
  byStatus: Array<{ status: string; averageTime: number }>;
}

export interface FinancialSummary {
  totalClaimed: number;
  totalApproved: number;
  totalPaid: number;
  totalPending: number;
  savingsFromRejections: number;
  fraudPrevented: number;
  byMonth: Array<{ month: string; claimed: number; approved: number; paid: number }>;
}

// Notification Types
export type NotificationType =
  | 'claim_submitted'
  | 'claim_approved'
  | 'claim_rejected'
  | 'fraud_alert'
  | 'payment_processed'
  | 'document_uploaded'
  | 'assignment'
  | 'system';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

// Form Types
export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: User['role'];
  department?: string;
  inviteToken?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface CreateClaimData {
  patientId: string;
  policyNumber: string;
  providerId: string;
  claimType: ClaimType;
  claimedAmount: number;
  diagnosisCode: string;
  procedureCode?: string;
  treatmentDate: string;
  notes?: string;
}

export interface UpdateClaimData {
  status?: ClaimStatus;
  priority?: ClaimPriority;
  assignedTo?: string;
  notes?: string;
}

export interface VerifyClaimData {
  notes: string;
}

export interface ApproveClaimData {
  approvedAmount: number;
  notes?: string;
}

export interface RejectClaimData {
  reason: string;
}

export interface ProcessPaymentData {
  method: PaymentMethod;
  recipientAccountNumber?: string;
  recipientBankName?: string;
  recipientIFSC?: string;
  recipientUPI?: string;
  notes?: string;
}
