import apiClient from './client';

export interface CreateConversationDto {
  patientId: string;
  patientName: string;
  patientEmail?: string;
  patientCaseId?: string;
  title?: string;
  conversationType?: string;
}

export interface SendMessageDto {
  conversationId: string;
  content: string;
  messageType?: string;
  attachments?: any[];
  replyToMessageId?: string;
  isUrgent?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  patientName: string;
  lastMessageAt: string;
  lastMessageText: string;
  doctorUnreadCount: number;
  status: string;
}

export interface Message {
  id: string;
  conversationId: string;
  content: string;
  senderType: string;
  senderName: string;
  sentAt: string;
  isRead: boolean;
}

class MessagesService {
  /**
   * Create conversation
   */
  async createConversation(data: CreateConversationDto): Promise<Conversation> {
    const response = await apiClient.post<Conversation>('/messages/conversations', data);
    return response.data;
  }

  /**
   * Get all conversations
   */
  async getConversations(query: any = {}): Promise<any> {
    const response = await apiClient.get('/messages/conversations', { params: query });
    return response.data;
  }

  /**
   * Get conversation by ID
   */
  async getConversation(id: string): Promise<Conversation> {
    const response = await apiClient.get<Conversation>(`/messages/conversations/${id}`);
    return response.data;
  }

  /**
   * Send message
   */
  async sendMessage(data: SendMessageDto): Promise<Message> {
    const response = await apiClient.post<Message>('/messages', data);
    return response.data;
  }

  /**
   * Get messages
   */
  async getMessages(query: any = {}): Promise<any> {
    const response = await apiClient.get('/messages', { params: query });
    return response.data;
  }

  /**
   * Mark message as read
   */
  async markAsRead(messageId: string): Promise<Message> {
    const response = await apiClient.patch<Message>(`/messages/${messageId}/read`);
    return response.data;
  }

  /**
   * Mark all messages in conversation as read
   */
  async markAllAsRead(conversationId: string): Promise<void> {
    await apiClient.patch(`/messages/conversations/${conversationId}/read-all`);
  }

  /**
   * Get unread count
   */
  async getUnreadCount(): Promise<number> {
    const response = await apiClient.get<number>('/messages/unread/count');
    return response.data;
  }

  /**
   * Archive conversation
   */
  async archiveConversation(conversationId: string): Promise<Conversation> {
    const response = await apiClient.patch<Conversation>(`/messages/conversations/${conversationId}/archive`);
    return response.data;
  }

  /**
   * Delete message
   */
  async deleteMessage(messageId: string): Promise<void> {
    await apiClient.delete(`/messages/${messageId}`);
  }
}

export const messagesService = new MessagesService();
