import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  Clock,
  FileText,
  Plane,
  Building2,
  Stethoscope,
  Heart,
  Home,
  MessageSquare,
  Send,
  Phone,
  Mail,
  Calendar,
  MapPin,
  User,
  FileCheck,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import { usePatient } from '@/hooks/usePatients'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'

// Types
interface JourneyStage {
  id: string
  name: string
  status: 'completed' | 'current' | 'upcoming'
  date?: string
  icon: React.ElementType
  actions: string[]
}

interface Document {
  id: string
  name: string
  status: 'verified' | 'pending' | 'missing' | 'expired'
  uploadedAt?: string
}

interface CommunicationMessage {
  id: string
  sender: string
  senderType: 'patient' | 'coordinator' | 'hospital'
  message: string
  timestamp: string
  avatar?: string
}

interface PatientDetails {
  id: string
  name: string
  email: string
  phone: string
  country: string
  countryCode: string
  treatmentType: string
  status: string
  coordinator: {
    id: string
    name: string
    email: string
    phone: string
  }
  hospital: {
    name: string
    location: string
  }
  estimatedTravelDate: string
  createdAt: string
}

// Country flags
const countryFlags: Record<string, string> = {
  AE: '\u{1F1E6}\u{1F1EA}',
  SA: '\u{1F1F8}\u{1F1E6}',
  NG: '\u{1F1F3}\u{1F1EC}',
  US: '\u{1F1FA}\u{1F1F8}',
  GB: '\u{1F1EC}\u{1F1E7}',
  IN: '\u{1F1EE}\u{1F1F3}',
}

// Mock patient data
const mockPatient: PatientDetails = {
  id: '1',
  name: 'Ahmed Al-Hassan',
  email: 'ahmed@example.com',
  phone: '+971 50 123 4567',
  country: 'United Arab Emirates',
  countryCode: 'AE',
  treatmentType: 'Cardiac Surgery',
  status: 'in_treatment',
  coordinator: {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah.j@agency.com',
    phone: '+1 555 123 4567',
  },
  hospital: {
    name: 'Apollo Hospital',
    location: 'Chennai, India',
  },
  estimatedTravelDate: '2025-02-15',
  createdAt: '2025-01-05',
}

// Mock journey stages
const mockJourneyStages: JourneyStage[] = [
  {
    id: '1',
    name: 'Initial Inquiry',
    status: 'completed',
    date: '2025-01-05',
    icon: MessageSquare,
    actions: ['Review inquiry details', 'Contact patient'],
  },
  {
    id: '2',
    name: 'Document Collection',
    status: 'completed',
    date: '2025-01-08',
    icon: FileText,
    actions: ['Request documents', 'Verify documents'],
  },
  {
    id: '3',
    name: 'Hospital Matching',
    status: 'completed',
    date: '2025-01-10',
    icon: Building2,
    actions: ['Send to hospitals', 'Compare proposals'],
  },
  {
    id: '4',
    name: 'Treatment Approval',
    status: 'completed',
    date: '2025-01-12',
    icon: FileCheck,
    actions: ['Review proposal', 'Get patient approval'],
  },
  {
    id: '5',
    name: 'Travel Arrangements',
    status: 'current',
    date: '2025-01-15',
    icon: Plane,
    actions: ['Book flights', 'Arrange visa', 'Book accommodation'],
  },
  {
    id: '6',
    name: 'Treatment',
    status: 'upcoming',
    icon: Stethoscope,
    actions: ['Coordinate with hospital', 'Monitor progress'],
  },
  {
    id: '7',
    name: 'Recovery',
    status: 'upcoming',
    icon: Heart,
    actions: ['Post-treatment care', 'Follow-up appointments'],
  },
  {
    id: '8',
    name: 'Return Home',
    status: 'upcoming',
    icon: Home,
    actions: ['Arrange return travel', 'Send medical records'],
  },
]

// Mock documents
const mockDocuments: Document[] = [
  { id: '1', name: 'Passport Copy', status: 'verified', uploadedAt: '2025-01-07' },
  { id: '2', name: 'Medical Reports', status: 'verified', uploadedAt: '2025-01-08' },
  { id: '3', name: 'Insurance Documents', status: 'pending', uploadedAt: '2025-01-10' },
  { id: '4', name: 'Visa Application', status: 'pending' },
  { id: '5', name: 'Travel Insurance', status: 'missing' },
  { id: '6', name: 'Lab Results', status: 'verified', uploadedAt: '2025-01-09' },
]

