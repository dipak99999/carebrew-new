import { useState } from 'react'
import { useBroadcastMessage } from "@/hooks/useMessages";
import { toast } from "sonner";
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Send,
  Users,
  Filter,
  Search,
  Calendar,
  Clock,
  FileText,
  Eye,
  History,
  CheckCircle2,
  AlertCircle,
  Building2,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
  email: string
  phone: string
  treatment: string
  hospital: string
  status: 'inquiry' | 'documents' | 'proposal' | 'confirmed' | 'travelling' | 'treatment' | 'recovery' | 'completed'
  country: string
}

interface MessageTemplate {
  id: string
  name: string
  content: string
  category: 'travel' | 'treatment' | 'documents' | 'general' | 'followup'
}

interface BroadcastHistory {
  id: string
  subject: string
  recipients: number
  sentAt: string
  status: 'sent' | 'scheduled' | 'draft'
  openRate?: number
}

// Mock data
const mockPatients: Patient[] = [
  {
    id: '1',
    name: 'Ahmed Al-Rashid',
    email: 'ahmed.rashid@email.com',
    phone: '+971 50 123 4567',
    treatment: 'Cardiac Surgery',
    hospital: 'Apollo Hospitals',
    status: 'travelling',
    country: 'UAE',
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@email.com',
    phone: '+1 555 123 4567',
    treatment: 'Knee Replacement',
    hospital: 'Max Healthcare',
    status: 'documents',
    country: 'USA',
  },
  {
    id: '3',
    name: 'Mohammed Ali',
    email: 'mohammed.ali@email.com',
    phone: '+966 50 987 6543',
    treatment: 'Spine Surgery',
    hospital: 'Medanta',
    status: 'proposal',
    country: 'Saudi Arabia',
  },
  {
    id: '4',
    name: 'Elena Petrova',
    email: 'elena.petrova@email.com',
    phone: '+7 495 123 4567',
    treatment: 'IVF Treatment',
    hospital: 'Fortis Healthcare',
    status: 'confirmed',
    country: 'Russia',
  },
  {
    id: '5',
    name: 'David Chen',
    email: 'david.chen@email.com',
    phone: '+86 10 1234 5678',
    treatment: 'Liver Transplant',
    hospital: 'Apollo Hospitals',
    status: 'inquiry',
    country: 'China',
  },
  {
    id: '6',
    name: 'Maria Garcia',
    email: 'maria.garcia@email.com',
    phone: '+34 91 123 4567',
    treatment: 'Hip Replacement',
    hospital: 'Max Healthcare',
    status: 'treatment',
    country: 'Spain',
  },
  {
    id: '7',
    name: 'John Smith',
    email: 'john.smith@email.com',
    phone: '+44 20 7123 4567',
    treatment: 'Heart Valve Replacement',
    hospital: 'Fortis Healthcare',
    status: 'recovery',
    country: 'UK',
  },
  {
    id: '8',
    name: 'Fatima Hassan',
    email: 'fatima.hassan@email.com',
    phone: '+20 2 1234 5678',
    treatment: 'Bariatric Surgery',
    hospital: 'Medanta',
    status: 'completed',
    country: 'Egypt',
  },
]

const mockTemplates: MessageTemplate[] = [
  {
    id: '1',
    name: 'Travel Update',
    category: 'travel',
    content: `Dear {patient_name},

We hope this message finds you well. We wanted to provide you with an important update regarding your upcoming travel to India for your medical treatment.

Your travel arrangements are being finalized, and we will share the complete itinerary with you shortly. Please ensure all your travel documents are ready.

If you have any questions, please don't hesitate to reach out to us.

Best regards,
CareBrew Medical Tourism Team`,
  },
  {
    id: '2',
    name: 'Document Reminder',
    category: 'documents',
    content: `Dear {patient_name},

This is a friendly reminder to submit your pending medical documents for your {treatment} procedure at {hospital}.

Required documents:
- Recent medical reports
- Passport copy
- Previous treatment records

Please upload these documents at your earliest convenience to avoid any delays in your treatment planning.

Best regards,
CareBrew Medical Tourism Team`,
  },
  {
    id: '3',
    name: 'Treatment Confirmation',
    category: 'treatment',
    content: `Dear {patient_name},

Great news! Your {treatment} at {hospital} has been confirmed.

Treatment Details:
- Procedure: {treatment}
- Hospital: {hospital}
- Date: [To be confirmed]

Our team will be in touch shortly with the complete schedule and pre-treatment instructions.

Best regards,
CareBrew Medical Tourism Team`,
  },
  {
    id: '4',
    name: 'General Update',
    category: 'general',
    content: `Dear {patient_name},

We wanted to reach out and provide you with an update on your medical tourism journey with CareBrew.

[Your message here]

If you have any questions or need assistance, please don't hesitate to contact us.

Best regards,
CareBrew Medical Tourism Team`,
  },
  {
    id: '5',
    name: 'Follow-up Care',
    category: 'followup',
    content: `Dear {patient_name},

We hope you're recovering well after your {treatment} at {hospital}.

As part of our commitment to your complete care, we'd like to check in on your progress. Please let us know:
- How are you feeling?
- Are you following the prescribed medication schedule?
- Do you have any concerns or questions?

Your health and satisfaction are our top priorities.

Best regards,
CareBrew Medical Tourism Team`,
  },
]

