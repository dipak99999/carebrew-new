import apiClient from '@/lib/api-client';
import { ApiResponse, Notification } from '@/types';

export const notificationsService = {
  // Get all notifications for current user
  async getNotifications(): Promise<ApiResponse<Notification[]>> {
    return apiClient.get('/notifications');
  },

  // Mark notification as read
  async markAsRead(id: string): Promise<ApiResponse<Notification>> {
    return apiClient.patch(`/notifications/${id}/read`);
  },

  // Mark all notifications as read
  async markAllAsRead(): Promise<ApiResponse<{ updated: number }>> {
    return apiClient.patch('/notifications/read-all');
  },

  // Delete notification
  async deleteNotification(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/notifications/${id}`);
  },

  // Get unread count
  async getUnreadCount(): Promise<ApiResponse<{ count: number }>> {
    return apiClient.get('/notifications/unread-count');
  },
};
