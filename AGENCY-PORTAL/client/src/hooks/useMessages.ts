import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as messagesApi from '@/api/messages';
import { MessageFilters, CreateMessageDto, BroadcastMessageDto } from '@/types/api';

// Query keys
export const messageKeys = {
  all: ['messages'] as const,
  lists: () => [...messageKeys.all, 'list'] as const,
  list: (filters?: MessageFilters) => [...messageKeys.lists(), filters] as const,
  details: () => [...messageKeys.all, 'detail'] as const,
  detail: (id: string) => [...messageKeys.details(), id] as const,
  conversation: (userId: string, page?: number) =>
    [...messageKeys.all, 'conversation', userId, page] as const,
  unreadCount: () => [...messageKeys.all, 'unread-count'] as const,
};

// Queries
export function useMessages(filters?: MessageFilters) {
  return useQuery({
    queryKey: messageKeys.list(filters),
    queryFn: () => messagesApi.getMessages(filters),
  });
}

export function useMessage(id: string | undefined) {
  return useQuery({
    queryKey: messageKeys.detail(id!),
    queryFn: () => messagesApi.getMessage(id!),
    enabled: !!id,
  });
}

export function useConversation(userId: string | undefined, page?: number, limit?: number) {
  return useQuery({
    queryKey: messageKeys.conversation(userId!, page),
    queryFn: () => messagesApi.getConversation({ userId: userId!, page, limit }),
    enabled: !!userId,
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: messageKeys.unreadCount(),
    queryFn: () => messagesApi.getUnreadCount(),
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}

// Mutations
export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateMessageDto) => messagesApi.sendMessage(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: messageKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: messageKeys.conversation(data.recipientId),
      });
      toast.success('Message sent successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to send message');
    },
  });
}

export function useBroadcastMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: BroadcastMessageDto) => messagesApi.broadcastMessage(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: messageKeys.lists() });
      toast.success('Broadcast message sent successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to send broadcast message');
    },
  });
}

export function useMarkMessageRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => messagesApi.markMessageRead(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: messageKeys.lists() });
      queryClient.invalidateQueries({ queryKey: messageKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: messageKeys.unreadCount() });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to mark message as read');
    },
  });
}

export function useDeleteMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => messagesApi.deleteMessage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: messageKeys.lists() });
      toast.success('Message deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete message');
    },
  });
}