const mockBroadcastHistory: BroadcastHistory[] = [
  {
    id: '1',
    subject: 'Holiday Season Travel Advisory',
    recipients: 45,
    sentAt: '2024-01-15 10:30 AM',
    status: 'sent',
    openRate: 78,
  },
  {
    id: '2',
    subject: 'New Partner Hospital Announcement',
    recipients: 120,
    sentAt: '2024-01-12 02:00 PM',
    status: 'sent',
    openRate: 65,
  },
  {
    id: '3',
    subject: 'Document Submission Reminder',
    recipients: 15,
    sentAt: '2024-01-18 09:00 AM',
    status: 'scheduled',
  },
  {
    id: '4',
    subject: 'Visa Process Update',
    recipients: 8,
    sentAt: '2024-01-10 11:15 AM',
    status: 'sent',
    openRate: 100,
  },
  {
    id: '5',
    subject: 'Treatment Success Stories',
    recipients: 0,
    sentAt: 'Draft',
    status: 'draft',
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

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    inquiry: 'Inquiry',
    documents: 'Documents',
    proposal: 'Proposal',
    confirmed: 'Confirmed',
    travelling: 'Travelling',
    treatment: 'Treatment',
    recovery: 'Recovery',
    completed: 'Completed',
  }
  return labels[status] || status
}

function getStatusBadgeVariant(status: string): 'default' | 'secondary' | 'success' | 'warning' | 'destructive' {
  const variants: Record<string, 'default' | 'secondary' | 'success' | 'warning' | 'destructive'> = {
    inquiry: 'secondary',
    documents: 'warning',
    proposal: 'default',
    confirmed: 'success',
    travelling: 'default',
    treatment: 'default',
    recovery: 'success',
    completed: 'success',
  }
  return variants[status] || 'secondary'
}

