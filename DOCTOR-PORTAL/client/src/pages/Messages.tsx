import { useState, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { cn, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import {
  Search,
  MessageSquare,
  Video,
  Phone,
  User,
  CheckCheck,
  Clock,
  Send,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { useConversations, useMessages, useSendMessage } from '@/hooks/useMessages'
import { useAuth } from '@/contexts/AuthContext'

export default function Messages() {
  const { id: conversationId } = useParams()
  const { doctor } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedConversation, setSelectedConversation] = useState<string | null>(conversationId || null)
  const [messageInput, setMessageInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Fetch conversations
  const { data: conversationsData, isLoading: conversationsLoading } = useConversations()
  const conversations = Array.isArray(conversationsData?.data) ? conversationsData.data : Array.isArray(conversationsData) ? conversationsData : []

  // Fetch messages for selected conversation
  const { data: messagesData, isLoading: messagesLoading } = useMessages(selectedConversation || '')
  const messages = Array.isArray(messagesData?.data) ? messagesData.data : Array.isArray(messagesData) ? messagesData : []

  // Send message mutation
  const sendMessageMutation = useSendMessage(selectedConversation || '')

  // Filter conversations based on search
  const filteredConversations = conversations.filter((conv: any) =>
    conv.participantName?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Update selected conversation when URL changes
  useEffect(() => {
    if (conversationId) {
      setSelectedConversation(conversationId)
    }
  }, [conversationId])

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !selectedConversation) return

    try {
      await sendMessageMutation.mutateAsync(messageInput.trim())
      setMessageInput('')
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const selectedConv = conversations.find((c: any) => c.id === selectedConversation)

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6 animate-fade-in">
      {/* Conversations List */}
      <div className="w-80 flex flex-col card-dashboard">
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversationsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">No conversations</h3>
              <p className="text-sm text-muted-foreground">
                {searchQuery ? 'No matches found' : 'Start a conversation with a patient'}
              </p>
            </div>
          ) : (
            filteredConversations.map((conversation: any) => (
              <button
                key={conversation.id}
                onClick={() => setSelectedConversation(conversation.id)}
                className={cn(
                  'w-full flex items-start gap-3 p-4 text-left hover:bg-muted/50 transition-colors border-b',
                  selectedConversation === conversation.id && 'bg-muted'
                )}
              >
                <Avatar className="h-10 w-10">
                  <AvatarFallback>
                    {conversation.participantName?.split(' ').map((n: string) => n[0]).join('') || 'P'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-medium truncate">{conversation.participantName || 'Patient'}</h3>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {getRelativeTime(conversation.lastMessageAt || conversation.updatedAt)}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {conversation.lastMessage || 'No messages yet'}
                  </p>
                </div>
                {conversation.unreadCount > 0 && (
                  <Badge variant="destructive" className="shrink-0">
                    {conversation.unreadCount}
                  </Badge>
                )}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Message Thread */}
      <div className="flex-1 flex flex-col card-dashboard">
        {selectedConversation && selectedConv ? (
          <>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback>
                    {selectedConv.participantName?.split(' ').map((n: string) => n[0]).join('') || 'P'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="font-semibold">{selectedConv.participantName || 'Patient'}</h2>
                  <p className="text-sm text-muted-foreground">
                    {selectedConv.caseTitle || 'Patient conversation'}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon">
                  <Phone className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Video className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <User className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messagesLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="font-semibold mb-2">No messages yet</h3>
                  <p className="text-sm text-muted-foreground">
                    Start the conversation by sending a message below
                  </p>
                </div>
              ) : (
                <>
                  {messages.map((message: any) => {
                    const isOwn = message.senderId === doctor?.id
                    return (
                      <div
                        key={message.id}
                        className={cn('flex', isOwn ? 'justify-end' : 'justify-start')}
                      >
                        <div
                          className={cn(
                            'max-w-[70%] rounded-lg p-3',
                            isOwn
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted'
                          )}
                        >
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                          <div className={cn(
                            'flex items-center gap-1 mt-1',
                            isOwn ? 'justify-end' : 'justify-start'
                          )}>
                            <span className={cn(
                              'text-xs',
                              isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
                            )}>
                              {getRelativeTime(message.createdAt)}
                            </span>
                            {isOwn && (
                              message.isRead ? (
                                <CheckCheck className="h-3 w-3 text-primary-foreground/70" />
                              ) : (
                                <Clock className="h-3 w-3 text-primary-foreground/70" />
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Textarea
                  placeholder="Type your message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  className="resize-none min-h-[44px] max-h-32"
                  rows={1}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!messageInput.trim() || sendMessageMutation.isPending}
                >
                  {sendMessageMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <MessageSquare className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Select a conversation</h2>
            <p className="text-muted-foreground max-w-sm">
              Choose a conversation from the list to view messages and communicate with patients
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
