import { apiClient } from '@/lib/api-client'

export interface Conversation {
  id: string
  name: string
  type: 'doctor' | 'hospital' | 'agency'
  avatar?: string
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
  isOnline: boolean
  specialty?: string
}

export interface Message {
  id: string
  conversationId: string
  senderId: string
  content: string
  timestamp: string
  isRead: boolean
  attachments?: {
    id: string
    name: string
    url: string
    type: string
  }[]
}

export interface SendMessageDto {
  conversationId: string
  content: string
  attachments?: File[]
}

class MessagesService {
  /**
   * Get all conversations for the current user
   */
  async getConversations(): Promise<Conversation[]> {
    return apiClient.get('/messages/conversations')
  }

  /**
   * Get a specific conversation by ID
   */
  async getConversation(id: string): Promise<Conversation> {
    return apiClient.get(`/messages/conversations/${id}`)
  }

  /**
   * Get messages for a conversation
   */
  async getMessages(conversationId: string): Promise<Message[]> {
    return apiClient.get(`/messages/conversations/${conversationId}/messages`)
  }

  /**
   * Send a message in a conversation
   */
  async sendMessage(data: SendMessageDto): Promise<Message> {
    return apiClient.post(`/messages/conversations/${data.conversationId}/messages`, {
      content: data.content,
    })
  }

  /**
   * Create a new conversation with a provider and send initial message
   */
  async createConversation(providerId: string, providerName: string, message: string): Promise<any> {
    return apiClient.post('/messages/conversations', {
      participantId: providerId,
      participantName: providerName,
      initialMessage: message,
    })
  }

  /**
   * Mark a message as read
   */
  async markAsRead(messageId: string): Promise<void> {
    return apiClient.patch(`/messages/${messageId}/read`)
  }

  /**
   * Mark all messages in a conversation as read
   */
  async markConversationAsRead(conversationId: string): Promise<void> {
    return apiClient.patch(`/messages/conversations/${conversationId}/read`)
  }

  /**
   * Get unread message count
   */
  async getUnreadCount(): Promise<number> {
    const response = await apiClient.get('/messages/unread-count')
    return response.count
  }
}

export const messagesService = new MessagesService()
