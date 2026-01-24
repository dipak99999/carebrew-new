// API Client
export { default as apiClient, tokenStorage, handleApiError } from './client';

// Services
export { authService } from './auth.service';
export { casesService } from './cases.service';
export { appointmentsService } from './appointments.service';
export { messagesService } from './messages.service';
export { notificationsService } from './notifications.service';
export { dashboardService } from './dashboard.service';

// Types
export type { LoginDto, RegisterDto, AuthResponse } from './auth.service';
export type { Case, CreateCaseDto, UpdateCaseDto, PaginatedCases } from './cases.service';
export type { Appointment, CreateAppointmentDto, UpdateAppointmentDto } from './appointments.service';
export type { Conversation, Message, SendMessageDto } from './messages.service';
export type { Notification } from './notifications.service';
export type { DashboardStats } from './dashboard.service';
