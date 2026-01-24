export const APP_CONSTANTS = {
  // API Configuration
  API_PREFIX: 'api/v1',
  DEFAULT_PORT: 3001,

  // Fraud Detection Thresholds
  FRAUD: {
    HIGH_VALUE_THRESHOLD: 50000,
    VERY_HIGH_VALUE_THRESHOLD: 100000,
    CRITICAL_VALUE_THRESHOLD: 200000,
    VARIANCE_THRESHOLD: 15, // Percentage
    DUPLICATE_WINDOW_DAYS: 90,
    HIGH_RISK_SCORE: 75,
    MEDIUM_RISK_SCORE: 50,
    LOW_RISK_SCORE: 25,
  },

  // Fraud Detection Rule Weights
  FRAUD_RULE_WEIGHTS: {
    DUPLICATE_DETECTION: 25,
    BILLING_ANOMALY: 30,
    PROVIDER_COLLUSION: 20,
    TIMELINE_INCONSISTENCY: 15,
    THRESHOLD_BREACH: 10,
  },

  // Security
  SECURITY: {
    BCRYPT_ROUNDS: 12,
    OTP_LENGTH: 6,
    OTP_EXPIRATION_SECONDS: 300, // 5 minutes
    MAX_LOGIN_ATTEMPTS: 5,
    LOCKOUT_DURATION_SECONDS: 900, // 15 minutes
  },

  // JWT
  JWT: {
    ACCESS_TOKEN_EXPIRATION: '24h',
    REFRESH_TOKEN_EXPIRATION: '7d',
  },

  // Rate Limiting
  RATE_LIMIT: {
    TTL: 60, // seconds
    MAX_REQUESTS: 100,
  },

  // Payment Processing
  PAYMENT: {
    BATCH_SIZE: 50,
    RETRY_ATTEMPTS: 3,
  },

  // File Upload
  FILE_UPLOAD: {
    MAX_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_TYPES: [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv',
    ],
  },

  // Claim Statuses
  CLAIM_STATUS: {
    PENDING: 'pending',
    UNDER_REVIEW: 'under_review',
    VERIFIED: 'verified',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    DISPUTED: 'disputed',
    PAID: 'paid',
  },

  // Claim Types
  CLAIM_TYPE: {
    MEDICAL: 'medical',
    SURGICAL: 'surgical',
    PHARMACY: 'pharmacy',
    DIAGNOSTIC: 'diagnostic',
    DENTAL: 'dental',
    EMERGENCY: 'emergency',
    OTHER: 'other',
  },

  // Risk Levels
  RISK_LEVEL: {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    CRITICAL: 'critical',
  },

  // User Roles
  USER_ROLES: {
    ADMIN: 'admin',
    CLAIMS_REVIEWER: 'claims_reviewer',
    ANALYST: 'analyst',
    COMPLIANCE_OFFICER: 'compliance_officer',
    PAYMENT_PROCESSOR: 'payment_processor',
  },

  // Provider Network Status
  PROVIDER_NETWORK_STATUS: {
    IN_NETWORK: 'in_network',
    OUT_OF_NETWORK: 'out_of_network',
    PREFERRED: 'preferred',
    SUSPENDED: 'suspended',
  },

  // Compliance Types
  COMPLIANCE_TYPE: {
    HIPAA: 'hipaa',
    SOC2: 'soc2',
    GDPR: 'gdpr',
    REGIONAL: 'regional',
    INTERNAL: 'internal',
  },
};
