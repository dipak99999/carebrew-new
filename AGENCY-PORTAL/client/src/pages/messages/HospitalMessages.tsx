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
  Building2,
  User,
  Clock,
  CheckCheck,
  ArrowLeft,
  Smile,
  Image as ImageIcon,
  Download,
  Star,
  Archive,
  UserPlus,
  RefreshCw,
  MapPin,
  Mail,
  Globe,
  Users,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// Types
interface HospitalContact {
  id: string
  name: string
  avatar?: string
  status: 'online' | 'offline' | 'away'
  lastSeen?: string
  hospital: string
  hospitalLogo?: string
  role: string
  department: string
  email: string
  phone: string
  location: string
  activePatients: number
  unreadCount: number
}

interface Message {
  id: string
  senderId: string
  content: string
  timestamp: string
  type: 'text' | 'file' | 'image' | 'patient-case'
  fileUrl?: string
  fileName?: string
  patientCase?: {
    id: string
    name: string
    treatment: string
    status: string
  }
  status: 'sent' | 'delivered' | 'read'
}

// Mock data
const mockHospitalContacts: HospitalContact[] = [
  {
    id: '1',
    name: 'Dr. Priya Sharma',
    status: 'online',
    hospital: 'Fortis Healthcare',
    role: 'International Patient Coordinator',
    department: 'International Services',
    email: 'priya.sharma@fortis.com',
    phone: '+91 11 4277 6222',
    location: 'New Delhi, India',
    activePatients: 5,
    unreadCount: 1,
  },
  {
    id: '2',
    name: 'Dr. Rajesh Kumar',
    status: 'away',
    lastSeen: '15 min ago',
    hospital: 'Apollo Hospitals',
    role: 'Chief Cardiac Surgeon',
    department: 'Cardiology',
    email: 'rajesh.kumar@apollohospitals.com',
    phone: '+91 44 2829 0200',
    location: 'Chennai, India',
    activePatients: 3,
    unreadCount: 2,
  },
  {
    id: '3',
    name: 'Coordinator Team - Max',
    status: 'online',
    hospital: 'Max Healthcare',
    role: 'Coordination Team',
    department: 'Patient Services',
    email: 'international@maxhealthcare.com',
    phone: '+91 11 2651 5050',
    location: 'New Delhi, India',
    activePatients: 8,
    unreadCount: 0,
  },
  {
    id: '4',
    name: 'Dr. Anita Desai',
    status: 'offline',
    lastSeen: 'Yesterday',
    hospital: 'Artemis Hospital',
    role: 'Medical Director',
    department: 'Orthopedics',
    email: 'anita.desai@artemishospitals.com',
    phone: '+91 124 451 1111',
    location: 'Gurgaon, India',
    activePatients: 2,
    unreadCount: 0,
  },
  {
    id: '5',
    name: 'Dr. Sanjay Mehta',
    status: 'online',
    hospital: 'Medanta',
    role: 'Spine Specialist',
    department: 'Neurosurgery',
    email: 'sanjay.mehta@medanta.org',
    phone: '+91 124 414 1414',
    location: 'Gurgaon, India',
    activePatients: 4,
    unreadCount: 0,
  },
]

