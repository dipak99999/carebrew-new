import apiClient from './client';

export interface CreateAppointmentDto {
  title: string;
  description?: string;
  appointmentType: string;
  patientInfo: {
    patientId: string;
    patientName: string;
    patientEmail: string;
    patientPhone: string;
  };
  patientCaseId?: string;
  scheduledAt: Date;
  duration?: number;
  location?: string;
  isVideoCall?: boolean;
  reasonForVisit?: string;
  consultationFee?: number;
}

export interface UpdateAppointmentDto {
  title?: string;
  description?: string;
  status?: string;
  scheduledAt?: Date;
  duration?: number;
  location?: string;
  clinicalNotes?: string;
}

export interface RescheduleAppointmentDto {
  newScheduledAt: Date;
  reason?: string;
}

export interface CancelAppointmentDto {
  cancellationReason: string;
  cancellationNotes?: string;
}

export interface Appointment {
  id: string;
  title: string;
  appointmentType: string;
  status: string;
  patientName: string;
  scheduledAt: string;
  duration: number;
  isVideoCall: boolean;
  createdAt: string;
}

export interface PaginatedAppointments {
  data: Appointment[];
  total: number;
  page: number;
  limit: number;
}

class AppointmentsService {
  /**
   * Create appointment
   */
  async create(data: CreateAppointmentDto): Promise<Appointment> {
    const response = await apiClient.post<Appointment>('/appointments', data);
    return response.data;
  }

  /**
   * Get all appointments
   */
  async findAll(query: any = {}): Promise<PaginatedAppointments> {
    const response = await apiClient.get<any>('/appointments', { params: query });
    // Server wraps response in { success, data, timestamp } structure
    const result = response.data?.data || response.data;
    // Ensure we return proper structure with data array
    return {
      data: Array.isArray(result?.data) ? result.data : Array.isArray(result) ? result : [],
      total: result?.total || 0,
      page: result?.page || 1,
      limit: result?.limit || 10,
    };
  }

  /**
   * Get appointment by ID
   */
  async findOne(id: string): Promise<Appointment> {
    const response = await apiClient.get<Appointment>(`/appointments/${id}`);
    return response.data;
  }

  /**
   * Update appointment
   */
  async update(id: string, data: UpdateAppointmentDto): Promise<Appointment> {
    const response = await apiClient.patch<Appointment>(`/appointments/${id}`, data);
    return response.data;
  }

  /**
   * Confirm appointment
   */
  async confirm(id: string): Promise<Appointment> {
    const response = await apiClient.patch<Appointment>(`/appointments/${id}/confirm`);
    return response.data;
  }

  /**
   * Start appointment
   */
  async start(id: string): Promise<Appointment> {
    const response = await apiClient.patch<Appointment>(`/appointments/${id}/start`);
    return response.data;
  }

  /**
   * Complete appointment
   */
  async complete(id: string, data?: { completionNotes?: string }): Promise<Appointment> {
    const response = await apiClient.patch<Appointment>(`/appointments/${id}/complete`, data || {});
    return response.data;
  }

  /**
   * Reschedule appointment
   */
  async reschedule(id: string, data: RescheduleAppointmentDto): Promise<Appointment> {
    const response = await apiClient.patch<Appointment>(`/appointments/${id}/reschedule`, data);
    return response.data;
  }

  /**
   * Cancel appointment
   */
  async cancel(id: string, data: CancelAppointmentDto): Promise<Appointment> {
    const response = await apiClient.patch<Appointment>(`/appointments/${id}/cancel`, data);
    return response.data;
  }

  /**
   * Get appointment statistics
   */
  async getStats(): Promise<any> {
    const response = await apiClient.get('/appointments/stats');
    return response.data;
  }

  /**
   * Delete appointment
   */
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/appointments/${id}`);
  }
}

export const appointmentsService = new AppointmentsService();
