import { apiClient } from '@/lib/api-client';

export enum ReminderType {
  APPOINTMENT = 'appointment',
  MEDICATION = 'medication',
}

export enum ReminderStatus {
  PENDING = 'pending',
  SENT = 'sent',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export interface Reminder {
  id: string;
  userId: string;
  type: ReminderType;
  title: string;
  description?: string;
  scheduledAt: string;
  isEnabled: boolean;
  status: ReminderStatus;
  emailSent: boolean;
  emailSentAt?: string;
  reminderMinutesBefore: number;
  referenceId?: string;
  metadata?: any;
  isRecurring: boolean;
  recurrencePattern?: string;
  recurrenceConfig?: any;
  recurrenceEndDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReminderDto {
  type: ReminderType;
  title: string;
  description?: string;
  scheduledAt: string;
  isEnabled?: boolean;
  reminderMinutesBefore?: number;
  referenceId?: string;
  metadata?: any;
  isRecurring?: boolean;
  recurrencePattern?: string;
  recurrenceConfig?: any;
  recurrenceEndDate?: string;
}

export interface UpdateReminderDto extends Partial<CreateReminderDto> {}

export interface ReminderPreferences {
  appointments: boolean;
  medications: boolean;
}

class RemindersService {
  async getAll(type?: ReminderType): Promise<Reminder[]> {
    const url = type ? `/reminders?type=${type}` : '/reminders';
    return apiClient.get<Reminder[]>(url);
  }

  async getUpcoming(limit = 5): Promise<Reminder[]> {
    return apiClient.get<Reminder[]>(`/reminders/upcoming?limit=${limit}`);
  }

  async getPreferences(): Promise<ReminderPreferences> {
    return apiClient.get<ReminderPreferences>('/reminders/preferences');
  }

  async updatePreferences(preferences: Partial<ReminderPreferences>): Promise<void> {
    return apiClient.patch('/reminders/preferences', preferences);
  }

  async getById(id: string): Promise<Reminder> {
    return apiClient.get<Reminder>(`/reminders/${id}`);
  }

  async create(data: CreateReminderDto): Promise<Reminder> {
    return apiClient.post<Reminder>('/reminders', data);
  }

  async update(id: string, data: UpdateReminderDto): Promise<Reminder> {
    return apiClient.patch<Reminder>(`/reminders/${id}`, data);
  }

  async toggle(id: string): Promise<Reminder> {
    return apiClient.patch<Reminder>(`/reminders/${id}/toggle`);
  }

  async delete(id: string): Promise<void> {
    return apiClient.delete(`/reminders/${id}`);
  }
}

export const remindersService = new RemindersService();