const mockMessages: Record<string, Message[]> = {
  '1': [
    {
      id: '1',
      senderId: 'agency',
      content: 'Good morning Dr. Sharma. I have a new patient inquiry for IVF treatment. The patient is from Russia.',
      timestamp: '10:00 AM',
      type: 'text',
      status: 'read',
    },
    {
      id: '2',
      senderId: '1',
      content: 'Good morning! Yes, we have availability for IVF consultations. Please share the patient details and any medical history.',
      timestamp: '10:15 AM',
      type: 'text',
      status: 'read',
    },
    {
      id: '3',
      senderId: 'agency',
      content: 'Here are the patient details:',
      timestamp: '10:20 AM',
      type: 'text',
      status: 'read',
    },
    {
      id: '4',
      senderId: 'agency',
      content: '',
      timestamp: '10:20 AM',
      type: 'patient-case',
      patientCase: {
        id: 'P004',
        name: 'Elena Petrova',
        treatment: 'IVF Treatment',
        status: 'Confirmed',
      },
      status: 'read',
    },
    {
      id: '5',
      senderId: '1',
      content: 'Thank you for sharing. I\'ve reviewed the case. Dr. Mehra from our fertility department is available next week. Should I block a slot?',
      timestamp: '11:00 AM',
      type: 'text',
      status: 'read',
    },
    {
      id: '6',
      senderId: 'agency',
      content: 'Yes please! The patient is planning to travel on the 15th. Can you also share the estimated costs?',
      timestamp: '11:05 AM',
      type: 'text',
      status: 'read',
    },
    {
      id: '7',
      senderId: '1',
      content: 'I\'ll send the cost estimate by end of day. For IVF, we typically need 2-3 weeks of stay. Our package includes consultations, procedures, and medications.',
      timestamp: '11:30 AM',
      type: 'text',
      status: 'read',
    },
    {
      id: '8',
      senderId: '1',
      content: 'The patient\'s reports have been reviewed. Please schedule a consultation.',
      timestamp: 'Today, 9:30 AM',
      type: 'text',
      status: 'delivered',
    },
  ],
  '2': [
    {
      id: '1',
      senderId: 'agency',
      content: 'Hello Dr. Kumar. Following up on Ahmed Al-Rashid\'s cardiac surgery case.',
      timestamp: 'Yesterday',
      type: 'text',
      status: 'read',
    },
    {
      id: '2',
      senderId: '2',
      content: 'Yes, I\'ve reviewed his angiography reports. We can proceed with the bypass surgery.',
      timestamp: 'Yesterday',
      type: 'text',
      status: 'read',
    },
    {
      id: '3',
      senderId: 'agency',
      content: 'That\'s great news! What are the available surgery dates?',
      timestamp: 'Yesterday',
      type: 'text',
      status: 'read',
    },
    {
      id: '4',
      senderId: '2',
      content: 'We have availability for the surgery next week. Please confirm the dates.',
      timestamp: 'Today, 8:00 AM',
      type: 'text',
      status: 'delivered',
    },
    {
      id: '5',
      senderId: '2',
      content: 'Also, please ensure the patient arrives 2 days before for pre-op tests.',
      timestamp: 'Today, 8:02 AM',
      type: 'text',
      status: 'delivered',
    },
  ],
  '3': [
    {
      id: '1',
      senderId: '3',
      content: 'Patient accommodation is confirmed. Sending details shortly.',
      timestamp: 'Yesterday',
      type: 'text',
      status: 'read',
    },
    {
      id: '2',
      senderId: '3',
      content: 'Accommodation_Details.pdf',
      timestamp: 'Yesterday',
      type: 'file',
      fileUrl: '/files/accommodation.pdf',
      fileName: 'Accommodation_Details.pdf',
      status: 'read',
    },
  ],
}

// Mock patient cases for attachment
const mockPatientCases = [
  { id: 'P001', name: 'Ahmed Al-Rashid', treatment: 'Cardiac Surgery', status: 'Travelling' },
  { id: 'P002', name: 'Sarah Johnson', treatment: 'Knee Replacement', status: 'Documents' },
  { id: 'P003', name: 'Mohammed Ali', treatment: 'Spine Surgery', status: 'Proposal' },
  { id: 'P004', name: 'Elena Petrova', treatment: 'IVF Treatment', status: 'Confirmed' },
  { id: 'P005', name: 'David Chen', treatment: 'Liver Transplant', status: 'Inquiry' },
]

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

