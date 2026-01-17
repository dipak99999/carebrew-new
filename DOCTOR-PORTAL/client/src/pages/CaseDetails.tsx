import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { cn, formatDate, formatDateTime, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  ArrowLeft,
  User,
  Globe,
  Calendar,
  Clock,
  FileText,
  MessageSquare,
  Video,
  Phone,
  Shield,
  CheckCircle,
  AlertCircle,
  Download,
  Eye,
  Plus,
  Send,
  ClipboardList,
  Activity,
  Heart,
  Pill,
  AlertTriangle,
} from 'lucide-react'

const mockCase = {
  id: '1',
  patientName: 'John Smith',
  email: 'john.smith@email.com',
  phone: '+1 (555) 123-4567',
  country: 'United States',
  dateOfBirth: '1985-06-15',
  gender: 'Male',
  procedure: 'Cardiac Bypass Surgery',
  status: 'active',
  urgency: 'high',
  createdAt: '2024-01-10',
  lastActivity: '2024-01-16T14:30:00',
  chiefComplaint: 'Chest pain and shortness of breath during physical activity. History of coronary artery disease.',
  medicalHistory: [
    'Coronary Artery Disease (diagnosed 2023)',
    'Type 2 Diabetes (diagnosed 2020)',
    'Hypertension (diagnosed 2018)',
  ],
  allergies: ['Penicillin (Severe)', 'Shellfish (Moderate)'],
  currentMedications: [
    { name: 'Aspirin', dosage: '75mg daily' },
    { name: 'Atorvastatin', dosage: '20mg daily' },
    { name: 'Metformin', dosage: '500mg twice daily' },
  ],
}

const mockRecords = [
  { id: '1', name: 'Echocardiogram Report', type: 'Diagnostic', date: '2024-01-08', verified: true },
  { id: '2', name: 'Blood Test Results', type: 'Lab Report', date: '2024-01-05', verified: true },
  { id: '3', name: 'Cardiac Catheterization', type: 'Procedure', date: '2024-01-03', verified: true },
  { id: '4', name: 'Chest X-Ray', type: 'Imaging', date: '2024-01-02', verified: false },
]

const mockTimeline = [
  { id: '1', event: 'Patient submitted treatment request', date: '2024-01-10T09:00:00', type: 'request' },
  { id: '2', event: 'Medical records received and verified', date: '2024-01-10T14:30:00', type: 'records' },
  { id: '3', event: 'Initial assessment completed', date: '2024-01-11T10:00:00', type: 'assessment' },
  { id: '4', event: 'Video consultation conducted', date: '2024-01-12T11:00:00', type: 'consultation' },
  { id: '5', event: 'Treatment proposal sent', date: '2024-01-13T09:00:00', type: 'proposal' },
  { id: '6', event: 'Patient approved treatment plan', date: '2024-01-14T15:00:00', type: 'approval' },
  { id: '7', event: 'Surgery scheduled for Feb 15, 2024', date: '2024-01-15T10:00:00', type: 'schedule' },
]