// Mock communication history
const mockMessages: CommunicationMessage[] = [
  {
    id: '1',
    sender: 'Ahmed Al-Hassan',
    senderType: 'patient',
    message: 'Hello, I would like to inquire about cardiac surgery options.',
    timestamp: '2025-01-05 10:30 AM',
  },
  {
    id: '2',
    sender: 'Sarah Johnson',
    senderType: 'coordinator',
    message: 'Thank you for reaching out! I will be your dedicated coordinator. Let me gather some information to find the best hospital for you.',
    timestamp: '2025-01-05 11:15 AM',
  },
  {
    id: '3',
    sender: 'Sarah Johnson',
    senderType: 'coordinator',
    message: 'I have received your medical reports. Our partner hospitals in India are reviewing your case.',
    timestamp: '2025-01-08 2:00 PM',
  },
  {
    id: '4',
    sender: 'Apollo Hospital',
    senderType: 'hospital',
    message: 'We have reviewed the patient case. We can offer the procedure with our lead cardiac surgeon, Dr. Rajesh Kumar.',
    timestamp: '2025-01-10 9:45 AM',
  },
  {
    id: '5',
    sender: 'Ahmed Al-Hassan',
    senderType: 'patient',
    message: 'The proposal looks good. I would like to proceed with Apollo Hospital.',
    timestamp: '2025-01-12 3:30 PM',
  },
  {
    id: '6',
    sender: 'Sarah Johnson',
    senderType: 'coordinator',
    message: 'Excellent choice! I am now arranging your travel and accommodation. Your estimated travel date is February 15th.',
    timestamp: '2025-01-15 10:00 AM',
  },
]

