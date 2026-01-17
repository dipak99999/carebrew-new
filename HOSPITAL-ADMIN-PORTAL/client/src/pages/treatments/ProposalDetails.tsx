import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Download,
  Send,
  Edit,
  User,
  Stethoscope,
  Calendar,
  DollarSign,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { cn, formatDate, formatCurrency, getInitials } from '@/lib/utils'

// Mock proposal data
const mockProposal = {
  id: 'PROP-001',
  patient: {
    id: 'PAT-001',
    name: 'John Smith',
    email: 'john.smith@email.com',
    phone: '+1 555-123-4567',
    nationality: 'USA',
  },
  doctor: {
    id: 'DOC-001',
    name: 'Dr. Sarah Chen',
    specialty: 'Cardiology',
  },
  treatment: 'Cardiac Bypass Surgery',
  description:
    'Triple coronary artery bypass grafting (CABG) procedure to improve blood flow to the heart. The surgery involves using a healthy blood vessel from another part of the body to create a detour around the blocked artery.',
  priority: 'high',
  status: 'pending_approval',
  createdAt: '2024-01-20',
  validUntil: '2024-02-20',
  estimatedDuration: 7,
  costBreakdown: {
    treatment: 40000,
    hospitalStay: 3500,
    medications: 1200,
    labTests: 300,
    total: 45000,
  },
  additionalServices: [
    { name: 'Private Room Upgrade', cost: 500 },
    { name: 'Airport Transfer', cost: 150 },
  ],
  timeline: [
    { date: '2024-01-20', event: 'Proposal Created', user: 'Admin User' },
    { date: '2024-01-21', event: 'Sent to Patient', user: 'Admin User' },
    { date: '2024-01-22', event: 'Patient Reviewed', user: 'John Smith' },
  ],
  notes: [
    { date: '2024-01-20', user: 'Dr. Sarah Chen', content: 'Patient is a good candidate for surgery. Pre-operative assessment completed.' },
    { date: '2024-01-21', user: 'Admin User', content: 'Travel arrangements discussed with patient. Prefers dates in early February.' },
  ],
}

const statusConfig = {
  pending_approval: { label: 'Pending Approval', className: 'bg-warning/15 text-warning', icon: Clock },
  in_review: { label: 'In Review', className: 'bg-info/15 text-info', icon: FileText },
  approved: { label: 'Approved', className: 'bg-success/15 text-success', icon: CheckCircle },
  rejected: { label: 'Rejected', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

const priorityConfig = {
  high: { label: 'High', className: 'bg-destructive/15 text-destructive' },
  medium: { label: 'Medium', className: 'bg-warning/15 text-warning' },
  low: { label: 'Low', className: 'bg-muted text-muted-foreground' },
}

export default function ProposalDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const StatusIcon = statusConfig[mockProposal.status as keyof typeof statusConfig].icon

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">Proposal {mockProposal.id}</h1>
            <Badge className={cn('gap-1', statusConfig[mockProposal.status as keyof typeof statusConfig].className)}>
              <StatusIcon className="h-3 w-3" />
              {statusConfig[mockProposal.status as keyof typeof statusConfig].label}
            </Badge>
            <Badge className={cn(priorityConfig[mockProposal.priority as keyof typeof priorityConfig].className)}>
              {priorityConfig[mockProposal.priority as keyof typeof priorityConfig].label} Priority
            </Badge>
          </div>
          <p className="text-muted-foreground">{mockProposal.treatment}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="outline">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button>
            <Send className="h-4 w-4 mr-2" />
            Send to Patient
          </Button>
        </div>
      </div>

      {/* Quick Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Patient</p>
                <p className="font-semibold">{mockProposal.patient.name}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-info/10">
                <Stethoscope className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Doctor</p>
                <p className="font-semibold">{mockProposal.doctor.name}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-warning/10">
                <Calendar className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Valid Until</p>
                <p className="font-semibold">{formatDate(mockProposal.validUntil)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <DollarSign className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Cost</p>
                <p className="font-semibold">{formatCurrency(mockProposal.costBreakdown.total)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="details" className="space-y-4">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="costs">Cost Breakdown</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="notes">Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Treatment Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Treatment Type</p>
                  <p className="font-medium">{mockProposal.treatment}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p className="text-sm">{mockProposal.description}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Estimated Duration</p>
                  <p className="font-medium">{mockProposal.estimatedDuration} days</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Patient Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>{getInitials(mockProposal.patient.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{mockProposal.patient.name}</p>
                    <p className="text-sm text-muted-foreground">{mockProposal.patient.id}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="text-sm">{mockProposal.patient.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="text-sm">{mockProposal.patient.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Nationality</p>
                    <p className="text-sm">{mockProposal.patient.nationality}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="costs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cost Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b">
                  <span>Treatment & Surgery</span>
                  <span className="font-medium">{formatCurrency(mockProposal.costBreakdown.treatment)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span>Hospital Stay ({mockProposal.estimatedDuration} days)</span>
                  <span className="font-medium">{formatCurrency(mockProposal.costBreakdown.hospitalStay)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span>Medications</span>
                  <span className="font-medium">{formatCurrency(mockProposal.costBreakdown.medications)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span>Lab Tests & Diagnostics</span>
                  <span className="font-medium">{formatCurrency(mockProposal.costBreakdown.labTests)}</span>
                </div>

                {mockProposal.additionalServices.length > 0 && (
                  <>
                    <div className="pt-2">
                      <p className="font-medium text-muted-foreground">Additional Services</p>
                    </div>
                    {mockProposal.additionalServices.map((service, index) => (
                      <div key={index} className="flex justify-between py-2 border-b">
                        <span>{service.name}</span>
                        <span className="font-medium">{formatCurrency(service.cost)}</span>
                      </div>
                    ))}
                  </>
                )}

                <div className="flex justify-between py-4 text-lg font-semibold">
                  <span>Total Estimate</span>
                  <span className="text-primary">
                    {formatCurrency(
                      mockProposal.costBreakdown.total +
                        mockProposal.additionalServices.reduce((sum, s) => sum + s.cost, 0)
                    )}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Proposal Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                {mockProposal.timeline.map((event, index) => (
                  <div key={index} className="flex gap-4 pb-6 last:pb-0">
                    <div className="relative flex flex-col items-center">
                      <div className="h-3 w-3 rounded-full bg-primary"></div>
                      {index < mockProposal.timeline.length - 1 && (
                        <div className="absolute top-3 w-px h-full bg-border"></div>
                      )}
                    </div>
                    <div className="flex-1 pb-2">
                      <p className="font-medium">{event.event}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(event.date)} • {event.user}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notes & Comments</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                {mockProposal.notes.map((note, index) => (
                  <div key={index} className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs">{getInitials(note.user)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium text-sm">{note.user}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(note.date)}</span>
                    </div>
                    <p className="text-sm">{note.content}</p>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t">
                <Textarea placeholder="Add a note..." rows={3} className="mb-2" />
                <Button>Add Note</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Actions */}
      {mockProposal.status === 'pending_approval' && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Approval Actions</p>
                <p className="text-sm text-muted-foreground">
                  Review and take action on this proposal
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="text-destructive border-destructive hover:bg-destructive/10">
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject
                </Button>
                <Button className="bg-success hover:bg-success/90">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
