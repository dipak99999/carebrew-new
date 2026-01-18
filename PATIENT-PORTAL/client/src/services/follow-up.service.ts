import { apiClient } from '@/lib/api-client'

export interface Appointment {
  id: string
  type: 'video' | 'in-person' | 'phone'
  doctorName: string
  specialty: string
  hospital: string
  date: string
  time: string
  purpose: string
  status: 'scheduled' | 'completed' | 'cancelled'
  meetingLink?: string
  notes?: string
}

export interface Medication {
  id: string
  name: string
  dosage: string
  frequency: string
  startDate: string
  endDate: string
  prescribedBy: string
  instructions: string
  reminderEnabled: boolean
  remainingDays?: number
}

export interface MedicationLog {
  id: string
  medicationId: string
  takenAt: string
  scheduledFor: string
  status: 'taken' | 'missed' | 'skipped'
  notes?: string
}

export interface CreateAppointmentDto {
  doctorId: string
  type: 'video' | 'in-person' | 'phone'
  date: string
  time: string
  purpose: string
}

export interface CreateMedicationDto {
  name: string
  dosage: string
  frequency: string
  startDate: string
  endDate: string
  instructions: string
  reminderEnabled: boolean
}

export interface LogMedicationDto {
  medicationId: string
  status: 'taken' | 'missed' | 'skipped'
  takenAt: string
  notes?: string
}

class FollowUpService {
  // Appointments
  /**
   * Get all appointments
   */
  async getAppointments(): Promise<Appointment[]> {
    return apiClient.get('/follow-up/appointments')
  }

  /**
   * Get upcoming appointments
   */
  async getUpcomingAppointments(): Promise<Appointment[]> {
    return apiClient.get('/follow-up/appointments/upcoming')
  }

  /**
   * Get a specific appointment
   */
  async getAppointment(id: string): Promise<Appointment> {
    return apiClient.get(`/follow-up/appointments/${id}`)
  }

  /**
   * Create a new appointment
   */
  async createAppointment(data: CreateAppointmentDto): Promise<Appointment> {
    return apiClient.post('/follow-up/appointments', data)
  }

  /**
   * Cancel an appointment
   */
  async cancelAppointment(id: string): Promise<void> {
    return apiClient.patch(`/follow-up/appointments/${id}/cancel`)
  }

  /**
   * Reschedule an appointment
   */
  async rescheduleAppointment(
    id: string,
    data: { date: string; time: string }
  ): Promise<Appointment> {
    return apiClient.patch(`/follow-up/appointments/${id}/reschedule`, data)
  }

  // Medications
  /**
   * Get all medications
   */
  async getMedications(): Promise<Medication[]> {
    return apiClient.get('/follow-up/medications')
  }

  /**
   * Get active medications
   */
  async getActiveMedications(): Promise<Medication[]> {
    return apiClient.get('/follow-up/medications/active')
  }

  /**
   * Get a specific medication
   */
  async getMedication(id: string): Promise<Medication> {
    return apiClient.get(`/follow-up/medications/${id}`)
  }

  /**
   * Add a new medication
   */
  async addMedication(data: CreateMedicationDto): Promise<Medication> {
    return apiClient.post('/follow-up/medications', data)
  }

  /**
   * Update a medication
   */
  async updateMedication(
    id: string,
    data: Partial<CreateMedicationDto>
  ): Promise<Medication> {
    return apiClient.patch(`/follow-up/medications/${id}`, data)
  }

  /**
   * Delete a medication
   */
  async deleteMedication(id: string): Promise<void> {
    return apiClient.delete(`/follow-up/medications/${id}`)
  }

  // Medication Logs
  /**
   * Get medication logs
   */
  async getMedicationLogs(medicationId: string): Promise<MedicationLog[]> {
    return apiClient.get(`/follow-up/medications/${medicationId}/logs`)
  }

  /**
   * Log medication intake
   */
  async logMedication(data: LogMedicationDto): Promise<MedicationLog> {
    return apiClient.post('/follow-up/medication-logs', data)
  }

  /**
   * Get adherence statistics
   */
  async getAdherenceStats(): Promise<{
    totalDoses: number
    takenDoses: number
    missedDoses: number
    adherenceRate: number
  }> {
    return apiClient.get('/follow-up/medications/adherence')
  }

  /**
   * Get today's medication schedule
   */
  async getTodaySchedule(): Promise<{
    medication: Medication
    scheduledTime: string
    status: 'pending' | 'taken' | 'missed'
  }[]> {
    return apiClient.get('/follow-up/medications/today')
  }
}

export const followUpService = new FollowUpService()