export default function CaseDetails() {
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState('overview')
  const [note, setNote] = useState('')

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/cases">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{mockCase.patientName}</h1>
            <Badge variant="destructive">High Priority</Badge>
            <Badge variant="success" className="gap-1">
              <CheckCircle className="h-3 w-3" />
              Active Case
            </Badge>
          </div>
          <p className="text-muted-foreground">{mockCase.procedure}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to={`/messages?patient=${id}`}>
              <MessageSquare className="h-4 w-4 mr-2" />
              Message
            </Link>
          </Button>
          <Button variant="outline">
            <Video className="h-4 w-4 mr-2" />
            Video Call
          </Button>
          <Button asChild>
            <Link to={`/treatments/create?case=${id}`}>
              <ClipboardList className="h-4 w-4 mr-2" />
              Create Proposal
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="records">
                Records
                <Badge variant="secondary" className="ml-2 h-5 px-1.5">{mockRecords.length}</Badge>
              </TabsTrigger>
              <TabsTrigger value="timeline">Timeline</TabsTrigger>
              <TabsTrigger value="notes">Clinical Notes</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6 mt-6">
              {/* Chief Complaint */}
              <div className="card-dashboard p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Chief Complaint
                </h3>
                <p className="text-muted-foreground">{mockCase.chiefComplaint}</p>
              </div>

              {/* Medical History */}
              <div className="card-dashboard p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Heart className="h-5 w-5 text-primary" />
                  Medical History
                </h3>
                <ul className="space-y-2">
                  {mockCase.medicalHistory.map((condition, i) => (
                    <li key={i} className="flex items-center gap-2 text-muted-foreground">
                      <CheckCircle className="h-4 w-4 text-warning" />
                      {condition}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Allergies */}
              <div className="card-dashboard p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  Allergies
                </h3>
                <div className="flex flex-wrap gap-2">
                  {mockCase.allergies.map((allergy, i) => (
                    <Badge key={i} variant="destructive">
                      {allergy}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Current Medications */}
              <div className="card-dashboard p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Pill className="h-5 w-5 text-primary" />
                  Current Medications
                </h3>
                <div className="space-y-2">
                  {mockCase.currentMedications.map((med, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                      <span className="font-medium">{med.name}</span>
                      <span className="text-sm text-muted-foreground">{med.dosage}</span>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="records" className="space-y-4 mt-6">
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">
                  {mockRecords.length} records shared by patient
                </p>
                <Button variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Request More Records
                </Button>
              </div>
              {mockRecords.map((record) => (
                <div key={record.id} className="card-dashboard p-4">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{record.name}</h4>
                        {record.verified && (
                          <Badge variant="verified" className="gap-1">
                            <Shield className="h-3 w-3" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {record.type} &bull; {formatDate(record.date)}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="timeline" className="mt-6">
              <div className="card-dashboard p-6">
                <div className="relative">
                  {mockTimeline.map((event, index) => (
                    <div key={event.id} className="flex gap-4 pb-6 last:pb-0">
                      <div className="relative flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-primary" />
                        {index < mockTimeline.length - 1 && (
                          <div className="w-0.5 flex-1 bg-border mt-2" />
                        )}
                      </div>
                      <div className="flex-1 pb-2">
                        <p className="font-medium">{event.event}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDateTime(event.date)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="notes" className="space-y-4 mt-6">
              <div className="card-dashboard p-6">
                <h3 className="font-semibold mb-3">Add Clinical Note</h3>
                <Textarea
                  placeholder="Write your clinical notes here..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={4}
                />
                <div className="flex justify-end mt-3">
                  <Button disabled={!note.trim()}>
                    <Send className="h-4 w-4 mr-2" />
                    Save Note
                  </Button>
                </div>
              </div>

              {/* Previous Notes */}
              <div className="card-dashboard p-6">
                <h3 className="font-semibold mb-4">Previous Notes</h3>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Post-Consultation Assessment</span>
                      <span className="text-sm text-muted-foreground">Jan 12, 2024</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Patient presents with typical angina symptoms. ECG shows ST depression in leads V4-V6.
                      Recommend proceeding with planned CABG surgery. Pre-op clearance obtained.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">Initial Assessment</span>
                      <span className="text-sm text-muted-foreground">Jan 11, 2024</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Reviewed medical records. Triple vessel disease confirmed by catheterization.
                      Good candidate for surgical intervention based on cardiac function.
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Patient Info Card */}
          <div className="card-dashboard p-6">
            <div className="flex items-center gap-4 mb-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="text-lg">JS</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold">{mockCase.patientName}</h3>
                <p className="text-sm text-muted-foreground">
                  {mockCase.gender}, {new Date().getFullYear() - new Date(mockCase.dateOfBirth).getFullYear()} years
                </p>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <span>{mockCase.country}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>DOB: {formatDate(mockCase.dateOfBirth)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{mockCase.phone}</span>
              </div>
            </div>
          </div>

          {/* Consent Status */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Consent Status
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 rounded-lg bg-success/10">
                <span className="text-sm">Medical Records</span>
                <Badge variant="success">Granted</Badge>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-success/10">
                <span className="text-sm">Lab Reports</span>
                <Badge variant="success">Granted</Badge>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-warning/10">
                <span className="text-sm">Imaging (DICOM)</span>
                <Badge variant="warning">Pending</Badge>
              </div>
            </div>
            <Button variant="outline" className="w-full mt-4" size="sm">
              Request Additional Access
            </Button>
          </div>

          {/* Quick Actions */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to={`/treatments/create?case=${id}`}>
                  <ClipboardList className="h-4 w-4 mr-2" />
                  Create Treatment Plan
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Video className="h-4 w-4 mr-2" />
                Schedule Consultation
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <FileText className="h-4 w-4 mr-2" />
                Request Records
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
