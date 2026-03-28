import { useState, useEffect, useRef } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Search,
  MessageSquare,
  Video,
  Phone,
  User,
  CheckCheck,
  Clock,
  Send,
  FileText,
  Filter,
  MessageCircle,
  Users,
  Mail,
  Paperclip,
  MoreVertical,
  Star,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface Message {
  id: string
  senderId: string
  senderName: string
  content: string
  createdAt: string
  isRead: boolean
}

interface Conversation {
  id: string
  patientName: string
  patientId: string
  caseTitle: string
  lastMessage: string
  lastMessageAt: string
  unreadCount: number
  status: 'active' | 'archived'
  priority: 'normal' | 'high' | 'urgent'
  hasVideoConsult: boolean
}

// Mock data
const mockConversations: Conversation[] = [
  {
    id: '1',
    patientName: 'Sarah Johnson',
    patientId: 'PT-2024-001',
    caseTitle: 'Knee Replacement Inquiry',
    lastMessage: 'Thank you doctor. When can we schedule the consultation?',
    lastMessageAt: '2024-03-28T10:30:00',
    unreadCount: 2,
    status: 'active',
    priority: 'high',
    hasVideoConsult: true,
  },
  {
    id: '2',
    patientName: 'Michael Chen',
    patientId: 'PT-2024-002',
    caseTitle: 'Cardiac Surgery Follow-up',
    lastMessage: "I've sent the latest test results",
    lastMessageAt: '2024-03-27T15:45:00',
    unreadCount: 0,
    status: 'active',
    priority: 'urgent',
    hasVideoConsult: true,
  },
  {
    id: '3',
    patientName: 'Emma Davis',
    patientId: 'PT-2024-003',
    caseTitle: 'Spinal Surgery Questions',
    lastMessage: 'Could you clarify the recovery time?',
    lastMessageAt: '2024-03-26T12:20:00',
    unreadCount: 1,
    status: 'active',
    priority: 'normal',
    hasVideoConsult: false,
  },
  {
    id: '4',
    patientName: 'James Wilson',
    patientId: 'PT-2024-004',
    caseTitle: 'Hip Replacement Approved',
    lastMessage: 'Looking forward to the surgery date',
    lastMessageAt: '2024-03-25T09:15:00',
    unreadCount: 0,
    status: 'active',
    priority: 'normal',
    hasVideoConsult: true,
  },
]

const mockMessages: Record<string, Message[]> = {
  '1': [
    {
      id: 'm1',
      senderId: 'doctor-1',
      senderName: 'Dr. Smith',
      content: 'Hello Sarah, thank you for reaching out. I reviewed your medical history.',
      createdAt: '2024-03-28T09:00:00',
      isRead: true,
    },
    {
      id: 'm2',
      senderId: 'patient-1',
      senderName: 'Sarah Johnson',
      content: 'Thank you for reviewing my case. I have a few questions about the procedure.',
      createdAt: '2024-03-28T09:15:00',
      isRead: true,
    },
    {
      id: 'm3',
      senderId: 'doctor-1',
      senderName: 'Dr. Smith',
      content:
        'Of course! The knee replacement procedure typically takes 1-2 hours. Recovery usually takes 3-4 weeks with physical therapy.',
      createdAt: '2024-03-28T09:20:00',
      isRead: true,
    },
    {
      id: 'm4',
      senderId: 'patient-1',
      senderName: 'Sarah Johnson',
      content: 'Thank you doctor. When can we schedule the consultation?',
      createdAt: '2024-03-28T10:30:00',
      isRead: false,
    },
  ],
  '2': [
    {
      id: 'm5',
      senderId: 'patient-2',
      senderName: 'Michael Chen',
      content: "I've sent the latest test results",
      createdAt: '2024-03-27T15:45:00',
      isRead: true,
    },
  ],
}

const CURRENT_DOCTOR_ID = 'doctor-1'

