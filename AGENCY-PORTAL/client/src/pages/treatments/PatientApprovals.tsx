import { useState } from 'react'
import {
  Search,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MessageSquare,
  Bell,
  ExternalLink,
  User,
  Building2,
  Calendar,
  DollarSign
} from 'lucide-react'
import { useTreatments } from '@/hooks/useTreatments'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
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
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'

// Types
type DecisionStatus = 'pending' | 'approved' | 'rejected' | 'expired'

interface PatientApproval {
  id: string
  proposalId: string
  requestId: string
  patient: {
    id: string
    name: string
    email: string
    phone: string
    country: string
  }
  hospital: string
  treatment: string
  treatmentCategory: string
  cost: number
  currency: string
  duration: string
  doctor: string
  status: DecisionStatus
  sentDate: string
  responseDate: string | null
  expiryDate: string
  remindersSent: number
  lastReminderDate: string | null
  notes: string
}

// Mock Data
const mockApprovals: PatientApproval[] = [
  {
    id: 'APR-001',
    proposalId: 'PROP-001',
    requestId: 'TR-001',
    patient: {
      id: 'PAT-001',
      name: 'Ahmed Al-Rashid',
      email: 'ahmed.rashid@email.com',
      phone: '+971 50 123 4567',
      country: 'UAE'
    },
    hospital: 'Apollo Hospitals Chennai',
    treatment: 'Coronary Artery Bypass Grafting (CABG)',
    treatmentCategory: 'Cardiac',
    cost: 18500,
    currency: 'USD',
    duration: '10-14 days',
    doctor: 'Dr. Rajesh Kumar',
    status: 'pending',
    sentDate: '2025-01-13',
    responseDate: null,
    expiryDate: '2025-02-15',
    remindersSent: 1,
    lastReminderDate: '2025-01-15',
    notes: 'Patient requested additional time to consult with family.'
  },
  {
    id: 'APR-002',
    proposalId: 'PROP-002',
    requestId: 'TR-001',
    patient: {
      id: 'PAT-001',
      name: 'Ahmed Al-Rashid',
      email: 'ahmed.rashid@email.com',
      phone: '+971 50 123 4567',
      country: 'UAE'
    },
    hospital: 'Fortis Memorial Research',
    treatment: 'Coronary Artery Bypass Grafting (CABG)',
    treatmentCategory: 'Cardiac',
    cost: 17000,
    currency: 'USD',
    duration: '12-16 days',
    doctor: 'Dr. Sunil Sharma',
    status: 'pending',
    sentDate: '2025-01-14',
    responseDate: null,
    expiryDate: '2025-02-10',
    remindersSent: 0,
    lastReminderDate: null,
    notes: 'Alternative option provided for comparison.'
  },
  {
    id: 'APR-003',
    proposalId: 'PROP-003',
    requestId: 'TR-003',
    patient: {
      id: 'PAT-003',
      name: 'Omar Farouk',
      email: 'omar.farouk@email.com',
      phone: '+966 55 987 6543',
      country: 'Saudi Arabia'
    },
    hospital: 'Max Super Speciality Hospital',
    treatment: 'Dental Implants (Full Mouth)',
    treatmentCategory: 'Dental',
    cost: 7200,
    currency: 'USD',
    duration: '7-10 days',
    doctor: 'Dr. Priya Mehta',
    status: 'approved',
    sentDate: '2025-01-08',
    responseDate: '2025-01-10',
    expiryDate: '2025-02-20',
    remindersSent: 0,
    lastReminderDate: null,
    notes: 'Patient approved immediately. Scheduling in progress.'
  },
  {
    id: 'APR-004',
    proposalId: 'PROP-004',
    requestId: 'TR-006',
    patient: {
      id: 'PAT-006',
      name: 'Amira Saleh',
      email: 'amira.saleh@email.com',
      phone: '+20 10 234 5678',
      country: 'Egypt'
    },
    hospital: 'Manipal Hospitals Bangalore',
    treatment: 'ACL Reconstruction',
    treatmentCategory: 'Orthopedic',
    cost: 5500,
    currency: 'USD',
    duration: '5-7 days',
    doctor: 'Dr. Arun Krishnan',
    status: 'pending',
    sentDate: '2025-01-15',
    responseDate: null,
    expiryDate: '2025-02-25',
    remindersSent: 0,
    lastReminderDate: null,
    notes: 'Patient awaiting insurance approval.'
  },
  {
    id: 'APR-005',
    proposalId: 'PROP-005',
    requestId: 'TR-007',
    patient: {
      id: 'PAT-007',
      name: 'Youssef Kamal',
      email: 'youssef.kamal@email.com',
      phone: '+965 99 876 5432',
      country: 'Kuwait'
    },
    hospital: 'Apollo Hospitals Chennai',
    treatment: 'Angioplasty with Drug-Eluting Stent',
    treatmentCategory: 'Cardiac',
    cost: 6000,
    currency: 'USD',
    duration: '3-4 days',
    doctor: 'Dr. Venkat Rao',
    status: 'approved',
    sentDate: '2025-01-09',
    responseDate: '2025-01-11',
    expiryDate: '2025-02-18',
    remindersSent: 0,
    lastReminderDate: null,
    notes: 'Patient confirmed. Travel dates being finalized.'
  },
  {
    id: 'APR-006',
    proposalId: 'PROP-006',
    requestId: 'TR-004',
    patient: {
      id: 'PAT-004',
      name: 'Layla Mohammed',
      email: 'layla.mohammed@email.com',
      phone: '+973 36 543 2109',
      country: 'Bahrain'
    },
    hospital: 'Medanta - The Medicity',
    treatment: 'Rhinoplasty with Septoplasty',
    treatmentCategory: 'Cosmetic',
    cost: 4200,
    currency: 'USD',
    duration: '5-7 days',
    doctor: 'Dr. Neha Kapoor',
    status: 'rejected',
    sentDate: '2025-01-12',
    responseDate: '2025-01-14',
    expiryDate: '2025-02-01',
    remindersSent: 0,
    lastReminderDate: null,
    notes: 'Patient decided to seek treatment locally.'
  },
  {
    id: 'APR-007',
    proposalId: 'PROP-007',
    requestId: 'TR-008',
    patient: {
      id: 'PAT-008',
      name: 'Nadia Abbas',
      email: 'nadia.abbas@email.com',
      phone: '+962 79 123 4567',
      country: 'Jordan'
    },
    hospital: 'Fortis Memorial Research',
    treatment: 'Bariatric Surgery (Gastric Sleeve)',
    treatmentCategory: 'Bariatric',
    cost: 7800,
    currency: 'USD',
    duration: '7-10 days',
    doctor: 'Dr. Amit Verma',
    status: 'expired',
    sentDate: '2024-12-15',
    responseDate: null,
    expiryDate: '2025-01-10',
    remindersSent: 3,
    lastReminderDate: '2025-01-08',
    notes: 'Multiple reminders sent. No response from patient.'
  }
]

