import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Search,
  MessageSquare,
  Video,
  Phone,
  User,
  CheckCheck,
  Clock,
  Plus,
  Send,
} from 'lucide-react'

interface Conversation {
  id: string
  patientName: string
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
  isOnline: boolean
  caseStatus: 'active' | 'completed' | 'new'
}

const mockConversations: Conversation[] = [
  {
    id: '1',
    patientName: 'John Smith',
    lastMessage: 'Thank you for the detailed treatment plan, Dr. Patel.',
    lastMessageTime: '2024-01-16T14:30:00',
    unreadCount: 2,
    isOnline: true,
    caseStatus: 'active',
  },
  {
    id: '2',
    patientName: 'Emma Wilson',
    lastMessage: 'I have uploaded my latest test results as requested.',
    lastMessageTime: '2024-01-16T10:00:00',
    unreadCount: 1,
    isOnline: false,
    caseStatus: 'new',
  },
  {
    id: '3',
    patientName: 'David Brown',
    lastMessage: 'When will the treatment proposal be ready?',
    lastMessageTime: '2024-01-15T18:45:00',
    unreadCount: 0,
    isOnline: false,
    caseStatus: 'new',
  },
  {
    id: '4',
    patientName: 'Michael Chen',
    lastMessage: 'I have some questions about the medication schedule.',
    lastMessageTime: '2024-01-15T09:20:00',
    unreadCount: 0,
    isOnline: true,
    caseStatus: 'active',
  },
  {
    id: '5',
    patientName: 'Sarah Johnson',
    lastMessage: 'Thank you for everything. The surgery went well!',
    lastMessageTime: '2024-01-14T16:00:00',
    unreadCount: 0,
    isOnline: false,
    caseStatus: 'completed',
  },
]

export default function Messages() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all')

  const filteredConversations = mockConversations.filter((conv) =>
    conv.patientName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalUnread = mockConversations.reduce((sum, c) => sum + c.unreadCount, 0)
  const activeChats = filteredConversations.filter((c) => c.caseStatus === 'active')
  const newChats = filteredConversations.filter((c) => c.caseStatus === 'new')

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Messages</h1>
          <p className="text-muted-foreground">Communicate with your patients</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-destructive/10">
              <MessageSquare className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalUnread}</p>
              <p className="text-sm text-muted-foreground">Unread Messages</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              <User className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeChats.length}</p>
              <p className="text-sm text-muted-foreground">Active Patients</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <MessageSquare className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockConversations.length}</p>
              <p className="text-sm text-muted-foreground">Total Conversations</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search patients..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">
            All
            {totalUnread > 0 && (
              <Badge variant="destructive" className="ml-2 h-5 px-1.5">{totalUnread}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="active">Active Cases</TabsTrigger>
          <TabsTrigger value="new">New Patients</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          <div className="card-dashboard divide-y divide-border">
            {filteredConversations.length === 0 ? (
              <div className="p-12 text-center">
                <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No conversations found</h3>
              </div>
            ) : (
              (activeTab === 'all'
                ? filteredConversations
                : activeTab === 'active'
                  ? activeChats
                  : newChats
              ).map((conversation) => (
                <Link
                  key={conversation.id}
                  to={`/messages/${conversation.id}`}
                  className={cn(
                    'flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors',
                    conversation.unreadCount > 0 && 'bg-primary/5'
                  )}
                >
                  <div className="relative">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback>
                        {conversation.patientName.split(' ').map((n) => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    {conversation.isOnline && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-success border-2 border-background rounded-full" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <h3 className={cn(
                          'font-medium truncate',
                          conversation.unreadCount > 0 && 'font-semibold'
                        )}>
                          {conversation.patientName}
                        </h3>
                        <Badge
                          variant={
                            conversation.caseStatus === 'active'
                              ? 'success'
                              : conversation.caseStatus === 'new'
                                ? 'info'
                                : 'secondary'
                          }
                        >
                          {conversation.caseStatus}
                        </Badge>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {getRelativeTime(conversation.lastMessageTime)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className={cn(
                        'text-sm truncate pr-4',
                        conversation.unreadCount > 0
                          ? 'text-foreground font-medium'
                          : 'text-muted-foreground'
                      )}>
                        {conversation.lastMessage}
                      </p>
                      {conversation.unreadCount > 0 && (
                        <Badge variant="default" className="shrink-0">
                          {conversation.unreadCount}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.preventDefault()}>
                      <Video className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.preventDefault()}>
                      <Phone className="h-4 w-4" />
                    </Button>
                  </div>
                </Link>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
