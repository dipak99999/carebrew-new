import { useState, useRef, useEffect } from 'react'
import { useConversation, useSendMessage } from "@/hooks/useMessages";
import { toast } from "sonner";
import { Link } from 'react-router-dom'
import {
  Search,
  Send,
  Paperclip,
  Phone,
  Video,
  MoreVertical,
  FileText,
  Calendar,
  User,
  Clock,
  CheckCheck,
  ArrowLeft,
  Smile,
  Image as ImageIcon,
  Download,
  Star,
  Archive,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

// Types
interface Patient {
  id: string
  name: string
  avatar?: string
  status: 'online' | 'offline' | 'away'
  lastSeen?: string
  treatment: string
  hospital: string
  treatmentStatus: 'inquiry' | 'documents' | 'proposal' | 'confirmed' | 'travelling' | 'treatment' | 'recovery' | 'completed'
  phone: string
  email: string
  country: string
  unreadCount: number
}

interface Message {
  id: string
  senderId: string
  content: string
  timestamp: string
  type: 'text' | 'file' | 'image'
  fileUrl?: string
  fileName?: string
  status: 'sent' | 'delivered' | 'read'
}

// Mock data
const mockPatients: Patient[] = [
  {
    id: '1',
    name: 'Ahmed Al-Rashid',
    status: 'online',
    treatment: 'Cardiac Surgery',
    hospital: 'Apollo Hospitals',
    treatmentStatus: 'travelling',
    phone: '+971 50 123 4567',
    email: 'ahmed.rashid@email.com',
    country: 'UAE',
    unreadCount: 3,
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    status: 'offline',
    lastSeen: '2 hours ago',
    treatment: 'Knee Replacement',
    hospital: 'Max Healthcare',
    treatmentStatus: 'documents',
    phone: '+1 555 123 4567',
    email: 'sarah.johnson@email.com',
    country: 'USA',
    unreadCount: 0,
  },
  {
    id: '3',
    name: 'Mohammed Ali',
    status: 'away',
    lastSeen: '30 min ago',
    treatment: 'Spine Surgery',
    hospital: 'Medanta',
    treatmentStatus: 'proposal',
    phone: '+966 50 987 6543',
    email: 'mohammed.ali@email.com',
    country: 'Saudi Arabia',
    unreadCount: 1,
  },
  {
    id: '4',
    name: 'Elena Petrova',
    status: 'online',
    treatment: 'IVF Treatment',
    hospital: 'Fortis Healthcare',
    treatmentStatus: 'confirmed',
    phone: '+7 495 123 4567',
    email: 'elena.petrova@email.com',
    country: 'Russia',
    unreadCount: 0,
  },
  {
    id: '5',
    name: 'David Chen',
    status: 'offline',
    lastSeen: 'Yesterday',
    treatment: 'Liver Transplant',
    hospital: 'Apollo Hospitals',
    treatmentStatus: 'inquiry',
    phone: '+86 10 1234 5678',
    email: 'david.chen@email.com',
    country: 'China',
    unreadCount: 2,
  },
]

const mockMessages: Record<string, Message[]> = {
  '1': [
    {
      id: '1',
      senderId: 'agency',
      content: 'Hello Ahmed, welcome to CareBrew! I\'m your dedicated coordinator. How can I assist you with your cardiac surgery inquiry today?',
      timestamp: '10:00 AM',
      type: 'text',
      status: 'read',
    },
    {
      id: '2',
      senderId: '1',
      content: 'Thank you for reaching out. I was referred by my cardiologist in Dubai. He recommended Apollo Hospitals for the procedure.',
      timestamp: '10:05 AM',
      type: 'text',
      status: 'read',
    },
    {
      id: '3',
      senderId: 'agency',
      content: 'That\'s wonderful! Apollo is one of our premier partner hospitals with excellent cardiac care. I\'ll need some medical reports to share with their team. Could you upload your recent ECG, Echo, and Angiography reports?',
      timestamp: '10:08 AM',
      type: 'text',
      status: 'read',
    },
    {
      id: '4',
      senderId: '1',
      content: 'Sure, here are my medical reports.',
      timestamp: '10:15 AM',
      type: 'text',
      status: 'read',
    },
    {
      id: '5',
      senderId: '1',
      content: 'Medical_Reports_Ahmed.pdf',
      timestamp: '10:15 AM',
      type: 'file',
      fileUrl: '/files/medical-reports.pdf',
      fileName: 'Medical_Reports_Ahmed.pdf',
      status: 'read',
    },
    {
      id: '6',
      senderId: 'agency',
      content: 'Thank you! I\'ve received your reports and forwarded them to the cardiac team at Apollo. They typically respond within 24-48 hours with a treatment plan and cost estimate.',
      timestamp: '10:20 AM',
      type: 'text',
      status: 'read',
    },
    {
      id: '7',
      senderId: 'agency',
      content: 'Great news, Ahmed! The hospital has reviewed your reports and prepared a treatment proposal. The estimated cost is $15,000-$18,000 including 5 days hospital stay.',
      timestamp: 'Yesterday, 2:30 PM',
      type: 'text',
      status: 'read',
    },
    {
      id: '8',
      senderId: '1',
      content: 'That sounds reasonable. What about travel and accommodation arrangements?',
      timestamp: 'Yesterday, 3:00 PM',
      type: 'text',
      status: 'read',
    },
    {
      id: '9',
      senderId: 'agency',
      content: 'We provide complete travel support! I\'ll arrange your visa invitation letter, flight bookings, and accommodation near the hospital. We also have airport pickup and local transportation covered.',
      timestamp: 'Yesterday, 3:15 PM',
      type: 'text',
      status: 'read',
    },
    {
      id: '10',
      senderId: '1',
      content: 'Thank you for the travel arrangements. When will I receive the visa confirmation?',
      timestamp: 'Today, 9:45 AM',
      type: 'text',
      status: 'delivered',
    },
    {
      id: '11',
      senderId: '1',
      content: 'Also, my wife will be accompanying me. Can you help with her visa as well?',
      timestamp: 'Today, 9:46 AM',
      type: 'text',
      status: 'delivered',
    },
    {
      id: '12',
      senderId: '1',
      content: 'And what about the COVID protocols at the hospital?',
      timestamp: 'Today, 9:47 AM',
      type: 'text',
      status: 'delivered',
    },
  ],
  '2': [
    {
      id: '1',
      senderId: 'agency',
      content: 'Hello Sarah, I hope you\'re doing well. Just following up on your knee replacement inquiry.',
      timestamp: '2 days ago',
      type: 'text',
      status: 'read',
    },
    {
      id: '2',
      senderId: '2',
      content: 'Hi! Yes, I\'m still interested. I have uploaded all the required documents. Please check and confirm.',
      timestamp: 'Yesterday',
      type: 'text',
      status: 'read',
    },
  ],
  '3': [
    {
      id: '1',
      senderId: 'agency',
      content: 'Hello Mohammed, the hospital has sent the treatment proposal. Please review and let me know your thoughts.',
      timestamp: 'Yesterday',
      type: 'text',
      status: 'read',
    },
    {
      id: '2',
      senderId: '3',
      content: 'Can you provide an update on the hospital response?',
      timestamp: 'Today, 8:00 AM',
      type: 'text',
      status: 'delivered',
    },
  ],
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'online':
      return 'bg-green-500'
    case 'away':
      return 'bg-yellow-500'
    default:
      return 'bg-gray-400'
  }
}

