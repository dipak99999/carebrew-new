import { useState, useRef, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { cn, formatDateTime, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  ArrowLeft,
  Video,
  Phone,
  MoreVertical,
  Send,
  Paperclip,
  Image,
  FileText,
  Mic,
  CheckCheck,
  Check,
  Clock,
  User,
  Shield,
  AlertCircle,
} from 'lucide-react'
import { messagesService } from '@/services/messages.service'
import { toast } from 'sonner'

interface Message {
  id: string
  content: string
  timestamp: string
  sender: 'user' | 'other'
  status: 'sent' | 'delivered' | 'read'
  type: 'text' | 'file' | 'image' | 'record'
  attachment?: {
    name: string
    size: string
    url?: string
  }
}

export default function ChatView() {
  const { id } = useParams()
  const [newMessage, setNewMessage] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [contact, setContact] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadMessages()
  }, [id])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const loadMessages = async () => {
    try {
      setLoading(true)
      const [conversationData, messagesData] = await Promise.all([
        messagesService.getConversation(id!),
        messagesService.getMessages(id!),
      ])
      setContact(conversationData)
      setMessages(messagesData)
      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load messages:', error)
      toast.error('Failed to load conversation')
      setLoading(false)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSend = async () => {
    if (!newMessage.trim()) return

    const tempMessage: Message = {
      id: Date.now().toString(),
      content: newMessage,
      timestamp: new Date().toISOString(),
      sender: 'user',
      status: 'sent',
      type: 'text',
    }

    setMessages([...messages, tempMessage])
    setNewMessage('')

    try {
      await messagesService.sendMessage({
        conversationId: id!,
        content: newMessage,
        type: 'text',
      })
    } catch (error: any) {
      console.error('Failed to send message:', error)
      toast.error('Failed to send message')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const getStatusIcon = (status: Message['status']) => {
    switch (status) {
      case 'sent':
        return <Check className="h-3 w-3 text-muted-foreground" />
      case 'delivered':
        return <CheckCheck className="h-3 w-3 text-muted-foreground" />
      case 'read':
        return <CheckCheck className="h-3 w-3 text-primary" />
    }
  }

  const groupMessagesByDate = (messages: Message[]) => {
    const groups: { [key: string]: Message[] } = {}
    messages.forEach((message) => {
      const date = new Date(message.timestamp).toDateString()
      if (!groups[date]) groups[date] = []
      groups[date].push(message)
    })
    return groups
  }

  const messageGroups = groupMessagesByDate(messages)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!contact) {
    return (
      <div className="flex items-center justify-center h-96">
        <p>Conversation not found</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] animate-fade-in">
      {/* Header */}
      <div className="card-dashboard p-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link to="/messages">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
            <div className="relative">
              <Avatar className="h-10 w-10">
                <AvatarFallback>
                  <User className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
              {contact.isOnline && (
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-success border-2 border-background rounded-full" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-semibold">{contact.name}</h2>
                {contact.isVerified && (
                  <Badge variant="verified" className="gap-1">
                    <Shield className="h-3 w-3" />
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {contact.isOnline ? (
                  <span className="text-success">Online</span>
                ) : (
                  `Last seen ${getRelativeTime(contact.lastSeen)}`
                )}
                {' '}&bull; {contact.specialty}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" asChild>
              <Link to={`/messages/${id}/video`}>
                <Video className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="icon">
              <Phone className="h-4 w-4" />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>View Profile</DropdownMenuItem>
                <DropdownMenuItem>Search in Conversation</DropdownMenuItem>
                <DropdownMenuItem>Shared Files</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Mute Notifications</DropdownMenuItem>
                <DropdownMenuItem className="text-destructive">Block Contact</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 card-dashboard p-4 mb-4">
        <div className="space-y-6">
          {Object.entries(messageGroups).map(([date, msgs]) => (
            <div key={date}>
              {/* Date Divider */}
              <div className="flex items-center justify-center mb-4">
                <span className="px-3 py-1 text-xs text-muted-foreground bg-muted rounded-full">
                  {new Date(date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>

              {/* Messages */}
              <div className="space-y-3">
                {msgs.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      'flex',
                      message.sender === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    <div
                      className={cn(
                        'max-w-[70%] rounded-2xl px-4 py-2',
                        message.sender === 'user'
                          ? 'bg-primary text-primary-foreground rounded-br-md'
                          : 'bg-muted rounded-bl-md'
                      )}
                    >
                      {message.type === 'record' && message.attachment && (
                        <div
                          className={cn(
                            'flex items-center gap-3 p-3 rounded-lg mb-2',
                            message.sender === 'user'
                              ? 'bg-primary-foreground/10'
                              : 'bg-background'
                          )}
                        >
                          <div className="p-2 rounded-lg bg-primary/10">
                            <FileText className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={cn(
                              'text-sm font-medium truncate',
                              message.sender === 'user' ? 'text-primary-foreground' : 'text-foreground'
                            )}>
                              {message.attachment.name}
                            </p>
                            <p className={cn(
                              'text-xs',
                              message.sender === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                            )}>
                              {message.attachment.size}
                            </p>
                          </div>
                          <Badge variant="verified" className="gap-1 shrink-0">
                            <Shield className="h-3 w-3" />
                            Verified
                          </Badge>
                        </div>
                      )}
                      <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                      <div
                        className={cn(
                          'flex items-center gap-1 mt-1',
                          message.sender === 'user' ? 'justify-end' : 'justify-start'
                        )}
                      >
                        <span
                          className={cn(
                            'text-[10px]',
                            message.sender === 'user'
                              ? 'text-primary-foreground/70'
                              : 'text-muted-foreground'
                          )}
                        >
                          {new Date(message.timestamp).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </span>
                        {message.sender === 'user' && getStatusIcon(message.status)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="card-dashboard p-4">
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Paperclip className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>
                <Image className="h-4 w-4 mr-2" />
                Photo
              </DropdownMenuItem>
              <DropdownMenuItem>
                <FileText className="h-4 w-4 mr-2" />
                Document
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Shield className="h-4 w-4 mr-2" />
                Medical Record
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Input
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1"
          />
          <Button variant="ghost" size="icon">
            <Mic className="h-5 w-5" />
          </Button>
          <Button size="icon" onClick={handleSend} disabled={!newMessage.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
          <Shield className="h-3 w-3" />
          <span>End-to-end encrypted. Your messages are secure.</span>
        </div>
      </div>
    </div>
  )
}
