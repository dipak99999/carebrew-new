export enum AdminRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  SUPPORT = 'support',
  VIEWER = 'viewer',
}

export enum PortalType {
  SUPER_ADMIN = 'super_admin',
  HOSPITAL = 'hospital',
  DOCTOR = 'doctor',
  PATIENT = 'patient',
  AGENCY = 'agency',
  INSURANCE = 'insurance',
}

export enum AdminStatus {
  ACTIVE = 'active',
  PENDING = 'pending',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  BANNED = 'banned',
}

export enum AuditAction {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  EXPORT = 'export',
  LOGIN = 'login',
  LOGOUT = 'logout',
  LOGIN_FAILED = 'login_failed',
  PASSWORD_RESET = 'password_reset',
  STATUS_CHANGE = 'status_change',
  APPROVE = 'approve',
  REJECT = 'reject',
  VERIFY = 'verify',
}