export default function Broadcast() {
  const [selectedPatients, setSelectedPatients] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterHospital, setFilterHospital] = useState<string>('all')
  const [filterTreatment, setFilterTreatment] = useState<string>('all')
  const [selectedTemplate, setSelectedTemplate] = useState<string>('')
  const [messageContent, setMessageContent] = useState('')
  const [messageSubject, setMessageSubject] = useState('')
  const [scheduleDate, setScheduleDate] = useState('')
  const [scheduleTime, setScheduleTime] = useState('')
  const [isScheduled, setIsScheduled] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('compose')
  const [showFilters, setShowFilters] = useState(false)

  // Get unique values for filters
  const hospitals = [...new Set(mockPatients.map((p) => p.hospital))]
  const treatments = [...new Set(mockPatients.map((p) => p.treatment))]
  const statuses = [...new Set(mockPatients.map((p) => p.status))]

  // Filter patients
  const filteredPatients = mockPatients.filter((patient) => {
    if (searchQuery && !patient.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false
    }
    if (filterStatus !== 'all' && patient.status !== filterStatus) return false
    if (filterHospital !== 'all' && patient.hospital !== filterHospital) return false
    if (filterTreatment !== 'all' && patient.treatment !== filterTreatment) return false
    return true
  })

  // Handle select all
  const handleSelectAll = () => {
    if (selectedPatients.length === filteredPatients.length) {
      setSelectedPatients([])
    } else {
      setSelectedPatients(filteredPatients.map((p) => p.id))
    }
  }

  // Handle individual selection
  const handleSelectPatient = (patientId: string) => {
    if (selectedPatients.includes(patientId)) {
      setSelectedPatients(selectedPatients.filter((id) => id !== patientId))
    } else {
      setSelectedPatients([...selectedPatients, patientId])
    }
  }

  // Handle template selection
  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId)
    const template = mockTemplates.find((t) => t.id === templateId)
    if (template) {
      setMessageContent(template.content)
      setMessageSubject(template.name)
    }
  }

  // Get preview content with replaced placeholders
  const getPreviewContent = (patientName: string) => {
    const patient = mockPatients.find((p) => p.name === patientName)
    if (!patient) return messageContent

    return messageContent
      .replace(/{patient_name}/g, patient.name)
      .replace(/{treatment}/g, patient.treatment)
      .replace(/{hospital}/g, patient.hospital)
  }

  // Handle send
  const handleSend = () => {
    // In real app, this would call API
    console.log('Sending broadcast:', {
      recipients: selectedPatients,
      subject: messageSubject,
      content: messageContent,
      scheduled: isScheduled ? { date: scheduleDate, time: scheduleTime } : null,
    })
    alert(`Broadcast ${isScheduled ? 'scheduled' : 'sent'} to ${selectedPatients.length} recipients!`)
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
          <h1 className="text-3xl font-bold tracking-tight">Broadcast Messages</h1>
          <p className="text-muted-foreground mt-1">
            Send updates to multiple patients at once
          </p>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="compose">
            <Send className="h-4 w-4 mr-2" />
            Compose
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="h-4 w-4 mr-2" />
            Send History
          </TabsTrigger>
        </TabsList>

        {/* Compose Tab */}
        <TabsContent value="compose" className="mt-6">
          <div className="grid grid-cols-12 gap-6">
            {/* Recipient Selection */}
            <Card className="col-span-5">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Select Recipients</CardTitle>
                    <CardDescription>
                      {selectedPatients.length} of {filteredPatients.length} selected
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Filters
                    {showFilters ? (
                      <ChevronUp className="h-4 w-4 ml-2" />
                    ) : (
                      <ChevronDown className="h-4 w-4 ml-2" />
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search patients..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* Filters */}
                {showFilters && (
                  <div className="grid grid-cols-3 gap-2 p-3 bg-muted/50 rounded-lg">
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        {statuses.map((status) => (
                          <SelectItem key={status} value={status}>
                            {getStatusLabel(status)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={filterHospital} onValueChange={setFilterHospital}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Hospital" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Hospitals</SelectItem>
                        {hospitals.map((hospital) => (
                          <SelectItem key={hospital} value={hospital}>
                            {hospital}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={filterTreatment} onValueChange={setFilterTreatment}>
                      <SelectTrigger className="h-9">
                        <SelectValue placeholder="Treatment" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Treatments</SelectItem>
                        {treatments.map((treatment) => (
                          <SelectItem key={treatment} value={treatment}>
                            {treatment}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Select All */}
                <div className="flex items-center gap-2 py-2 border-b">
                  <Checkbox
                    checked={
                      filteredPatients.length > 0 &&
                      selectedPatients.length === filteredPatients.length
                    }
                    onCheckedChange={handleSelectAll}
                  />
                  <span className="text-sm font-medium">Select All</span>
                  <Badge variant="secondary" className="ml-auto">
                    {filteredPatients.length} patients
                  </Badge>
                </div>

                {/* Patient List */}
                <ScrollArea className="h-[400px]">
                  <div className="space-y-1">
                    {filteredPatients.map((patient) => (
                      <div
                        key={patient.id}
                        className={`flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer ${
                          selectedPatients.includes(patient.id) ? 'bg-muted' : ''
                        }`}
                        onClick={() => handleSelectPatient(patient.id)}
                      >
                        <Checkbox
                          checked={selectedPatients.includes(patient.id)}
                          onCheckedChange={() => handleSelectPatient(patient.id)}
                        />
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={patient.avatar} alt={patient.name} />
                          <AvatarFallback className="bg-blue-100 text-blue-700 text-xs">
                            {getInitials(patient.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{patient.name}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {patient.treatment}
                          </p>
                        </div>
                        <Badge variant={getStatusBadgeVariant(patient.status)} className="text-xs">
                          {getStatusLabel(patient.status)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Message Composer */}
            <Card className="col-span-7">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Compose Message</CardTitle>
                  <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
                    <SelectTrigger className="w-[200px]">
                      <Sparkles className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Use Template" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockTemplates.map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Subject */}
                <div>
                  <label className="text-sm font-medium">Subject</label>
                  <Input
                    value={messageSubject}
                    onChange={(e) => setMessageSubject(e.target.value)}
                    placeholder="Enter message subject..."
                    className="mt-1.5"
                  />
                </div>

                {/* Message Content */}
                <div>
                  <label className="text-sm font-medium">Message</label>
                  <textarea
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    placeholder="Type your message here..."
                    className="mt-1.5 w-full h-[250px] px-3 py-2 text-sm rounded-lg border border-input bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Use placeholders: {'{patient_name}'}, {'{treatment}'}, {'{hospital}'} for personalization
                  </p>
                </div>

                {/* Schedule Option */}
                <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={isScheduled}
                      onCheckedChange={(checked) => setIsScheduled(checked as boolean)}
                    />
                    <label className="text-sm font-medium">Schedule for later</label>
                  </div>
                  {isScheduled && (
                    <>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <Input
                          type="date"
                          value={scheduleDate}
                          onChange={(e) => setScheduleDate(e.target.value)}
                          className="w-[150px] h-9"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <Input
                          type="time"
                          value={scheduleTime}
                          onChange={(e) => setScheduleTime(e.target.value)}
                          className="w-[120px] h-9"
                        />
                      </div>
                    </>
                  )}
                </div>

                <Separator />

                {/* Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>
                      {selectedPatients.length} recipient{selectedPatients.length !== 1 ? 's' : ''}{' '}
                      selected
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          disabled={!messageContent || selectedPatients.length === 0}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Preview
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Message Preview</DialogTitle>
                          <DialogDescription>
                            Preview how your message will appear to recipients
                          </DialogDescription>
                        </DialogHeader>
                        <div className="py-4">
                          <div className="mb-4">
                            <label className="text-sm font-medium">Preview as:</label>
                            <Select defaultValue={selectedPatients[0] || mockPatients[0].id}>
                              <SelectTrigger className="w-[250px] mt-1.5">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {mockPatients
                                  .filter((p) => selectedPatients.includes(p.id))
                                  .map((patient) => (
                                    <SelectItem key={patient.id} value={patient.id}>
                                      {patient.name}
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="p-4 bg-muted rounded-lg">
                            <h4 className="font-semibold mb-2">{messageSubject}</h4>
                            <p className="text-sm whitespace-pre-wrap">
                              {getPreviewContent(
                                mockPatients.find((p) => p.id === selectedPatients[0])?.name ||
                                  mockPatients[0].name
                              )}
                            </p>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setPreviewOpen(false)}>
                            Close
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>

                    <Button
                      onClick={handleSend}
                      disabled={!messageContent || !messageSubject || selectedPatients.length === 0}
                    >
                      {isScheduled ? (
                        <>
                          <Calendar className="h-4 w-4 mr-2" />
                          Schedule Send
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Send Now
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Send History</CardTitle>
              <CardDescription>
                View all your previously sent and scheduled broadcasts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockBroadcastHistory.map((broadcast) => (
                  <div
                    key={broadcast.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`p-2 rounded-lg ${
                          broadcast.status === 'sent'
                            ? 'bg-green-100 text-green-700'
                            : broadcast.status === 'scheduled'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {broadcast.status === 'sent' ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : broadcast.status === 'scheduled' ? (
                          <Clock className="h-5 w-5" />
                        ) : (
                          <FileText className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <h4 className="font-medium">{broadcast.subject}</h4>
                        <p className="text-sm text-muted-foreground">
                          {broadcast.status === 'draft'
                            ? 'Not sent yet'
                            : `${broadcast.recipients} recipients - ${broadcast.sentAt}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {broadcast.status === 'sent' && broadcast.openRate !== undefined && (
                        <div className="text-right">
                          <p className="text-sm font-medium">{broadcast.openRate}%</p>
                          <p className="text-xs text-muted-foreground">Open Rate</p>
                        </div>
                      )}
                      <Badge
                        variant={
                          broadcast.status === 'sent'
                            ? 'success'
                            : broadcast.status === 'scheduled'
                            ? 'default'
                            : 'secondary'
                        }
                      >
                        {broadcast.status.charAt(0).toUpperCase() + broadcast.status.slice(1)}
                      </Badge>
                      <Button variant="ghost" size="sm">
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
