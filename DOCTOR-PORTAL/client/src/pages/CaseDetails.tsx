import { useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { cn, formatDate, formatDateTime, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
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
  Loader2,
  Mail,
} from 'lucide-react'
import { useCase, useCaseTimeline, useAssignCase, useUpdateCaseStatus } from '@/hooks/useCases'
import { toast } from 'sonner'

const statusConfig: Record<string, { label: string; color: string }> = {
  new: { label: 'New Request', color: 'info' },
  under_review: { label: 'Under Review', color: 'warning' },
  in_progress: { label: 'In Progress', color: 'success' },
  completed: { label: 'Completed', color: 'secondary' },
  on_hold: { label: 'On Hold', color: 'destructive' },
  cancelled: { label: 'Cancelled', color: 'destructive' },
}

const urgencyConfig: Record<string, { label: string; color: string }> = {
  high: { label: 'High Priority', color: 'destructive' },
  medium: { label: 'Medium Priority', color: 'warning' },
  low: { label: 'Low Priority', color: 'secondary' },
}

export default function CaseDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [note, setNote] = useState('')

  // Fetch case data
  const { data: caseData, isLoading, error } = useCase(id || '')
  const { data: timelineData, isLoading: timelineLoading } = useCaseTimeline(id || '')

  // Mutations
  const assignMutation = useAssignCase()
  const updateStatusMutation = useUpdateCaseStatus()

  const caseDetails = caseData?.data || caseData
  const timeline = timelineData?.data || timelineData || []
  const records = caseDetails?.records || []

  const handleAssignCase = async () => {
    if (!id) return
    try {
      await assignMutation.mutateAsync(id)
    } catch (error) {
      console.error('Failed to assign case:', error)
    }
  }

  const handleStatusChange = async (status: string) => {
    if (!id) return
    try {
      await updateStatusMutation.mutateAsync({ id, status })
    } catch (error) {
      console.error('Failed to update status:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !caseDetails) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h3 className="text-lg font-semibold mb-2">Case not found</h3>
        <p className="text-muted-foreground mb-4">The case you're looking for doesn't exist or has been removed.</p>
        <Button asChild>
          <Link to="/cases">Back to Cases</Link>
        </Button>
      </div>
    )
  }

  const status = statusConfig[caseDetails.status] || statusConfig.new
  const urgency = urgencyConfig[caseDetails.urgency] || urgencyConfig.medium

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
            <h1 className="text-2xl font-bold">{caseDetails.patientName}</h1>
            <Badge variant={urgency.color as any}>{urgency.label}</Badge>
            <Badge variant={status.color as any} className="gap-1">
              <CheckCircle className="h-3 w-3" />
              {status.label}
            </Badge>
          </div>
          <p className="text-muted-foreground">{caseDetails.caseTitle || caseDetails.chiefComplaint}</p>
        </div>
        <div className="flex gap-2">
          {!caseDetails.doctorId && (
            <Button
              variant="outline"
              onClick={handleAssignCase}
              disabled={assignMutation.isPending}
            >
              {assignMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <User className="h-4 w-4 mr-2" />
              )}
              Assign to Me
            </Button>
          )}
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
                <Badge variant="secondary" className="ml-2 h-5 px-1.5">{records.length}</Badge>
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
                <p className="text-muted-foreground">{caseDetails.chiefComplaint || 'No chief complaint provided'}</p>
              </div>

              {/* Medical History */}
              {caseDetails.medicalHistory && (
                <div className="card-dashboard p-6">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Heart className="h-5 w-5 text-primary" />
                    Medical History
                  </h3>
                  <ul className="space-y-2">
                    {(Array.isArray(caseDetails.medicalHistory)
                      ? caseDetails.medicalHistory
                      : [caseDetails.medicalHistory]
                    ).map((item: string, index: number) => (
                      <li key={index} className="flex items-center gap-2 text-muted-foreground">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Allergies */}
              {caseDetails.allergies && caseDetails.allergies.length > 0 && (
                <div className="card-dashboard p-6">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    Allergies
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {caseDetails.allergies.map((allergy: string, index: number) => (
                      <Badge key={index} variant="destructive">{allergy}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Current Medications */}
              {caseDetails.currentMedications && caseDetails.currentMedications.length > 0 && (
                <div className="card-dashboard p-6">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Pill className="h-5 w-5 text-primary" />
                    Current Medications
                  </h3>
                  <div className="space-y-2">
                    {caseDetails.currentMedications.map((med: any, index: number) => (
                      <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
                        <span className="font-medium">{med.name || med}</span>
                        {med.dosage && <span className="text-muted-foreground">{med.dosage}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="records" className="mt-6">
              <div className="card-dashboard divide-y">
                {records.length === 0 ? (
                  <div className="p-12 text-center">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold mb-2">No records yet</h3>
                    <p className="text-muted-foreground">Medical records will appear here once uploaded</p>
                  </div>
                ) : (
                  records.map((record: any) => (
                    <div key={record.id} className="flex items-center gap-4 p-4">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{record.name || record.fileName}</h4>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span>{record.type || record.recordType}</span>
                          <span>{formatDate(record.createdAt || record.date)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {record.verified && (
                          <Badge variant="success" className="gap-1">
                            <Shield className="h-3 w-3" />
                            Verified
                          </Badge>
                        )}
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="timeline" className="mt-6">
              <div className="card-dashboard p-6">
                {timelineLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : timeline.length === 0 ? (
                  <div className="text-center py-12">
                    <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold mb-2">No activity yet</h3>
                    <p className="text-muted-foreground">Timeline events will appear here</p>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
                    <div className="space-y-6">
                      {timeline.map((event: any, index: number) => (
                        <div key={event.id || index} className="flex gap-4 relative">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 z-10">
                            <Activity className="h-4 w-4 text-primary" />
                          </div>
                          <div className="flex-1 pt-1">
                            <p className="font-medium">{event.event || event.description}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatDateTime(event.createdAt || event.date)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="notes" className="mt-6">
              <div className="card-dashboard p-6">
                <h3 className="font-semibold mb-4">Add Clinical Note</h3>
                <Textarea
                  placeholder="Enter clinical notes..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={4}
                  className="mb-4"
                />
                <Button disabled={!note.trim()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Note
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Patient Info */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-4">Patient Information</h3>
            <div className="flex items-center gap-3 mb-4">
              <Avatar className="h-12 w-12">
                <AvatarFallback>
                  {caseDetails.patientName?.split(' ').map((n: string) => n[0]).join('') || 'PT'}
                </AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-medium">{caseDetails.patientName}</h4>
                <p className="text-sm text-muted-foreground">
                  {caseDetails.patientAge ? `${caseDetails.patientAge} years old` : 'Age not specified'}
                  {caseDetails.patientGender && ` • ${caseDetails.patientGender}`}
                </p>
              </div>
            </div>
            <div className="space-y-3 text-sm">
              {caseDetails.patientEmail && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <span>{caseDetails.patientEmail}</span>
                </div>
              )}
              {caseDetails.patientPhone && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  <span>{caseDetails.patientPhone}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-muted-foreground">
                <Globe className="h-4 w-4" />
                <span>{caseDetails.patientCountry || 'Country not specified'}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>Case opened {formatDate(caseDetails.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Case Status */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-4">Case Status</h3>
            <Select
              value={caseDetails.status}
              onValueChange={handleStatusChange}
              disabled={updateStatusMutation.isPending}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new">New Request</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="on_hold">On Hold</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Quick Actions */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to={`/treatments/create?case=${id}`}>
                  <ClipboardList className="h-4 w-4 mr-2" />
                  Create Treatment Plan
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="h-4 w-4 mr-2" />
                Schedule Appointment
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <FileText className="h-4 w-4 mr-2" />
                Request Documents
              </Button>
            </div>
          </div>

          {/* Consent Status */}
          <div className="card-dashboard p-6">
            <h3 className="font-semibold mb-4">Consent Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Treatment Consent</span>
                {caseDetails.consentGiven ? (
                  <Badge variant="success" className="gap-1">
                    <CheckCircle className="h-3 w-3" />
                    Granted
                  </Badge>
                ) : (
                  <Badge variant="warning" className="gap-1">
                    <Clock className="h-3 w-3" />
                    Pending
                  </Badge>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Data Processing</span>
                {caseDetails.dataProcessingConsent ? (
                  <Badge variant="success" className="gap-1">
                    <CheckCircle className="h-3 w-3" />
                    Granted
                  </Badge>
                ) : (
                  <Badge variant="warning" className="gap-1">
                    <Clock className="h-3 w-3" />
                    Pending
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