export default function PatientJourney() {
  const { id } = useParams<{ id: string }>()
  const [newMessage, setNewMessage] = useState('')

  const { data: patient, isLoading, isError } = usePatient(id)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading patient details...</p>
        </div>
      </div>
    )
  }

  if (isError || !patient) {
    return (
      <Card className="p-6">
        <div className="text-center space-y-4">
          <AlertCircle className="h-12 w-12 mx-auto text-destructive" />
          <h3 className="text-lg font-semibold">Patient not found</h3>
          <p className="text-muted-foreground">The patient you're looking for doesn't exist or has been removed.</p>
          <Button asChild>
            <Link to="/patients">Back to Patients</Link>
          </Button>
        </div>
      </Card>
    )
  }
  const journeyStages = mockJourneyStages
  const documents = mockDocuments
  const messages = mockMessages

  const completedStages = journeyStages.filter((s) => s.status === 'completed').length
  const progressPercentage = (completedStages / journeyStages.length) * 100

  const currentStage = journeyStages.find((s) => s.status === 'current')

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const getDocumentStatusBadge = (status: Document['status']) => {
    const config = {
      verified: { label: 'Verified', variant: 'success' as const },
      pending: { label: 'Pending Review', variant: 'warning' as const },
      missing: { label: 'Missing', variant: 'destructive' as const },
      expired: { label: 'Expired', variant: 'destructive' as const },
    }
    return config[status]
  }

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      console.log('Sending message:', newMessage)
      setNewMessage('')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/patients">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src="" alt={patient.name} />
              <AvatarFallback>{getInitials(patient.name)}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                {patient.name}
                <span className="text-lg">{countryFlags[patient.countryCode]}</span>
              </h1>
              <p className="text-muted-foreground">{patient.treatmentType}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to={`/patients/${id}/documents`}>
              <FileText className="mr-2 h-4 w-4" />
              Documents
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to={`/patients/${id}/assign`}>
              <User className="mr-2 h-4 w-4" />
              Coordinator
            </Link>
          </Button>
        </div>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <CardTitle>Journey Progress</CardTitle>
              <CardDescription>
                {completedStages} of {journeyStages.length} stages completed
              </CardDescription>
            </div>
            <Badge variant="default" className="w-fit">
              {currentStage?.name || 'Completed'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={progressPercentage} className="h-3" />

          {/* Stage Timeline */}
          <div className="mt-6 relative">
            <div className="absolute top-5 left-0 right-0 h-0.5 bg-border" />
            <div className="relative flex justify-between">
              {journeyStages.map((stage, index) => (
                <div
                  key={stage.id}
                  className="flex flex-col items-center"
                  style={{ width: `${100 / journeyStages.length}%` }}
                >
                  <div
                    className={`relative z-10 flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                      stage.status === 'completed'
                        ? 'bg-primary border-primary text-primary-foreground'
                        : stage.status === 'current'
                        ? 'bg-primary/20 border-primary text-primary'
                        : 'bg-background border-border text-muted-foreground'
                    }`}
                  >
                    {stage.status === 'completed' ? (
                      <Check className="h-5 w-5" />
                    ) : (
                      <stage.icon className="h-5 w-5" />
                    )}
                  </div>
                  <span
                    className={`mt-2 text-xs text-center hidden sm:block ${
                      stage.status === 'current' ? 'font-medium text-primary' : 'text-muted-foreground'
                    }`}
                  >
                    {stage.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Patient Info & Current Stage */}
        <div className="lg:col-span-2 space-y-6">
          {/* Current Stage Details */}
          {currentStage && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <currentStage.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Current Stage: {currentStage.name}</CardTitle>
                    <CardDescription>
                      Started on {currentStage.date ? formatDate(currentStage.date) : 'N/A'}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <h4 className="font-medium mb-3">Available Actions</h4>
                <div className="flex flex-wrap gap-2">
                  {currentStage.actions.map((action, index) => (
                    <Button key={index} variant="outline" size="sm">
                      {action}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Communication History */}
          <Card>
            <CardHeader>
              <CardTitle>Communication History</CardTitle>
              <CardDescription>Messages between patient, coordinator, and hospital</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px] pr-4">
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-3 ${
                        msg.senderType === 'coordinator' ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <Avatar className="h-8 w-8 shrink-0">
                        <AvatarFallback
                          className={`text-xs ${
                            msg.senderType === 'patient'
                              ? 'bg-blue-100 text-blue-600'
                              : msg.senderType === 'coordinator'
                              ? 'bg-green-100 text-green-600'
                              : 'bg-purple-100 text-purple-600'
                          }`}
                        >
                          {getInitials(msg.sender)}
                        </AvatarFallback>
                      </Avatar>
                      <div
                        className={`flex-1 ${
                          msg.senderType === 'coordinator' ? 'text-right' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium">{msg.sender}</span>
                          <Badge variant="outline" className="text-xs">
                            {msg.senderType}
                          </Badge>
                        </div>
                        <div
                          className={`inline-block p-3 rounded-lg max-w-[80%] ${
                            msg.senderType === 'coordinator'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted'
                          }`}
                        >
                          <p className="text-sm">{msg.message}</p>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{msg.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <Separator className="my-4" />

              {/* Message Input */}
              <div className="flex gap-2">
                <Input
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <Button onClick={handleSendMessage}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Details & Documents */}
        <div className="space-y-6">
          {/* Patient Details */}
          <Card>
            <CardHeader>
              <CardTitle>Patient Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{patient.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{patient.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{patient.country}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Travel: {formatDate(patient.estimatedTravelDate)}</span>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium mb-2">Assigned Coordinator</h4>
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>{getInitials(patient.coordinator.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{patient.coordinator.name}</p>
                    <p className="text-xs text-muted-foreground">{patient.coordinator.email}</p>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium mb-2">Hospital</h4>
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-muted">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{patient.hospital.name}</p>
                    <p className="text-xs text-muted-foreground">{patient.hospital.location}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Documents Summary */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Documents</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to={`/patients/${id}/documents`}>View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {documents.slice(0, 5).map((doc) => {
                  const statusConfig = getDocumentStatusBadge(doc.status)
                  return (
                    <div key={doc.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {doc.status === 'verified' ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : doc.status === 'pending' ? (
                          <Clock className="h-4 w-4 text-yellow-500" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-red-500" />
                        )}
                        <span className="text-sm">{doc.name}</span>
                      </div>
                      <Badge variant={statusConfig.variant} className="text-xs">
                        {statusConfig.label}
                      </Badge>
                    </div>
                  )
                })}
              </div>

              {documents.some((d) => d.status === 'missing') && (
                <div className="mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <div className="flex items-center gap-2 text-destructive">
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      {documents.filter((d) => d.status === 'missing').length} documents missing
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
