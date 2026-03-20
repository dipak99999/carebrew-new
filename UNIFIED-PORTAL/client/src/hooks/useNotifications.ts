import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsService } from '@/lib/api';
import { notificationsSocket } from '@/lib/websocket';
import { useEffect } from 'react';
import { toast } from 'sonner';

export const useNotifications = (unreadOnly = false) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['notifications', { unreadOnly }],
    queryFn: () => notificationsService.findAll({ unreadOnly, limit: 50 }),
  });

  // Setup WebSocket listeners
  useEffect(() => {
    const handleNewNotification = (data: any) => {
      // Invalidate queries to refetch
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });

      // Show toast notification
      toast.info(data.notification.title, {
        description: data.notification.message,
      });
    };

    const handleUnreadCount = (data: any) => {
      queryClient.setQueryData(['notifications', 'unread-count'], data.unreadCount);
    };

    // Connect and listen for notifications
    notificationsSocket.connect();
    notificationsSocket.on('notification.received', handleNewNotification);
    notificationsSocket.on('notification.unread_count', handleUnreadCount);

    return () => {
      notificationsSocket.off('notification.received', handleNewNotification);
      notificationsSocket.off('notification.unread_count', handleUnreadCount);
    };
  }, [queryClient]);

  return query;
};

export const useUnreadNotificationsCount = () => {
  return useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: () => notificationsService.getUnreadCount(),
    refetchInterval: 30000, // Refetch every 30 seconds
  });
};

export const useMarkNotificationAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationsService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
    },
  });
};

export const useMarkAllNotificationsAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationsService.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('All notifications marked as read');
    },
  });
};

export const useDeleteNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] });
      toast.success('Notification deleted');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete notification');
    },
  });
};

// Re-export Hospital Admin notification hooks
export { useUnreadCount, useMarkAsRead, useMarkAllAsRead, useDeleteAllRead } from "./ha-useNotifications";

