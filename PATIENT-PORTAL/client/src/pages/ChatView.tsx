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

const mockContact = {
  id: '1',
  name: 'Dr. Rajesh Patel',
  type: 'doctor' as const,
  specialty: 'Interventional Cardiologist',
  hospital: 'Apollo Hospital, Chennai',
  isOnline: true,
  lastSeen: '2024-01-16T14:30:00',
  isVerified: true,
}

const mockMessages: Message[] = [
  {
    id: '1',
    content: 'Good morning Dr. Patel. I wanted to discuss my upcoming surgery.',
    timestamp: '2024-01-16T09:00:00',
    sender: 'user',
    status: 'read',
    type: 'text',
  },
  {
    id: '2',
    content: 'Good morning! Of course, I\'m happy to help. What questions do you have?',
    timestamp: '2024-01-16T09:05:00',
    sender: 'other',
    status: 'read',
    type: 'text',
  },
  {
    id: '3',
    content: 'I\'ve uploaded my latest blood test results. Could you please review them?',
    timestamp: '2024-01-16T09:10:00',
    sender: 'user',
    status: 'read',
    type: 'text',
  },
  {
    id: '4',
    content: 'Blood Test Results - January 2024',
    timestamp: '2024-01-16T09:11:00',
    sender: 'user',
    status: 'read',
    type: 'record',
    attachment: {
      name: 'blood_test_jan_2024.pdf',
      size: '245 KB',
    },
  },
  {
    id: '5',
    content: 'Thank you for sharing. I\'ve reviewed your results and everything looks good. Your hemoglobin levels are within the normal range, and your lipid profile has improved since last time.',
    timestamp: '2024-01-16T10:30:00',
    sender: 'other',
    status: 'read',
    type: 'text',
  },
  {
    id: '6',
    content: 'That\'s great to hear! Should I make any changes to my diet before the surgery?',
    timestamp: '2024-01-16T11:00:00',
    sender: 'user',
    status: 'read',
    type: 'text',
  },
  {
    id: '7',
    content: 'Yes, please follow these guidelines:\n\n1. No solid food 8 hours before surgery\n2. Clear liquids only up to 2 hours before\n3. Continue your regular medications unless instructed otherwise\n4. Avoid alcohol for at least 48 hours before',
    timestamp: '2024-01-16T11:15:00',
    sender: 'other',
    status: 'read',
    type: 'text',
  },
  {
    id: '8',
    content: 'Your test results look good. Let me know if you have any questions.',
    timestamp: '2024-01-16T14:30:00',
    sender: 'other',
    status: 'read',
    type: 'text',
  },
]

export default function ChatView() {
  const { id } = useParams()
  const [newMessage, setNewMessage] = useState('')
  const [messages, setMessages] = useState(mockMessages)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = () => {
    if (!newMessage.trim()) return

    const message: Message = {
      id: Date.now().toString(),
      content: newMessage,
      timestamp: new Date().toISOString(),
      sender: 'user',
      status: 'sent',
      type: 'text',
    }

    setMessages([...messages, message])
    setNewMessage('')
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
              {mockContact.isOnline && (
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-success border-2 border-background rounded-full" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-semibold">{mockContact.name}</h2>
                {mockContact.isVerified && (
                  <Badge variant="verified" className="gap-1">
                    <Shield className="h-3 w-3" />
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {mockContact.isOnline ? (
                  <span className="text-success">Online</span>
                ) : (
                  `Last seen ${getRelativeTime(mockContact.lastSeen)}`
                )}
                {' '}&bull; {mockContact.specialty}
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
