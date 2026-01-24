// API Client
export { default as apiClient, tokenStorage, handleApiError } from './client';

// Services
export { authService } from './auth.service';
export { casesService } from './cases.service';
export { appointmentsService } from './appointments.service';
export { messagesService } from './messages.service';
export { notificationsService } from './notifications.service';
export { dashboardService } from './dashboard.service';
export { treatmentPlansService } from './treatment-plans.service';
export { credentialsService } from './credentials.service';
export { recordsService } from './records.service';

// Types
export type { LoginDto, RegisterDto, AuthResponse } from './auth.service';
export type { Case, CreateCaseDto, UpdateCaseDto, PaginatedCases, QueryCasesDto } from './cases.service';
export type { Appointment, CreateAppointmentDto, UpdateAppointmentDto } from './appointments.service';
export type { Conversation, Message, SendMessageDto } from './messages.service';
export type { Notification } from './notifications.service';
export type { DashboardStats } from './dashboard.service';
export type { TreatmentPlan, CreateTreatmentPlanDto, UpdateTreatmentPlanDto, TreatmentPlanStats } from './treatment-plans.service';
export type { Credential, DoctorProfile, UpdateProfileDto, DoctorStats } from './credentials.service';
export type { PatientRecord, PaginatedRecords, RecordStats } from './records.service';
