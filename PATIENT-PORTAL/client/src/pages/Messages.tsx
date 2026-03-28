import { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { cn, getRelativeTime, formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import {
  Search,
  MessageSquare,
  Video,
  Phone,
  User,
  Building2,
  Users,
  Clock,
  Plus,
  Paperclip,
  FileText,
  Image,
  Calendar,
  Star,
  Shield,
  History,
  ArrowRight,
  Filter,
  Play,
  Download,
  Eye,
  Mic,
  Send,
  MoreVertical,
  Pin,
  Archive,
  Trash2,
  Bell,
  BellOff,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sparkles,
} from 'lucide-react'
import { messagesService } from '@/services/messages.service'
import { toast } from 'sonner'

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
  isPinned?: boolean
  isMuted?: boolean
  hasAttachment?: boolean
  attachmentType?: 'file' | 'image' | 'video'
  rating?: number
  lastConsultation?: string
}

interface ConsultationHistory {
  id: string
  providerName: string
  providerType: ConversationType
  date: string
  duration: string
  type: 'video' | 'voice' | 'chat'
  status: 'completed' | 'missed' | 'cancelled'
  notes?: string
  recording?: string
  transcript?: string
}

interface SharedFile {
  id: string
  name: string
  type: 'document' | 'image' | 'video' | 'audio'
  size: string
  sharedBy: string
  sharedAt: string
  conversationId: string
  consentLogged: boolean
}

// Mock data for consultation history
const mockConsultations: ConsultationHistory[] = [
  {
    id: '1',
    providerName: 'Dr. Sarah Johnson',
    providerType: 'doctor',
    date: '2024-01-15T10:00:00Z',
    duration: '45 min',
    type: 'video',
    status: 'completed',
    notes: 'Discussed treatment options for knee pain. Recommended physical therapy.',
    recording: 'recording-url',
    transcript: 'transcript-url',
  },
  {
    id: '2',
    providerName: 'Apollo Hospital',
    providerType: 'hospital',
    date: '2024-01-10T14:30:00Z',
    duration: '30 min',
    type: 'video',
    status: 'completed',
    notes: 'Pre-surgery consultation. All tests reviewed.',
  },
  {
    id: '3',
    providerName: 'Dr. Michael Chen',
    providerType: 'doctor',
    date: '2024-01-08T09:00:00Z',
    duration: '20 min',
    type: 'voice',
    status: 'completed',
    notes: 'Follow-up on medication adjustment.',
  },
  {
    id: '4',
    providerName: 'HealthBridge Agency',
    providerType: 'agency',
    date: '2024-01-05T11:00:00Z',
    duration: '25 min',
    type: 'chat',
    status: 'completed',
    notes: 'Treatment coordination discussion.',
  },
]

// Mock data for shared files
const mockSharedFiles: SharedFile[] = [
  {
    id: '1',
    name: 'Blood Test Results.pdf',
    type: 'document',
    size: '2.4 MB',
    sharedBy: 'Dr. Sarah Johnson',
    sharedAt: '2024-01-15T10:30:00Z',
    conversationId: '1',
    consentLogged: true,
  },
  {
    id: '2',
    name: 'X-Ray Scan.jpg',
    type: 'image',
    size: '5.1 MB',
    sharedBy: 'Apollo Hospital',
    sharedAt: '2024-01-12T14:00:00Z',
    conversationId: '2',
    consentLogged: true,
  },
  {
    id: '3',
    name: 'Treatment Plan.pdf',
    type: 'document',
    size: '1.8 MB',
    sharedBy: 'HealthBridge Agency',
    sharedAt: '2024-01-08T09:15:00Z',
    conversationId: '3',
    consentLogged: true,
  },
]

const typeConfig = {
  doctor: { label: 'Doctors', icon: User, color: 'primary', bgColor: 'bg-primary/10', textColor: 'text-primary' },
  hospital: { label: 'Hospitals', icon: Building2, color: 'info', bgColor: 'bg-blue-500/10', textColor: 'text-blue-500' },
  agency: { label: 'Agencies', icon: Users, color: 'warning', bgColor: 'bg-amber-500/10', textColor: 'text-amber-500' },
}

const consultationStatusConfig = {
  completed: { label: 'Completed', icon: CheckCircle2, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  missed: { label: 'Missed', icon: XCircle, color: 'text-red-500', bgColor: 'bg-red-500/10' },
  cancelled: { label: 'Cancelled', icon: AlertCircle, color: 'text-amber-500', bgColor: 'bg-amber-500/10' },
}

const fileTypeIcons = {
  document: FileText,
  image: Image,
  video: Video,
  audio: Mic,
}

export default function Messages() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [mainTab, setMainTab] = useState<'conversations' | 'history' | 'files'>('conversations')
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [consultations] = useState<ConsultationHistory[]>(mockConsultations)
  const [sharedFiles] = useState<SharedFile[]>(mockSharedFiles)
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [filterPinned, setFilterPinned] = useState(false)
  const [filterUnread, setFilterUnread] = useState(false)
  const [newMessageDraft, setNewMessageDraft] = useState('')
  const [showNewConversation, setShowNewConversation] = useState(false)
  const [newConversationProvider, setNewConversationProvider] = useState<{ id: string; name: string } | null>(null)

  useEffect(() => {
    loadConversations()
  }, [])

  // Handle "new conversation" from provider profile
  useEffect(() => {
    const isNew = searchParams.get('new')
    const providerId = searchParams.get('providerId')
    const providerName = searchParams.get('providerName')

    if (isNew === 'true' && providerId && providerName) {
      // Check if conversation with this provider already exists
      const existing = conversations.find(
        c => c.id === providerId || c.name === providerName
      )
      if (existing) {
        // Navigate to existing conversation
        window.location.href = `/messages/${existing.id}`
      } else {
        // Show new conversation UI
        setNewConversationProvider({ id: providerId, name: providerName })
        setShowNewConversation(true)
      }
      // Clear query params
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, conversations])

  const handleSendNewMessage = async () => {
    if (!newMessageDraft.trim() || !newConversationProvider) return

    try {
      await messagesService.createConversation(
        newConversationProvider.id,
        newConversationProvider.name,
        newMessageDraft.trim()
      )
      toast.success(`Message sent to ${newConversationProvider.name}`)
      setShowNewConversation(false)
      setNewConversationProvider(null)
      setNewMessageDraft('')
      loadConversations()
    } catch (error: any) {
      console.error('Failed to send message:', error)
      toast.error('Failed to send message. The messaging service will be available soon.')
      setShowNewConversation(false)
      setNewConversationProvider(null)
      setNewMessageDraft('')
    }
  }

  const loadConversations = async () => {
    try {
      setLoading(true)
      const data = await messagesService.getConversations()
      // Enhance with additional mock data
      const enhancedData = data.map((conv: Conversation, index: number) => ({
        ...conv,
        isPinned: index < 2,
        isMuted: index === 3,
        hasAttachment: index % 2 === 0,
        attachmentType: index % 3 === 0 ? 'file' : index % 3 === 1 ? 'image' : 'video',
        rating: 4 + Math.random(),
        lastConsultation: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      }))
      setConversations(enhancedData)
      setLoading(false)
    } catch (error: unknown) {
      console.error('Failed to load conversations:', error)
      toast.error('Failed to load conversations')
      setLoading(false)
    }
  }

  const filteredConversations = useMemo(() => {
    return conversations.filter((conv) => {
      const matchesSearch = conv.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesTab = activeTab === 'all' || conv.type === activeTab
      const matchesPinned = !filterPinned || conv.isPinned
      const matchesUnread = !filterUnread || conv.unreadCount > 0
      return matchesSearch && matchesTab && matchesPinned && matchesUnread
    }).sort((a, b) => {
      // Pinned conversations first
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      // Then by unread count
      if (a.unreadCount > 0 && b.unreadCount === 0) return -1
      if (a.unreadCount === 0 && b.unreadCount > 0) return 1
      return 0
    })
  }, [conversations, searchQuery, activeTab, filterPinned, filterUnread])

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0)
  const doctorUnread = conversations.filter(c => c.type === 'doctor').reduce((sum, c) => sum + c.unreadCount, 0)
  const hospitalUnread = conversations.filter(c => c.type === 'hospital').reduce((sum, c) => sum + c.unreadCount, 0)
  const agencyUnread = conversations.filter(c => c.type === 'agency').reduce((sum, c) => sum + c.unreadCount, 0)
  const pinnedCount = conversations.filter(c => c.isPinned).length
  const totalConsultations = consultations.length
  const totalFiles = sharedFiles.length

  const handlePinConversation = (id: string) => {
    setConversations(prev => prev.map(c =>
      c.id === id ? { ...c, isPinned: !c.isPinned } : c
    ))
    toast.success('Conversation updated')
  }

  const handleMuteConversation = (id: string) => {
    setConversations(prev => prev.map(c =>
      c.id === id ? { ...c, isMuted: !c.isMuted } : c
    ))
    toast.success('Notification settings updated')
  }

  const handleScheduleConsultation = () => {
    toast.success('Opening consultation scheduler...')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* New Conversation Panel */}
      {showNewConversation && newConversationProvider && (
        <div className="rounded-xl border border-primary/30 bg-card p-5 animate-fade-in shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <MessageSquare className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">New Message</h3>
                <p className="text-sm text-muted-foreground">To: {newConversationProvider.name}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => { setShowNewConversation(false); setNewConversationProvider(null); setNewMessageDraft('') }}
            >
              <XCircle className="h-4 w-4" />
            </Button>
          </div>
          <textarea
            value={newMessageDraft}
            onChange={(e) => setNewMessageDraft(e.target.value)}
            placeholder={`Write a message to ${newConversationProvider.name}...`}
            className="w-full h-24 px-3 py-2 rounded-lg border border-border bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          <div className="flex justify-end gap-2 mt-3">
            <Button variant="outline" size="sm" onClick={() => { setShowNewConversation(false); setNewConversationProvider(null); setNewMessageDraft('') }}>
              Cancel
            </Button>
            <Button size="sm" className="gap-1.5" onClick={handleSendNewMessage} disabled={!newMessageDraft.trim()}>
              <Send className="h-3.5 w-3.5" />
              Send Message
            </Button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border border-primary/20 p-6 md:p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-primary/20">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
                Messages
              </h1>
            </div>
            <p className="text-muted-foreground max-w-md">
              Secure messaging with your healthcare providers. Share files, schedule video consultations, and access your consultation history.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="gap-2" onClick={handleScheduleConsultation}>
              <Video className="h-4 w-4" />
              Schedule Consultation
            </Button>
            <Button className="gap-2 bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90">
              <Plus className="h-4 w-4" />
              New Message
            </Button>
          </div>
        </div>

        {/* Quick Stats Row */}
        <div className="relative grid grid-cols-2 md:grid-cols-5 gap-3 mt-6">
          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-primary/30 transition-colors cursor-pointer"
               onClick={() => { setMainTab('conversations'); setActiveTab('all'); }}>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <MessageSquare className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold">{conversations.length}</p>
                <p className="text-xs text-muted-foreground">All Chats</p>
              </div>
              {totalUnread > 0 && (
                <Badge variant="destructive" className="ml-auto text-xs">{totalUnread}</Badge>
              )}
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-amber-500/30 transition-colors cursor-pointer"
               onClick={() => setFilterPinned(!filterPinned)}>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Pin className="h-4 w-4 text-amber-500" />
              </div>
              <div>
                <p className="text-xl font-bold">{pinnedCount}</p>
                <p className="text-xs text-muted-foreground">Pinned</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-blue-500/30 transition-colors cursor-pointer"
               onClick={() => setMainTab('history')}>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <History className="h-4 w-4 text-blue-500" />
              </div>
              <div>
                <p className="text-xl font-bold">{totalConsultations}</p>
                <p className="text-xs text-muted-foreground">Consultations</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-emerald-500/30 transition-colors cursor-pointer"
               onClick={() => setMainTab('files')}>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <Paperclip className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <p className="text-xl font-bold">{totalFiles}</p>
                <p className="text-xs text-muted-foreground">Shared Files</p>
              </div>
            </div>
          </div>

          <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50 hover:border-purple-500/30 transition-colors cursor-pointer col-span-2 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Shield className="h-4 w-4 text-purple-500" />
              </div>
              <div>
                <p className="text-xl font-bold">100%</p>
                <p className="text-xs text-muted-foreground">Consent Logged</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={mainTab} onValueChange={(v) => setMainTab(v as typeof mainTab)}>
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="conversations" className="gap-2">
              <MessageSquare className="h-4 w-4" />
              Conversations
              {totalUnread > 0 && <Badge variant="secondary" className="ml-1 h-5 px-1.5">{totalUnread}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="h-4 w-4" />
              Consultation History
            </TabsTrigger>
            <TabsTrigger value="files" className="gap-2">
              <Paperclip className="h-4 w-4" />
              Shared Files
            </TabsTrigger>
          </TabsList>

          {mainTab === 'conversations' && (
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="gap-2">
              <Filter className="h-4 w-4" />
              Filters
              {(filterPinned || filterUnread) && (
                <Badge variant="secondary" className="h-5 px-1.5">
                  {[filterPinned, filterUnread].filter(Boolean).length}
                </Badge>
              )}
            </Button>
          )}
        </div>

        {/* Conversations Tab */}
        <TabsContent value="conversations" className="space-y-4 mt-4">
          {/* Search and Filters */}
          <div className="space-y-3">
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

            {showFilters && (
              <div className="flex flex-wrap gap-2 p-3 rounded-lg bg-muted/30 border">
                <Button
                  variant={filterPinned ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setFilterPinned(!filterPinned)}
                  className="gap-2"
                >
                  <Pin className="h-3.5 w-3.5" />
                  Pinned Only
                </Button>
                <Button
                  variant={filterUnread ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setFilterUnread(!filterUnread)}
                  className="gap-2"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Unread Only
                </Button>
              </div>
            )}
          </div>

          {/* Conversation Type Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="all">
                All
                {totalUnread > 0 && (
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5">{totalUnread}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="doctor">
                <User className="h-3.5 w-3.5 mr-1" />
                Doctors
                {doctorUnread > 0 && (
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5">{doctorUnread}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="hospital">
                <Building2 className="h-3.5 w-3.5 mr-1" />
                Hospitals
                {hospitalUnread > 0 && (
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5">{hospitalUnread}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="agency">
                <Users className="h-3.5 w-3.5 mr-1" />
                Agencies
                {agencyUnread > 0 && (
                  <Badge variant="secondary" className="ml-2 h-5 px-1.5">{agencyUnread}</Badge>
                )}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Conversation List */}
          <div className="card-dashboard divide-y divide-border overflow-hidden">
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
                const typeConf = typeConfig[conversation.type]
                return (
                  <div
                    key={conversation.id}
                    className={cn(
                      'group relative',
                      conversation.unreadCount > 0 && 'bg-primary/5'
                    )}
                  >
                    <Link
                      to={`/messages/${conversation.id}`}
                      className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors"
                    >
                      <div className="relative">
                        <Avatar className={cn("h-12 w-12 ring-2 ring-offset-2 ring-offset-background", typeConf.textColor.replace('text-', 'ring-'))}>
                          {conversation.avatar ? (
                            <AvatarImage src={conversation.avatar} />
                          ) : null}
                          <AvatarFallback className={cn(typeConf.bgColor)}>
                            <TypeIcon className={cn("h-5 w-5", typeConf.textColor)} />
                          </AvatarFallback>
                        </Avatar>
                        {conversation.isOnline && (
                          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-background rounded-full animate-pulse" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            {conversation.isPinned && (
                              <Pin className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                            )}
                            <h3 className={cn(
                              'font-medium truncate',
                              conversation.unreadCount > 0 && 'font-semibold'
                            )}>
                              {conversation.name}
                            </h3>
                            {conversation.isMuted && (
                              <BellOff className="h-3.5 w-3.5 text-muted-foreground" />
                            )}
                            {conversation.specialty && (
                              <Badge variant="outline" className="text-xs hidden sm:inline-flex">
                                {conversation.specialty}
                              </Badge>
                            )}
                            {conversation.rating && (
                              <div className="hidden md:flex items-center gap-1 text-xs text-amber-500">
                                <Star className="h-3 w-3 fill-amber-500" />
                                {conversation.rating.toFixed(1)}
                              </div>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground whitespace-nowrap flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {getRelativeTime(conversation.lastMessageTime)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <p className={cn(
                              'text-sm truncate',
                              conversation.unreadCount > 0
                                ? 'text-foreground font-medium'
                                : 'text-muted-foreground'
                            )}>
                              {conversation.lastMessage}
                            </p>
                            {conversation.hasAttachment && (
                              <Badge variant="secondary" className="gap-1 shrink-0 text-xs">
                                {conversation.attachmentType === 'file' && <FileText className="h-3 w-3" />}
                                {conversation.attachmentType === 'image' && <Image className="h-3 w-3" />}
                                {conversation.attachmentType === 'video' && <Video className="h-3 w-3" />}
                              </Badge>
                            )}
                          </div>
                          {conversation.unreadCount > 0 && (
                            <Badge className="shrink-0 bg-primary">
                              {conversation.unreadCount}
                            </Badge>
                          )}
                        </div>
                        {conversation.lastConsultation && (
                          <p className="text-xs text-muted-foreground mt-1 hidden md:block">
                            Last consultation: {formatDate(conversation.lastConsultation)}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => { e.preventDefault(); handleScheduleConsultation(); }}
                        >
                          <Video className="h-4 w-4 text-blue-500" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => { e.preventDefault(); toast.success('Starting voice call...'); }}
                        >
                          <Phone className="h-4 w-4 text-emerald-500" />
                        </Button>
                        <div className="relative">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => e.preventDefault()}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                          <div className="absolute right-0 top-full mt-1 w-48 bg-popover border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                            <div className="p-1">
                              <button
                                className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted rounded-md transition-colors"
                                onClick={(e) => { e.preventDefault(); handlePinConversation(conversation.id); }}
                              >
                                <Pin className="h-4 w-4" />
                                {conversation.isPinned ? 'Unpin' : 'Pin'} Conversation
                              </button>
                              <button
                                className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted rounded-md transition-colors"
                                onClick={(e) => { e.preventDefault(); handleMuteConversation(conversation.id); }}
                              >
                                {conversation.isMuted ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                                {conversation.isMuted ? 'Unmute' : 'Mute'} Notifications
                              </button>
                              <button
                                className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted rounded-md transition-colors"
                                onClick={(e) => { e.preventDefault(); toast.success('Conversation archived'); }}
                              >
                                <Archive className="h-4 w-4" />
                                Archive
                              </button>
                              <button
                                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-md transition-colors"
                                onClick={(e) => { e.preventDefault(); toast.success('Conversation deleted'); }}
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                )
              })
            )}
          </div>
        </TabsContent>

        {/* Consultation History Tab */}
        <TabsContent value="history" className="space-y-4 mt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <History className="h-5 w-5 text-primary" />
              Consultation History
            </h2>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" />
              Export All
            </Button>
          </div>

          <div className="card-dashboard divide-y divide-border overflow-hidden">
            {consultations.length === 0 ? (
              <div className="p-12 text-center">
                <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No consultation history</h3>
                <p className="text-muted-foreground">
                  Your past consultations will appear here
                </p>
              </div>
            ) : (
              consultations.map((consultation) => {
                const statusConf = consultationStatusConfig[consultation.status]
                const StatusIcon = statusConf.icon
                const typeConf = typeConfig[consultation.providerType]
                const TypeIcon = typeConf.icon

                return (
                  <div
                    key={consultation.id}
                    className="p-4 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-start gap-4">
                      <div className={cn("p-3 rounded-xl", typeConf.bgColor)}>
                        <TypeIcon className={cn("h-5 w-5", typeConf.textColor)} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div>
                            <h3 className="font-semibold">{consultation.providerName}</h3>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5" />
                                {formatDate(consultation.date)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                {consultation.duration}
                              </span>
                              <Badge variant="outline" className="gap-1 text-xs">
                                {consultation.type === 'video' && <Video className="h-3 w-3" />}
                                {consultation.type === 'voice' && <Phone className="h-3 w-3" />}
                                {consultation.type === 'chat' && <MessageSquare className="h-3 w-3" />}
                                {consultation.type.charAt(0).toUpperCase() + consultation.type.slice(1)}
                              </Badge>
                            </div>
                          </div>
                          <Badge className={cn("gap-1", statusConf.bgColor, statusConf.color, "border-0")}>
                            <StatusIcon className="h-3 w-3" />
                            {statusConf.label}
                          </Badge>
                        </div>

                        {consultation.notes && (
                          <div className="bg-muted/50 rounded-lg p-3 mb-3">
                            <p className="text-sm text-muted-foreground">
                              <span className="font-medium text-foreground">Notes:</span> {consultation.notes}
                            </p>
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          {consultation.recording && (
                            <Button variant="outline" size="sm" className="gap-2">
                              <Play className="h-3.5 w-3.5" />
                              Watch Recording
                            </Button>
                          )}
                          {consultation.transcript && (
                            <Button variant="outline" size="sm" className="gap-2">
                              <FileText className="h-3.5 w-3.5" />
                              View Transcript
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" className="gap-2 ml-auto">
                            <Download className="h-3.5 w-3.5" />
                            Download
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </TabsContent>

        {/* Shared Files Tab */}
        <TabsContent value="files" className="space-y-4 mt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Paperclip className="h-5 w-5 text-primary" />
              Shared Files
              <Badge variant="secondary" className="gap-1">
                <Shield className="h-3 w-3" />
                Consent Logged
              </Badge>
            </h2>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" />
              Download All
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sharedFiles.map((file) => {
              const FileIcon = fileTypeIcons[file.type]
              return (
                <div
                  key={file.id}
                  className="card-dashboard p-4 hover:border-primary/30 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "p-3 rounded-xl",
                      file.type === 'document' && 'bg-blue-500/10',
                      file.type === 'image' && 'bg-emerald-500/10',
                      file.type === 'video' && 'bg-purple-500/10',
                      file.type === 'audio' && 'bg-amber-500/10'
                    )}>
                      <FileIcon className={cn(
                        "h-5 w-5",
                        file.type === 'document' && 'text-blue-500',
                        file.type === 'image' && 'text-emerald-500',
                        file.type === 'video' && 'text-purple-500',
                        file.type === 'audio' && 'text-amber-500'
                      )} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">{file.name}</h3>
                      <p className="text-sm text-muted-foreground">{file.size}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Shared by {file.sharedBy}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(file.sharedAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t">
                    {file.consentLogged && (
                      <Badge variant="secondary" className="gap-1 text-xs">
                        <Shield className="h-3 w-3 text-emerald-500" />
                        Consent Logged
                      </Badge>
                    )}
                    <div className="flex items-center gap-1 ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <Download className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
