import apiClient from './client';

export interface Notification {
  id: string;
  notificationType: string;
  title: string;
  message: string;
  priority: string;
  isRead: boolean;
  actionUrl?: string;
  createdAt: string;
}

export interface PaginatedNotifications {
  data: Notification[];
  total: number;
  page: number;
  limit: number;
}

class NotificationsService {
  /**
   * Get all notifications
   */
  async findAll(query: any = {}): Promise<PaginatedNotifications> {
    const response = await apiClient.get<any>('/notifications', { params: query });
    // Server wraps response in { success, data, timestamp } structure
    const result = response.data?.data || response.data;
    // Ensure we return proper structure with data array
    return {
      data: Array.isArray(result?.data) ? result.data : Array.isArray(result) ? result : [],
      total: result?.total || 0,
      page: result?.page || 1,
      limit: result?.limit || 50,
    };
  }

  /**
   * Get notification by ID
   */
  async findOne(id: string): Promise<Notification> {
    const response = await apiClient.get<Notification>(`/notifications/${id}`);
    return response.data;
  }

  /**
   * Mark notification as read
   */
  async markAsRead(id: string): Promise<Notification> {
    const response = await apiClient.patch<Notification>(`/notifications/${id}/read`);
    return response.data;
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<void> {
    await apiClient.patch('/notifications/read-all');
  }

  /**
   * Get unread count
   */
  async getUnreadCount(): Promise<number> {
    const response = await apiClient.get<number>('/notifications/unread/count');
    return response.data;
  }

  /**
   * Get notification statistics
   */
  async getStats(): Promise<any> {
    const response = await apiClient.get('/notifications/stats');
    return response.data;
  }

  /**
   * Archive notification
   */
  async archive(id: string): Promise<Notification> {
    const response = await apiClient.patch<Notification>(`/notifications/${id}/archive`);
    return response.data;
  }

  /**
   * Dismiss notification
   */
  async dismiss(id: string): Promise<Notification> {
    const response = await apiClient.patch<Notification>(`/notifications/${id}/dismiss`);
    return response.data;
  }

  /**
   * Delete notification
   */
  async delete(id: string): Promise<void> {
    await apiClient.delete(`/notifications/${id}`);
  }
}

export const notificationsService = new NotificationsService();
