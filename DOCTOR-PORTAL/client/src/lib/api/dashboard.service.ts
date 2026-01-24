import apiClient from './client';

export interface DashboardStats {
  totalCases: number;
  totalAppointments: number;
  totalPlans: number;
  lastUpdated: string;
}

class DashboardService {
  /**
   * Get dashboard statistics
   */
  async getStats(): Promise<DashboardStats> {
    const response = await apiClient.get<DashboardStats>('/dashboard/stats');
    return response.data;
  }
}

export const dashboardService = new DashboardService();
