import { apiClient } from '@/lib/api-client'

export type NotificationType = 'appointment' | 'document' | 'message' | 'billing' | 'treatment'

export interface Notification {
  id: string
  type: NotificationType
  title: string
  description: string
  timestamp: string
  unread: boolean
  actionLabel?: string
  actionLink?: string
  metadata?: Record<string, any>
}

export interface NotificationPreferences {
  email: {
    appointments: boolean
    documents: boolean
    messages: boolean
    billing: boolean
    treatments: boolean
  }
  push: {
    appointments: boolean
    documents: boolean
    messages: boolean
    billing: boolean
    treatments: boolean
  }
  sms: {
    appointments: boolean
    critical: boolean
  }
}

class NotificationsService {
  /**
   * Get all notifications
   */
  async getNotifications(): Promise<Notification[]> {
    return apiClient.get('/notifications')
  }

  /**
   * Get unread notifications
   */
  async getUnreadNotifications(): Promise<Notification[]> {
    return apiClient.get('/notifications/unread')
  }

  /**
   * Get notifications by type
   */
  async getNotificationsByType(type: NotificationType): Promise<Notification[]> {
    return apiClient.get(`/notifications?type=${type}`)
  }

  /**
   * Mark a notification as read
   */
  async markAsRead(id: string): Promise<void> {
    return apiClient.patch(`/notifications/${id}/read`)
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<void> {
    return apiClient.patch('/notifications/read-all')
  }

  /**
   * Delete a notification
   */
  async deleteNotification(id: string): Promise<void> {
    return apiClient.delete(`/notifications/${id}`)
  }

  /**
   * Delete all read notifications
   */
  async deleteAllRead(): Promise<void> {
    return apiClient.delete('/notifications/read')
  }

  /**
   * Get unread count
   */
  async getUnreadCount(): Promise<number> {
    const response = await apiClient.get('/notifications/unread-count')
    return response.count
  }

  /**
   * Get notification preferences
   */
  async getPreferences(): Promise<NotificationPreferences> {
    return apiClient.get('/notifications/preferences')
  }

  /**
   * Update notification preferences
   */
  async updatePreferences(
    preferences: Partial<NotificationPreferences>
  ): Promise<NotificationPreferences> {
    return apiClient.patch('/notifications/preferences', preferences)
  }

  /**
   * Test notification delivery
   */
  async testNotification(channel: 'email' | 'push' | 'sms'): Promise<void> {
    return apiClient.post('/notifications/test', { channel })
  }
}

export const notificationsService = new NotificationsService()