const getStatusBadge = (status: DecisionStatus) => {
  const config: Record<DecisionStatus, { variant: 'default' | 'secondary' | 'success' | 'destructive' | 'warning'; icon: React.ReactNode; label: string }> = {
    pending: { variant: 'warning', icon: <Clock className="h-3 w-3" />, label: 'Awaiting Decision' },
    approved: { variant: 'success', icon: <CheckCircle2 className="h-3 w-3" />, label: 'Approved' },
    rejected: { variant: 'destructive', icon: <XCircle className="h-3 w-3" />, label: 'Rejected' },
    expired: { variant: 'secondary', icon: <AlertCircle className="h-3 w-3" />, label: 'Expired' }
  }

  const { variant, icon, label } = config[status]

  return (
    <Badge variant={variant} className="flex items-center gap-1">
      {icon}
      {label}
    </Badge>
  )
}

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount)
}

const formatDate = (dateString: string | null) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const getDaysRemaining = (expiryDate: string) => {
  const days = Math.ceil((new Date(expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
  return days
}

export default function PatientApprovals() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedApproval, setSelectedApproval] = useState<PatientApproval | null>(null)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const [reminderDialogOpen, setReminderDialogOpen] = useState(false)
  const [messageDialogOpen, setMessageDialogOpen] = useState(false)

  // Fetch approvals from API
  const { data: approvalsData, isLoading, isError } = useTreatments({ awaitingApproval: true })
  const approvals = (approvalsData?.data || mockApprovals) as PatientApproval[]

  const filteredApprovals = approvals.filter((approval) => {
    const matchesSearch =
      approval.patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      approval.hospital.toLowerCase().includes(searchQuery.toLowerCase()) ||
      approval.treatment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      approval.id.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' || approval.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const statusCounts = {
    all: approvals.length,
    pending: approvals.filter((a: any) => a.status === 'pending').length,
    approved: approvals.filter((a: any) => a.status === 'approved').length,
    rejected: approvals.filter((a: any) => a.status === 'rejected').length,
    expired: approvals.filter((a: any) => a.status === 'expired').length
  }

  const handleViewDetails = (approval: PatientApproval) => {
    setSelectedApproval(approval)
    setDetailsDialogOpen(true)
  }

  const handleSendReminder = (approval: PatientApproval) => {
    setSelectedApproval(approval)
    setReminderDialogOpen(true)
  }

  const handleContactPatient = (approval: PatientApproval) => {
    setSelectedApproval(approval)
    setMessageDialogOpen(true)
  }

  const confirmSendReminder = () => {
    console.log('Sending reminder for:', selectedApproval?.id)
    toast.success('Reminder sent successfully')
    setReminderDialogOpen(false)
    setSelectedApproval(null)
  }

  const sendMessage = () => {
    console.log('Sending message to:', selectedApproval?.patient.name)
    toast.success('Message sent successfully')
    setMessageDialogOpen(false)
    setSelectedApproval(null)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Failed to load patient approvals</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Patient Approvals</h1>
        <p className="text-muted-foreground">
          Track and manage patient decisions on treatment proposals
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="cursor-pointer hover:border-primary transition-colors" onClick={() => setStatusFilter('all')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.all}</div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:border-warning transition-colors" onClick={() => setStatusFilter('pending')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Awaiting Decision</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{statusCounts.pending}</div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:border-success transition-colors" onClick={() => setStatusFilter('approved')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{statusCounts.approved}</div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:border-destructive transition-colors" onClick={() => setStatusFilter('rejected')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected/Expired</CardTitle>
            <XCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{statusCounts.rejected + statusCounts.expired}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by patient, hospital, or treatment..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Awaiting Decision</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Approval Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredApprovals.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="flex h-48 items-center justify-center">
                <p className="text-muted-foreground">No approvals found.</p>
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredApprovals.map((approval) => (
            <Card key={approval.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {approval.patient.name}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {approval.patient.country}
                    </CardDescription>
                  </div>
                  {getStatusBadge(approval.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Contact Info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="truncate">{approval.patient.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{approval.patient.phone}</span>
                  </div>
                </div>

                <Separator />

                {/* Proposal Details */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{approval.hospital}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{approval.treatment}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                      <span className="font-semibold">{formatCurrency(approval.cost, approval.currency)}</span>
                    </div>
                    <Badge variant="secondary">{approval.treatmentCategory}</Badge>
                  </div>
                </div>

                <Separator />

                {/* Timeline Info */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sent:</span>
                    <span>{formatDate(approval.sentDate)}</span>
                  </div>
                  {approval.status === 'pending' && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Expires:</span>
                        <span className={getDaysRemaining(approval.expiryDate) <= 7 ? 'text-warning font-medium' : ''}>
                          {formatDate(approval.expiryDate)}
                          {getDaysRemaining(approval.expiryDate) <= 7 && ` (${getDaysRemaining(approval.expiryDate)} days)`}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Reminders Sent:</span>
                        <span>{approval.remindersSent}</span>
                      </div>
                    </>
                  )}
                  {approval.responseDate && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Response:</span>
                      <span>{formatDate(approval.responseDate)}</span>
                    </div>
                  )}
                </div>

                {approval.notes && (
                  <>
                    <Separator />
                    <p className="text-sm text-muted-foreground">{approval.notes}</p>
                  </>
                )}
              </CardContent>
              <CardFooter className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => handleViewDetails(approval)}>
                  <ExternalLink className="mr-1 h-3 w-3" />
                  Details
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleContactPatient(approval)}>
                  <MessageSquare className="mr-1 h-3 w-3" />
                  Message
                </Button>
                {approval.status === 'pending' && (
                  <Button variant="secondary" size="sm" onClick={() => handleSendReminder(approval)}>
                    <Bell className="mr-1 h-3 w-3" />
                    Remind
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))
        )}
      </div>

      {/* View Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Approval Details</DialogTitle>
            <DialogDescription>
              {selectedApproval?.id} - Proposal {selectedApproval?.proposalId}
            </DialogDescription>
          </DialogHeader>
          {selectedApproval && (
            <div className="grid gap-6">
              {/* Patient Information */}
              <div>
                <h3 className="font-semibold mb-3">Patient Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Name</p>
                    <p className="font-medium">{selectedApproval.patient.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Country</p>
                    <p className="font-medium">{selectedApproval.patient.country}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{selectedApproval.patient.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{selectedApproval.patient.phone}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Proposal Details */}
              <div>
                <h3 className="font-semibold mb-3">Proposal Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Hospital</p>
                    <p className="font-medium">{selectedApproval.hospital}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Doctor</p>
                    <p className="font-medium">{selectedApproval.doctor}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground">Treatment</p>
                    <p className="font-medium">{selectedApproval.treatment}</p>
                    <Badge variant="secondary" className="mt-1">{selectedApproval.treatmentCategory}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Cost</p>
                    <p className="font-medium text-primary text-lg">
                      {formatCurrency(selectedApproval.cost, selectedApproval.currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="font-medium">{selectedApproval.duration}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Status & Timeline */}
              <div>
                <h3 className="font-semibold mb-3">Status & Timeline</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Current Status</p>
                    {getStatusBadge(selectedApproval.status)}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Sent Date</p>
                    <p className="font-medium">{formatDate(selectedApproval.sentDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Expiry Date</p>
                    <p className="font-medium">{formatDate(selectedApproval.expiryDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Response Date</p>
                    <p className="font-medium">{formatDate(selectedApproval.responseDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Reminders Sent</p>
                    <p className="font-medium">{selectedApproval.remindersSent}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Reminder</p>
                    <p className="font-medium">{formatDate(selectedApproval.lastReminderDate)}</p>
                  </div>
                </div>
              </div>

              {selectedApproval.notes && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-semibold mb-2">Notes</h3>
                    <p className="text-sm text-muted-foreground">{selectedApproval.notes}</p>
                  </div>
                </>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsDialogOpen(false)}>
              Close
            </Button>
            {selectedApproval?.status === 'pending' && (
              <Button onClick={() => {
                setDetailsDialogOpen(false)
                handleSendReminder(selectedApproval)
              }}>
                <Bell className="mr-2 h-4 w-4" />
                Send Reminder
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send Reminder Dialog */}
      <Dialog open={reminderDialogOpen} onOpenChange={setReminderDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Reminder</DialogTitle>
            <DialogDescription>
              Send a reminder to the patient about their pending decision.
            </DialogDescription>
          </DialogHeader>
          {selectedApproval && (
            <div className="py-4 space-y-4">
              <div className="bg-muted p-4 rounded-lg space-y-2">
                <p className="text-sm">
                  <span className="font-medium">Patient:</span> {selectedApproval.patient.name}
                </p>
                <p className="text-sm">
                  <span className="font-medium">Treatment:</span> {selectedApproval.treatment}
                </p>
                <p className="text-sm">
                  <span className="font-medium">Hospital:</span> {selectedApproval.hospital}
                </p>
                <p className="text-sm">
                  <span className="font-medium">Reminders Already Sent:</span> {selectedApproval.remindersSent}
                </p>
              </div>
              <div className="text-sm text-muted-foreground">
                <p>A reminder email and SMS will be sent to:</p>
                <p className="font-medium text-foreground mt-1">{selectedApproval.patient.email}</p>
                <p className="font-medium text-foreground">{selectedApproval.patient.phone}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReminderDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmSendReminder}>
              <Bell className="mr-2 h-4 w-4" />
              Send Reminder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Message Dialog */}
      <Dialog open={messageDialogOpen} onOpenChange={setMessageDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contact Patient</DialogTitle>
            <DialogDescription>
              Send a message to {selectedApproval?.patient.name}
            </DialogDescription>
          </DialogHeader>
          {selectedApproval && (
            <div className="py-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <Input placeholder="Enter message subject..." />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Message</label>
                <textarea
                  className="w-full h-32 p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Type your message here..."
                />
              </div>
              <div className="text-sm text-muted-foreground">
                <p>Message will be sent to:</p>
                <p className="font-medium text-foreground mt-1">{selectedApproval.patient.email}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setMessageDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={sendMessage}>
              <MessageSquare className="mr-2 h-4 w-4" />
              Send Message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
