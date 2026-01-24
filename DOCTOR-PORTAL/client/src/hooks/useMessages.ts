import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { messagesService } from '@/lib/api';
import { messagesSocket } from '@/lib/websocket';
import { useEffect } from 'react';
import { toast } from 'sonner';

export const useConversations = () => {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: () => messagesService.getConversations({ limit: 100 }),
  });
};

export const useMessages = (conversationId: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['messages', conversationId],
    queryFn: () => messagesService.getMessages({ conversationId, limit: 100 }),
    enabled: !!conversationId,
  });

  // Setup WebSocket listeners for real-time messages
  useEffect(() => {
    if (!conversationId) return;

    const handleNewMessage = (data: any) => {
      // Add new message to the query cache
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    };

    const handleTyping = (data: any) => {
      // You can handle typing indicators here
      console.log('User typing:', data);
    };

    messagesSocket.connect();
    messagesSocket.joinConversation(conversationId);
    messagesSocket.on('message.received', handleNewMessage);
    messagesSocket.on('user.typing', handleTyping);

    return () => {
      messagesSocket.leaveConversation(conversationId);
      messagesSocket.off('message.received', handleNewMessage);
      messagesSocket.off('user.typing', handleTyping);
    };
  }, [conversationId, queryClient]);

  return query;
};

export const useSendMessage = (conversationId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content: string) =>
      messagesSocket.sendMessage({
        conversationId,
        content,
        messageType: 'text',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to send message');
    },
  });
};

export const useMarkMessageAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageId: string) => messagesService.markAsRead(messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages'] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
};