export default function HospitalMessages() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedContact, setSelectedContact] = useState<HospitalContact | null>(mockHospitalContacts[0])
  const [messageInput, setMessageInput] = useState('')
  const [messages, setMessages] = useState<Message[]>(mockMessages['1'] || [])
  const [attachPatientOpen, setAttachPatientOpen] = useState(false)
  const [selectedPatientCase, setSelectedPatientCase] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Filter contacts
  const filteredContacts = mockHospitalContacts.filter(
    (contact) =>
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.hospital.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Handle contact selection
  const handleContactSelect = (contact: HospitalContact) => {
    setSelectedContact(contact)
    setMessages(mockMessages[contact.id] || [])
  }

  // Handle send message
  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedContact) return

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

  // Handle attach patient case
  const handleAttachPatientCase = () => {
    if (!selectedPatientCase || !selectedContact) return

    const patientCase = mockPatientCases.find((p) => p.id === selectedPatientCase)
    if (!patientCase) return

    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'agency',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'patient-case',
      patientCase: patientCase,
      status: 'sent',
    }

    setMessages([...messages, newMessage])
    setSelectedPatientCase('')
    setAttachPatientOpen(false)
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
          <h1 className="text-3xl font-bold tracking-tight">Hospital Messages</h1>
          <p className="text-muted-foreground mt-1">
            Coordinate with hospital teams and doctors
          </p>
        </div>
      </div>

      {/* Main Chat Interface */}
      <div className="grid grid-cols-12 gap-4 h-[calc(100vh-220px)]">
        {/* Contact List */}
        <Card className="col-span-3 flex flex-col">
          <CardHeader className="pb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search hospitals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-hidden">
            <ScrollArea className="h-full">
              {filteredContacts.map((contact) => (
                <div
                  key={contact.id}
                  onClick={() => handleContactSelect(contact)}
                  className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/50 transition-colors border-b ${
                    selectedContact?.id === contact.id ? 'bg-muted' : ''
                  }`}
                >
                  <div className="relative">
                    <Avatar>
                      <AvatarImage src={contact.avatar} alt={contact.name} />
                      <AvatarFallback className="bg-purple-100 text-purple-700">
                        {getInitials(contact.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span
                      className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${getStatusColor(
                        contact.status
                      )}`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium truncate">{contact.name}</span>
                      {contact.unreadCount > 0 && (
                        <Badge className="h-5 min-w-[20px]">{contact.unreadCount}</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {contact.hospital}
                    </p>
                  </div>
                </div>
              ))}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="col-span-6 flex flex-col">
          {selectedContact ? (
            <>
              {/* Chat Header */}
              <CardHeader className="pb-3 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Avatar>
                        <AvatarImage src={selectedContact.avatar} alt={selectedContact.name} />
                        <AvatarFallback className="bg-purple-100 text-purple-700">
                          {getInitials(selectedContact.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span
                        className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${getStatusColor(
                          selectedContact.status
                        )}`}
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold">{selectedContact.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {selectedContact.hospital} -{' '}
                        {selectedContact.status === 'online'
                          ? 'Online'
                          : selectedContact.lastSeen
                          ? `Last seen ${selectedContact.lastSeen}`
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
                          <Building2 className="h-4 w-4 mr-2" />
                          View Hospital Profile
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
                          ) : message.type === 'patient-case' && message.patientCase ? (
                            <div className="bg-white/10 rounded-lg p-3">
                              <div className="flex items-center gap-2 mb-2">
                                <User className="h-4 w-4" />
                                <span className="text-sm font-medium">Patient Case Attached</span>
                              </div>
                              <div className="space-y-1 text-sm">
                                <p>
                                  <span className="opacity-70">Name:</span> {message.patientCase.name}
                                </p>
                                <p>
                                  <span className="opacity-70">Treatment:</span>{' '}
                                  {message.patientCase.treatment}
                                </p>
                                <p>
                                  <span className="opacity-70">Status:</span>{' '}
                                  <Badge variant="outline" className="text-xs">
                                    {message.patientCase.status}
                                  </Badge>
                                </p>
                              </div>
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
                    <Dialog open={attachPatientOpen} onOpenChange={setAttachPatientOpen}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-10 w-10">
                          <UserPlus className="h-5 w-5" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Attach Patient Case</DialogTitle>
                          <DialogDescription>
                            Select a patient case to share with {selectedContact.name}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="py-4">
                          <Select
                            value={selectedPatientCase}
                            onValueChange={setSelectedPatientCase}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select a patient" />
                            </SelectTrigger>
                            <SelectContent>
                              {mockPatientCases.map((patient) => (
                                <SelectItem key={patient.id} value={patient.id}>
                                  <div className="flex items-center gap-2">
                                    <span>{patient.name}</span>
                                    <Badge variant="outline" className="text-xs">
                                      {patient.status}
                                    </Badge>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {selectedPatientCase && (
                            <div className="mt-4 p-4 bg-muted rounded-lg">
                              {(() => {
                                const patient = mockPatientCases.find(
                                  (p) => p.id === selectedPatientCase
                                )
                                if (!patient) return null
                                return (
                                  <div className="space-y-2 text-sm">
                                    <div className="flex items-center gap-2">
                                      <User className="h-4 w-4 text-muted-foreground" />
                                      <span className="font-medium">{patient.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <FileText className="h-4 w-4 text-muted-foreground" />
                                      <span>{patient.treatment}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Clock className="h-4 w-4 text-muted-foreground" />
                                      <Badge>{patient.status}</Badge>
                                    </div>
                                  </div>
                                )
                              })()}
                            </div>
                          )}
                        </div>
                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => setAttachPatientOpen(false)}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={handleAttachPatientCase}
                            disabled={!selectedPatientCase}
                          >
                            Attach Case
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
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
                <Building2 className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                <h3 className="text-lg font-medium">Select a contact</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Choose a hospital contact to start messaging
                </p>
              </div>
            </div>
          )}
        </Card>

        {/* Hospital Info Sidebar */}
        <Card className="col-span-3 flex flex-col">
          {selectedContact ? (
            <>
              <CardHeader className="text-center border-b">
                <div className="flex flex-col items-center">
                  <Avatar className="h-20 w-20 mb-3">
                    <AvatarImage src={selectedContact.avatar} alt={selectedContact.name} />
                    <AvatarFallback className="bg-purple-100 text-purple-700 text-xl">
                      {getInitials(selectedContact.name)}
                    </AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-lg">{selectedContact.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{selectedContact.role}</p>
                  <Badge variant="outline" className="mt-2">
                    <Building2 className="h-3 w-3 mr-1" />
                    {selectedContact.hospital}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-auto">
                <ScrollArea className="h-full">
                  <div className="space-y-4 py-4">
                    {/* Hospital Info */}
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-2">
                        Hospital Details
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedContact.department}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedContact.location}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedContact.activePatients} Active Patients</span>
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
                          <span>{selectedContact.phone}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm break-all">
                          <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <span>{selectedContact.email}</span>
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
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                          onClick={() => setAttachPatientOpen(true)}
                        >
                          <UserPlus className="h-4 w-4 mr-2" />
                          Attach Patient Case
                        </Button>

                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" className="w-full justify-start">
                              <RefreshCw className="h-4 w-4 mr-2" />
                              Request Update
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Request Update</DialogTitle>
                              <DialogDescription>
                                Request a status update from {selectedContact.name}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="py-4 space-y-4">
                              <div>
                                <label className="text-sm font-medium">Select Patient</label>
                                <Select>
                                  <SelectTrigger className="mt-1.5">
                                    <SelectValue placeholder="Select a patient" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {mockPatientCases.map((patient) => (
                                      <SelectItem key={patient.id} value={patient.id}>
                                        {patient.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <label className="text-sm font-medium">Update Type</label>
                                <Select>
                                  <SelectTrigger className="mt-1.5">
                                    <SelectValue placeholder="Select update type" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="treatment">Treatment Status</SelectItem>
                                    <SelectItem value="cost">Cost Estimate</SelectItem>
                                    <SelectItem value="schedule">Surgery Schedule</SelectItem>
                                    <SelectItem value="reports">Medical Reports</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <label className="text-sm font-medium">Additional Notes</label>
                                <Input
                                  placeholder="Any specific information needed..."
                                  className="mt-1.5"
                                />
                              </div>
                            </div>
                            <DialogFooter>
                              <Button variant="outline">Cancel</Button>
                              <Button>Send Request</Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>

                        <Button variant="outline" className="w-full justify-start" asChild>
                          <Link to={`/hospitals/${selectedContact.id}`}>
                            <Building2 className="h-4 w-4 mr-2" />
                            View Hospital Profile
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
                Select a contact to view hospital information
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
