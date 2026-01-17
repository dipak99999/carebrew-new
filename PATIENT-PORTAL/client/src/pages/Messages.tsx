import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Search,
  MessageSquare,
  Video,
  Phone,
  User,
  Building2,
  Users,
  CheckCheck,
  Clock,
  Plus,
} from 'lucide-react'

type ConversationType = 'doctor' | 'hospital' | 'agency'

interface Conversation {
  id: string
  name: string
  type: ConversationType
  avatar?: string
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
  isOnline: boolean
  specialty?: string
}

const mockConversations: Conversation[] = [
  {
    id: '1',
    name: 'Dr. Rajesh Patel',
    type: 'doctor',
    lastMessage: 'Your test results look good. Let me know if you have any questions.',
    lastMessageTime: '2024-01-16T14:30:00',
    unreadCount: 2,
    isOnline: true,
    specialty: 'Cardiologist',
  },
  {
    id: '2',
    name: 'Apollo Hospital Support',
    type: 'hospital',
    lastMessage: 'Your appointment has been confirmed for Feb 15th at 10:00 AM.',
    lastMessageTime: '2024-01-16T12:00:00',
    unreadCount: 0,
    isOnline: true,
  },
  {
    id: '3',
    name: 'MedTravel Agency',
    type: 'agency',
    lastMessage: 'We have arranged your airport pickup. The driver will contact you.',
    lastMessageTime: '2024-01-15T18:45:00',
    unreadCount: 1,
    isOnline: false,
  },
  {
    id: '4',
    name: 'Dr. Somchai Kumar',
    type: 'doctor',
    lastMessage: 'Please upload your latest blood reports before the consultation.',
    lastMessageTime: '2024-01-14T09:20:00',
    unreadCount: 0,
    isOnline: false,
    specialty: 'Dental Surgeon',
  },
  {
    id: '5',
    name: 'Fortis Hospital',
    type: 'hospital',
    lastMessage: 'Your treatment package details have been updated.',
    lastMessageTime: '2024-01-13T16:00:00',
    unreadCount: 0,
    isOnline: true,
  },
]

const typeConfig = {
  doctor: { label: 'Doctors', icon: User, color: 'primary' },
  hospital: { label: 'Hospitals', icon: Building2, color: 'info' },
  agency: { label: 'Agencies', icon: Users, color: 'warning' },
}

export default function Messages() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all')

  const filteredConversations = mockConversations.filter((conv) => {
    const matchesSearch = conv.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTab = activeTab === 'all' || conv.type === activeTab
    return matchesSearch && matchesTab
  })

  const totalUnread = mockConversations.reduce((sum, c) => sum + c.unreadCount, 0)
  const doctorUnread = mockConversations.filter(c => c.type === 'doctor').reduce((sum, c) => sum + c.unreadCount, 0)
  const hospitalUnread = mockConversations.filter(c => c.type === 'hospital').reduce((sum, c) => sum + c.unreadCount, 0)
  const agencyUnread = mockConversations.filter(c => c.type === 'agency').reduce((sum, c) => sum + c.unreadCount, 0)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Messages</h1>
          <p className="text-muted-foreground">
            Communicate with your healthcare providers
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          New Message
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="card-stats p-4 cursor-pointer hover:border-primary/50 transition-colors" onClick={() => setActiveTab('all')}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <MessageSquare className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockConversations.length}</p>
              <p className="text-sm text-muted-foreground">All Chats</p>
            </div>
            {totalUnread > 0 && (
              <Badge variant="destructive" className="ml-auto">{totalUnread}</Badge>
            )}
          </div>
        </div>
        {Object.entries(typeConfig).map(([type, config]) => {
          const Icon = config.icon
          const count = mockConversations.filter(c => c.type === type).length
          const unread = type === 'doctor' ? doctorUnread : type === 'hospital' ? hospitalUnread : agencyUnread
          return (
            <div
              key={type}
              className="card-stats p-4 cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => setActiveTab(type)}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-${config.color}/10`}>
                  <Icon className={`h-5 w-5 text-${config.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{count}</p>
                  <p className="text-sm text-muted-foreground">{config.label}</p>
                </div>
                {unread > 0 && (
                  <Badge variant="destructive" className="ml-auto">{unread}</Badge>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Search */}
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

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">
            All
            {totalUnread > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 px-1.5">{totalUnread}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="doctor">
            Doctors
            {doctorUnread > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 px-1.5">{doctorUnread}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="hospital">
            Hospitals
            {hospitalUnread > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 px-1.5">{hospitalUnread}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="agency">
            Agencies
            {agencyUnread > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 px-1.5">{agencyUnread}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <div className="card-dashboard divide-y divide-border">
            {filteredConversations.length === 0 ? (
              <div className="p-12 text-center">
                <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No conversations found</h3>
                <p className="text-muted-foreground">
                  {searchQuery ? 'Try adjusting your search' : 'Start a new conversation'}
                </p>
              </div>
            ) : (
              filteredConversations.map((conversation) => {
                const TypeIcon = typeConfig[conversation.type].icon
                return (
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
                        {conversation.avatar ? (
                          <AvatarImage src={conversation.avatar} />
                        ) : null}
                        <AvatarFallback>
                          <TypeIcon className="h-5 w-5" />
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
                            {conversation.name}
                          </h3>
                          {conversation.specialty && (
                            <span className="text-xs text-muted-foreground hidden sm:inline">
                              {conversation.specialty}
                            </span>
                          )}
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
                )
              })
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
