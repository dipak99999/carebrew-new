import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMessages, useUnreadCount } from "@/hooks/useMessages";
import { toast } from "sonner";
import {
  Search,
  MessageSquare,
  Users,
  Building2,
  Filter,
  Star,
  Archive,
  Clock,
  ChevronRight,
  Send,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

// Types
interface Conversation {
  id: string
  type: 'patient' | 'hospital'
  name: string
  avatar?: string
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
  isStarred: boolean
  isArchived: boolean
  status?: 'online' | 'offline' | 'away'
  metadata?: {
    treatment?: string
    hospital?: string
    role?: string
  }
}

// Mock data
const mockConversations: Conversation[] = [
  {
    id: '1',
    type: 'patient',
    name: 'Ahmed Al-Rashid',
    lastMessage: 'Thank you for the travel arrangements. When will I receive the visa confirmation?',
    lastMessageTime: '5 min ago',
    unreadCount: 3,
    isStarred: true,
    isArchived: false,
    status: 'online',
    metadata: {
      treatment: 'Cardiac Surgery',
      hospital: 'Apollo Hospitals',
    },
  },
  {
    id: '2',
    type: 'hospital',
    name: 'Dr. Priya Sharma',
    avatar: '/avatars/hospital-1.jpg',
    lastMessage: 'The patient\'s reports have been reviewed. Please schedule a consultation.',
    lastMessageTime: '15 min ago',
    unreadCount: 1,
    isStarred: false,
    isArchived: false,
    status: 'online',
    metadata: {
      hospital: 'Fortis Healthcare',
      role: 'International Patient Coordinator',
    },
  },
  {
    id: '3',
    type: 'patient',
    name: 'Sarah Johnson',
    lastMessage: 'I have uploaded all the required documents. Please check and confirm.',
    lastMessageTime: '1 hour ago',
    unreadCount: 0,
    isStarred: false,
    isArchived: false,
    status: 'offline',
    metadata: {
      treatment: 'Knee Replacement',
      hospital: 'Max Healthcare',
    },
  },
  {
    id: '4',
    type: 'hospital',
    name: 'Dr. Rajesh Kumar',
    lastMessage: 'We have availability for the surgery next week. Please confirm the dates.',
    lastMessageTime: '2 hours ago',
    unreadCount: 2,
    isStarred: true,
    isArchived: false,
    status: 'away',
    metadata: {
      hospital: 'Apollo Hospitals',
      role: 'Chief Surgeon',
    },
  },
  {
    id: '5',
    type: 'patient',
    name: 'Mohammed Ali',
    lastMessage: 'Can you provide an update on the hospital response?',
    lastMessageTime: '3 hours ago',
    unreadCount: 0,
    isStarred: false,
    isArchived: false,
    status: 'offline',
    metadata: {
      treatment: 'Spine Surgery',
      hospital: 'Medanta',
    },
  },
  {
    id: '6',
    type: 'hospital',
    name: 'Coordinator Team - Max',
    lastMessage: 'Patient accommodation is confirmed. Sending details shortly.',
    lastMessageTime: '4 hours ago',
    unreadCount: 0,
    isStarred: false,
    isArchived: false,
    status: 'online',
    metadata: {
      hospital: 'Max Healthcare',
      role: 'Coordination Team',
    },
  },
  {
    id: '7',
    type: 'patient',
    name: 'Elena Petrova',
    lastMessage: 'Thank you for your support during this process.',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    isStarred: true,
    isArchived: false,
    status: 'offline',
    metadata: {
      treatment: 'IVF Treatment',
      hospital: 'Fortis Healthcare',
    },
  },
  {
    id: '8',
    type: 'hospital',
    name: 'Dr. Anita Desai',
    lastMessage: 'The cost estimate has been updated. Please review.',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    isStarred: false,
    isArchived: true,
    status: 'offline',
    metadata: {
      hospital: 'Artemis Hospital',
      role: 'Medical Director',
    },
  },
]

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function getStatusColor(status?: string): string {
  switch (status) {
    case 'online':
      return 'bg-green-500'
    case 'away':
      return 'bg-yellow-500'
    default:
      return 'bg-gray-400'
  }
}

export default function MessagesOverview() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')

  // API Integration
  const { data, isLoading } = useMessages({ search: searchQuery });
  const { data: unreadData } = useUnreadCount();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const mockConversations = (data?.data || []) as unknown as Conversation[];

  // Filter conversations
  const filteredConversations = mockConversations.filter((conv) => {
    // Filter by search
    if (searchQuery && !conv.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false
    }

    // Filter by tab
    if (activeTab === 'patients' && conv.type !== 'patient') return false
    if (activeTab === 'hospitals' && conv.type !== 'hospital') return false

    // Filter by status
    if (filterStatus === 'unread' && conv.unreadCount === 0) return false
    if (filterStatus === 'starred' && !conv.isStarred) return false
    if (filterStatus === 'archived' && !conv.isArchived) return false
    if (filterStatus !== 'archived' && conv.isArchived) return false

    return true
  })

  // Count unread messages
  const patientUnreadCount = mockConversations
    .filter((c) => c.type === 'patient')
    .reduce((sum, c) => sum + c.unreadCount, 0)
  const hospitalUnreadCount = mockConversations
    .filter((c) => c.type === 'hospital')
    .reduce((sum, c) => sum + c.unreadCount, 0)
  const totalUnreadCount = patientUnreadCount + hospitalUnreadCount

  const ConversationItem = ({ conversation }: { conversation: Conversation }) => (
    <Link
      to={conversation.type === 'patient' ? '/messages/patients' : '/messages/hospitals'}
      className="block"
    >
      <div
        className={`flex items-start gap-3 p-4 hover:bg-muted/50 transition-colors cursor-pointer border-b last:border-b-0 ${
          conversation.unreadCount > 0 ? 'bg-primary/5' : ''
        }`}
      >
        <div className="relative">
          <Avatar className="h-12 w-12">
            <AvatarImage src={conversation.avatar} alt={conversation.name} />
            <AvatarFallback
              className={
                conversation.type === 'patient'
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-purple-100 text-purple-700'
              }
            >
              {getInitials(conversation.name)}
            </AvatarFallback>
          </Avatar>
          <span
            className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${getStatusColor(
              conversation.status
            )}`}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`font-medium truncate ${
                  conversation.unreadCount > 0 ? 'text-foreground' : 'text-foreground/80'
                }`}
              >
                {conversation.name}
              </span>
              {conversation.isStarred && (
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
              )}
            </div>
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {conversation.lastMessageTime}
            </span>
          </div>

          <div className="flex items-center gap-2 mt-0.5">
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {conversation.type === 'patient' ? (
                <Users className="h-2.5 w-2.5 mr-1" />
              ) : (
                <Building2 className="h-2.5 w-2.5 mr-1" />
              )}
              {conversation.type === 'patient' ? 'Patient' : 'Hospital'}
            </Badge>
            {conversation.metadata?.treatment && (
              <span className="text-xs text-muted-foreground truncate">
                {conversation.metadata.treatment}
              </span>
            )}
            {conversation.metadata?.hospital && conversation.type === 'patient' && (
              <span className="text-xs text-muted-foreground truncate">
                @ {conversation.metadata.hospital}
              </span>
            )}
          </div>

          <p
            className={`text-sm mt-1 truncate ${
              conversation.unreadCount > 0
                ? 'text-foreground font-medium'
                : 'text-muted-foreground'
            }`}
          >
            {conversation.lastMessage}
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          {conversation.unreadCount > 0 && (
            <Badge className="h-5 min-w-[20px] flex items-center justify-center">
              {conversation.unreadCount}
            </Badge>
          )}
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </div>
      </div>
    </Link>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
          <p className="text-muted-foreground mt-1">
            Communicate with patients and hospital coordinators
          </p>
        </div>
        <Button asChild>
          <Link to="/messages/broadcast">
            <Send className="mr-2 h-4 w-4" />
            Broadcast Message
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-100 text-blue-700">
                <MessageSquare className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalUnreadCount}</p>
                <p className="text-sm text-muted-foreground">Unread Messages</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-green-100 text-green-700">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{patientUnreadCount}</p>
                <p className="text-sm text-muted-foreground">Patient Messages</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-purple-100 text-purple-700">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">{hospitalUnreadCount}</p>
                <p className="text-sm text-muted-foreground">Hospital Messages</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Conversations</CardTitle>
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setFilterStatus('all')}>
                    <MessageSquare className="h-4 w-4 mr-2" />
                    All Messages
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus('unread')}>
                    <Clock className="h-4 w-4 mr-2" />
                    Unread Only
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus('starred')}>
                    <Star className="h-4 w-4 mr-2" />
                    Starred
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setFilterStatus('archived')}>
                    <Archive className="h-4 w-4 mr-2" />
                    Archived
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {/* Search and Tabs */}
          <div className="p-4 border-b space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full">
                <TabsTrigger value="all" className="flex-1">
                  All
                  {totalUnreadCount > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {totalUnreadCount}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="patients" className="flex-1">
                  <Users className="h-4 w-4 mr-2" />
                  Patients
                  {patientUnreadCount > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {patientUnreadCount}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="hospitals" className="flex-1">
                  <Building2 className="h-4 w-4 mr-2" />
                  Hospitals
                  {hospitalUnreadCount > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {hospitalUnreadCount}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Conversation List */}
          <ScrollArea className="h-[500px]">
            {filteredConversations.length > 0 ? (
              filteredConversations.map((conversation) => (
                <ConversationItem key={conversation.id} conversation={conversation} />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <MessageSquare className="h-12 w-12 text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium">No conversations found</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {searchQuery
                    ? 'Try adjusting your search terms'
                    : 'Start a conversation with a patient or hospital'}
                </p>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link to="/messages/patients">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-blue-100 text-blue-700">
                  <Users className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">Patient Messages</h3>
                  <p className="text-sm text-muted-foreground">
                    View and respond to patient inquiries
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Link>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <Link to="/messages/hospitals">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-purple-100 text-purple-700">
                  <Building2 className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">Hospital Messages</h3>
                  <p className="text-sm text-muted-foreground">
                    Coordinate with hospital teams
                  </p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Link>
        </Card>
      </div>
    </div>
  )
}