export default function Messages() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [messageInput, setMessageInput] = useState('')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [activeTab, setActiveTab] = useState('active')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Calculate stats
  const stats = {
    total: mockConversations.length,
    unread: mockConversations.filter((c) => c.unreadCount > 0).length,
    videoConsults: mockConversations.filter((c) => c.hasVideoConsult).length,
  }

  // Filter conversations
  const filteredConversations = mockConversations.filter((conv) => {
    const matchesSearch =
      conv.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.caseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.patientId.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesPriority = filterPriority === 'all' || conv.priority === filterPriority
    const matchesTab = activeTab === 'all' || conv.status === activeTab
    return matchesSearch && matchesPriority && matchesTab
  })

  // Get messages for selected conversation
  const messages = selectedConversation ? mockMessages[selectedConversation] || [] : []
  const selectedConv = mockConversations.find((c) => c.id === selectedConversation)

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversation) return
    // Mock sending message
    setMessageInput('')
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const priorityConfig = {
    normal: { label: 'Normal', color: 'border-secondary bg-secondary/10 text-secondary-foreground' },
    high: { label: 'High', color: 'border-warning bg-warning/10 text-warning' },
    urgent: { label: 'Urgent', color: 'border-destructive bg-destructive/10 text-destructive' },
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Communication</h1>
          <p className="text-muted-foreground mt-1">Patient messages, video consults, and message templates</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <FileText className="h-4 w-4" />
            Templates
          </Button>
          <Button className="gap-2">
            <MessageCircle className="h-4 w-4" />
            New Message
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Active Chats</p>
                <p className="text-3xl font-bold mt-2">{stats.total}</p>
                <p className="text-xs text-muted-foreground mt-1">Patient conversations</p>
              </div>
              <div className="p-4 rounded-2xl bg-primary/10">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Unread Messages</p>
                <p className="text-3xl font-bold mt-2">{stats.unread}</p>
                <p className="text-xs text-warning mt-1">Need your attention</p>
              </div>
              <div className="p-4 rounded-2xl bg-warning/10">
                <Mail className="h-6 w-6 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">Video Consults</p>
                <p className="text-3xl font-bold mt-2">{stats.videoConsults}</p>
                <p className="text-xs text-success mt-1">Scheduled sessions</p>
              </div>
              <div className="p-4 rounded-2xl bg-success/10">
                <Video className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search conversations, patients, or cases..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={filterPriority} onValueChange={setFilterPriority}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs and Conversations */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="active" className="gap-2">
            Active
            <Badge variant="secondary" className="ml-1">
              {stats.total}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="archived" className="gap-2">
            Archived
            <Badge variant="secondary" className="ml-1">
              0
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="all" className="gap-2">
            All
            <Badge variant="secondary" className="ml-1">
              {stats.total}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Conversations List */}
            <Card className="lg:col-span-1">
              <CardContent className="p-0">
                <div className="max-h-[600px] overflow-y-auto">
                  {filteredConversations.length === 0 ? (
                    <div className="p-8 text-center">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="font-semibold mb-2">No conversations</h3>
                      <p className="text-sm text-muted-foreground">
                        {searchQuery ? 'No matches found' : 'Start a conversation with a patient'}
                      </p>
                    </div>
                  ) : (
                    filteredConversations.map((conversation) => {
                      const priorityInfo = priorityConfig[conversation.priority]
                      return (
                        <button
                          key={conversation.id}
                          onClick={() => setSelectedConversation(conversation.id)}
                          className={cn(
                            'w-full flex items-start gap-3 p-4 text-left hover:bg-muted/50 transition-colors border-b',
                            selectedConversation === conversation.id && 'bg-muted'
                          )}
                        >
                          <Avatar className="h-12 w-12 ring-2 ring-primary/10">
                            <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-primary/20 to-primary/10">
                              {conversation.patientName
                                .split(' ')
                                .map((n) => n[0])
                                .join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h3 className="font-semibold truncate">{conversation.patientName}</h3>
                              {conversation.unreadCount > 0 && (
                                <Badge variant="destructive" className="ml-2 h-5 px-1.5">
                                  {conversation.unreadCount}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground truncate mb-1">
                              {conversation.caseTitle}
                            </p>
                            <p className="text-sm text-muted-foreground truncate mb-2">
                              {conversation.lastMessage}
                            </p>
                            <div className="flex items-center gap-2">
                              <Badge className={cn('text-xs border', priorityInfo.color)}>
                                {priorityInfo.label}
                              </Badge>
                              {conversation.hasVideoConsult && (
                                <Badge variant="outline" className="text-xs gap-1 border-success text-success">
                                  <Video className="h-3 w-3" />
                                  Video
                                </Badge>
                              )}
                              <span className="text-xs text-muted-foreground">
                                {new Date(conversation.lastMessageAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </span>
                            </div>
                          </div>
                        </button>
                      )
                    })
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Message Thread */}
            <Card className="lg:col-span-2">
              <CardContent className="p-0">
                {selectedConversation && selectedConv ? (
                  <div className="flex flex-col h-[600px]">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12 ring-2 ring-primary/10">
                          <AvatarFallback className="text-sm font-semibold bg-gradient-to-br from-primary/20 to-primary/10">
                            {selectedConv.patientName
                              .split(' ')
                              .map((n) => n[0])
                              .join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h2 className="font-semibold text-lg">{selectedConv.patientName}</h2>
                          <p className="text-sm text-muted-foreground">{selectedConv.caseTitle}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="gap-2">
                          <Phone className="h-4 w-4" />
                          Call
                        </Button>
                        <Button size="sm" className="gap-2">
                          <Video className="h-4 w-4" />
                          Video Consult
                        </Button>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                          <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
                          <h3 className="font-semibold mb-2">No messages yet</h3>
                          <p className="text-sm text-muted-foreground">
                            Start the conversation by sending a message below
                          </p>
                        </div>
                      ) : (
                        <>
                          {messages.map((message) => {
                            const isOwn = message.senderId === CURRENT_DOCTOR_ID
                            return (
                              <div key={message.id} className={cn('flex', isOwn ? 'justify-end' : 'justify-start')}>
                                <div className={cn('flex gap-2 max-w-[75%]', isOwn && 'flex-row-reverse')}>
                                  <Avatar className="h-8 w-8 shrink-0">
                                    <AvatarFallback className="text-xs bg-gradient-to-br from-primary/20 to-primary/10">
                                      {message.senderName
                                        .split(' ')
                                        .map((n) => n[0])
                                        .join('')}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div className="flex flex-col">
                                    <div
                                      className={cn(
                                        'rounded-lg p-3',
                                        isOwn ? 'bg-primary text-primary-foreground' : 'bg-muted'
                                      )}
                                    >
                                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                    </div>
                                    <div
                                      className={cn(
                                        'flex items-center gap-1 mt-1 px-1',
                                        isOwn ? 'justify-end' : 'justify-start'
                                      )}
                                    >
                                      <span className="text-xs text-muted-foreground">
                                        {new Date(message.createdAt).toLocaleTimeString('en-US', {
                                          hour: 'numeric',
                                          minute: '2-digit',
                                          hour12: true,
                                        })}
                                      </span>
                                      {isOwn &&
                                        (message.isRead ? (
                                          <CheckCheck className="h-3 w-3 text-success" />
                                        ) : (
                                          <Clock className="h-3 w-3 text-muted-foreground" />
                                        ))}
                                    </div>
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
                        <Button variant="ghost" size="icon" className="shrink-0">
                          <Paperclip className="h-4 w-4" />
                        </Button>
                        <Textarea
                          placeholder="Type your message..."
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                          onKeyDown={handleKeyPress}
                          className="resize-none min-h-[44px] max-h-32"
                          rows={1}
                        />
                        <Button onClick={handleSendMessage} disabled={!messageInput.trim()} className="shrink-0">
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <Button variant="ghost" size="sm" className="text-xs gap-1">
                          <FileText className="h-3 w-3" />
                          Use Template
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-[600px] text-center p-8">
                    <MessageSquare className="h-16 w-16 text-muted-foreground mb-4" />
                    <h2 className="text-xl font-semibold mb-2">Select a conversation</h2>
                    <p className="text-muted-foreground max-w-sm">
                      Choose a conversation from the list to view messages and communicate with patients
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
