import apiClient from '@/lib/api-client';
import {
  Message,
  MessageFilters,
  CreateMessageDto,
  BroadcastMessageDto,
  PaginatedResponse,
} from '@/types/api';

export const getMessages = async (
  params?: MessageFilters
): Promise<PaginatedResponse<Message>> => {
  return apiClient.get('/messages', { params });
};

export const getMessage = async (id: string): Promise<Message> => {
  return apiClient.get(`/messages/${id}`);
};

export const sendMessage = async (data: CreateMessageDto): Promise<Message> => {
  return apiClient.post('/messages', data);
};

export const broadcastMessage = async (data: BroadcastMessageDto): Promise<Message[]> => {
  return apiClient.post('/messages/broadcast', data);
};

export const markMessageRead = async (id: string): Promise<Message> => {
  return apiClient.patch(`/messages/${id}/read`);
};

export const deleteMessage = async (id: string): Promise<void> => {
  return apiClient.delete(`/messages/${id}`);
};

export const getConversation = async (params: {
  userId: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResponse<Message>> => {
  return apiClient.get('/messages/conversation', { params });
};

export const getUnreadCount = async (): Promise<{ count: number }> => {
  return apiClient.get('/messages/unread/count');
};