function getTreatmentStatusBadge(status: string) {
  const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'success' | 'warning' | 'destructive' }> = {
    inquiry: { label: 'Inquiry', variant: 'secondary' },
    documents: { label: 'Documents', variant: 'warning' },
    proposal: { label: 'Proposal', variant: 'default' },
    confirmed: { label: 'Confirmed', variant: 'success' },
    travelling: { label: 'Travelling', variant: 'default' },
    treatment: { label: 'Treatment', variant: 'default' },
    recovery: { label: 'Recovery', variant: 'success' },
    completed: { label: 'Completed', variant: 'success' },
  }
  const config = statusConfig[status] || { label: status, variant: 'secondary' as const }
  return <Badge variant={config.variant}>{config.label}</Badge>
}

export default function PatientMessages() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(mockPatients[0])
  const [messageInput, setMessageInput] = useState('')
  const [messages, setMessages] = useState<Message[]>(mockMessages['1'] || [])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Filter patients
  const filteredPatients = mockPatients.filter((patient) =>
    patient.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Handle patient selection
  const handlePatientSelect = (patient: Patient) => {
    setSelectedPatient(patient)
    setMessages(mockMessages[patient.id] || [])
  }

  // Handle send message
  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedPatient) return

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'agency',
      content: messageInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'text',
      status: 'sent',
    }

    setMessages([...messages, newMessage])
    setMessageInput('')
  }

  // Handle key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/messages">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Patient Messages</h1>
          <p className="text-muted-foreground mt-1">
            Communicate with your patients
          </p>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="grid grid-cols-12 gap-4 h-[calc(100vh-220px)]">
        {/* Patient List */}
        <Card className="col-span-3 flex flex-col">
          <CardHeader className="pb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search patients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-hidden">
            <ScrollArea className="h-full">
              {filteredPatients.map((patient) => (
                <div
                  key={patient.id}
                  onClick={() => handlePatientSelect(patient)}
                  className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/50 transition-colors border-b ${
                    selectedPatient?.id === patient.id ? 'bg-muted' : ''
                  }`}
                >
                  <div className="relative">
                    <Avatar>
                      <AvatarImage src={patient.avatar} alt={patient.name} />
                      <AvatarFallback className="bg-blue-100 text-blue-700">
                        {getInitials(patient.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span
                      className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${getStatusColor(
                        patient.status
                      )}`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium truncate">{patient.name}</span>
                      {patient.unreadCount > 0 && (
                        <Badge className="h-5 min-w-[20px]">{patient.unreadCount}</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {patient.treatment}
                    </p>
                  </div>
                </div>
              ))}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="col-span-6 flex flex-col">
          {selectedPatient ? (
            <>
              {/* Chat Header */}
              <CardHeader className="pb-3 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Avatar>
                        <AvatarImage src={selectedPatient.avatar} alt={selectedPatient.name} />
                        <AvatarFallback className="bg-blue-100 text-blue-700">
                          {getInitials(selectedPatient.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span
                        className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${getStatusColor(
                          selectedPatient.status
                        )}`}
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold">{selectedPatient.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {selectedPatient.status === 'online'
                          ? 'Online'
                          : selectedPatient.lastSeen
                          ? `Last seen ${selectedPatient.lastSeen}`
                          : 'Offline'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon">
                      <Phone className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Video className="h-4 w-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Star className="h-4 w-4 mr-2" />
                          Star Conversation
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Archive className="h-4 w-4 mr-2" />
                          Archive
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          <User className="h-4 w-4 mr-2" />
                          View Profile
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="flex-1 p-4 overflow-hidden">
                <ScrollArea className="h-full pr-4">
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${
                          message.senderId === 'agency' ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-[70%] ${
                            message.senderId === 'agency'
                              ? 'bg-primary text-primary-foreground rounded-2xl rounded-br-md'
                              : 'bg-muted rounded-2xl rounded-bl-md'
                          } px-4 py-2.5`}
                        >
                          {message.type === 'file' ? (
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-white/20 rounded-lg">
                                <FileText className="h-5 w-5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{message.fileName}</p>
                                <p className="text-xs opacity-70">PDF Document</p>
                              </div>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : (
                            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                          )}
                          <div
                            className={`flex items-center gap-1 mt-1 ${
                              message.senderId === 'agency' ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            <span className="text-[10px] opacity-70">{message.timestamp}</span>
                            {message.senderId === 'agency' && (
                              <CheckCheck
                                className={`h-3 w-3 ${
                                  message.status === 'read' ? 'text-blue-400' : 'opacity-70'
                                }`}
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
              </CardContent>

              {/* Message Input */}
              <div className="p-4 border-t">
                <div className="flex items-end gap-2">
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-10 w-10">
                      <Paperclip className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-10 w-10">
                      <ImageIcon className="h-5 w-5" />
                    </Button>
                  </div>
                  <div className="flex-1 relative">
                    <Input
                      placeholder="Type a message..."
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="pr-10"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                    >
                      <Smile className="h-5 w-5" />
                    </Button>
                  </div>
                  <Button onClick={handleSendMessage} disabled={!messageInput.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <User className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                <h3 className="text-lg font-medium">Select a patient</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Choose a patient from the list to start messaging
                </p>
              </div>
            </div>
          )}
        </Card>

        {/* Patient Info Sidebar */}
        <Card className="col-span-3 flex flex-col">
          {selectedPatient ? (
            <>
              <CardHeader className="text-center border-b">
                <div className="flex flex-col items-center">
                  <Avatar className="h-20 w-20 mb-3">
                    <AvatarImage src={selectedPatient.avatar} alt={selectedPatient.name} />
                    <AvatarFallback className="bg-blue-100 text-blue-700 text-xl">
                      {getInitials(selectedPatient.name)}
                    </AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-lg">{selectedPatient.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{selectedPatient.country}</p>
                  <div className="mt-2">
                    {getTreatmentStatusBadge(selectedPatient.treatmentStatus)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-auto">
                <ScrollArea className="h-full">
                  <div className="space-y-4 py-4">
                    {/* Treatment Info */}
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">
                        Treatment Details
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedPatient.treatment}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedPatient.hospital}</span>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Contact Info */}
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">
                        Contact Information
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedPatient.phone}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm break-all">
                          <User className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <span>{selectedPatient.email}</span>
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Quick Actions */}
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-3">
                        Quick Actions
                      </h4>
                      <div className="space-y-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" className="w-full justify-start">
                              <FileText className="h-4 w-4 mr-2" />
                              Share Document
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Share Document</DialogTitle>
                              <DialogDescription>
                                Select a document to share with {selectedPatient.name}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="py-4">
                              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                                <FileText className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                                <p className="text-sm text-muted-foreground">
                                  Drag and drop files here or click to browse
                                </p>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button variant="outline">Cancel</Button>
                              <Button>Share</Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>

                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" className="w-full justify-start">
                              <Calendar className="h-4 w-4 mr-2" />
                              Schedule Call
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Schedule a Call</DialogTitle>
                              <DialogDescription>
                                Set up a call with {selectedPatient.name}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="py-4 space-y-4">
                              <div>
                                <label className="text-sm font-medium">Date</label>
                                <Input type="date" className="mt-1.5" />
                              </div>
                              <div>
                                <label className="text-sm font-medium">Time</label>
                                <Input type="time" className="mt-1.5" />
                              </div>
                              <div>
                                <label className="text-sm font-medium">Call Type</label>
                                <div className="flex gap-2 mt-1.5">
                                  <Button variant="outline" className="flex-1">
                                    <Phone className="h-4 w-4 mr-2" />
                                    Voice
                                  </Button>
                                  <Button variant="outline" className="flex-1">
                                    <Video className="h-4 w-4 mr-2" />
                                    Video
                                  </Button>
                                </div>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button variant="outline">Cancel</Button>
                              <Button>Schedule</Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>

                        <Button variant="outline" className="w-full justify-start" asChild>
                          <Link to={`/patients/${selectedPatient.id}`}>
                            <User className="h-4 w-4 mr-2" />
                            View Full Profile
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              </CardContent>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-6">
              <p className="text-sm text-muted-foreground text-center">
                Select a patient to view their information
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
