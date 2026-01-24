import { useState, useMemo } from 'react'
import { useTreatments } from '@/hooks/useTreatments'
import {
  Search,
  Filter,
  Eye,
  MessageSquare,
  X as XIcon,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  MoreHorizontal,
  Loader2
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

// Types
type RequestStatus = 'pending' | 'responded' | 'accepted' | 'rejected'

interface TreatmentRequest {
  id: string
  patientName: string
  patientId: string
  hospital: string
  hospitalId: string
  treatment: string
  treatmentCategory: string
  status: RequestStatus
  submittedDate: string
  responseDate: string | null
  estimatedCost: string
  notes: string
}

// Mock Data
const mockTreatmentRequests: TreatmentRequest[] = [
  {
    id: 'TR-001',
    patientName: 'Ahmed Al-Rashid',
    patientId: 'PAT-001',
    hospital: 'Apollo Hospitals Chennai',
    hospitalId: 'HSP-001',
    treatment: 'Coronary Artery Bypass Grafting (CABG)',
    treatmentCategory: 'Cardiac',
    status: 'responded',
    submittedDate: '2025-01-10',
    responseDate: '2025-01-12',
    estimatedCost: '$15,000 - $20,000',
    notes: 'Patient requires triple bypass surgery. Previous angioplasty in 2022.'
  },
  {
    id: 'TR-002',
    patientName: 'Fatima Hassan',
    patientId: 'PAT-002',
    hospital: 'Fortis Memorial Research',
    hospitalId: 'HSP-002',
    treatment: 'Total Hip Replacement',
    treatmentCategory: 'Orthopedic',
    status: 'pending',
    submittedDate: '2025-01-14',
    responseDate: null,
    estimatedCost: '$8,000 - $12,000',
    notes: 'Bilateral hip replacement needed. Patient has mild diabetes.'
  },
  {
    id: 'TR-003',
    patientName: 'Omar Farouk',
    patientId: 'PAT-003',
    hospital: 'Max Super Speciality Hospital',
    hospitalId: 'HSP-003',
    treatment: 'Dental Implants (Full Mouth)',
    treatmentCategory: 'Dental',
    status: 'accepted',
    submittedDate: '2025-01-05',
    responseDate: '2025-01-07',
    estimatedCost: '$6,000 - $8,000',
    notes: 'Full mouth rehabilitation with 8 implants and ceramic crowns.'
  },
  {
    id: 'TR-004',
    patientName: 'Layla Mohammed',
    patientId: 'PAT-004',
    hospital: 'Medanta - The Medicity',
    hospitalId: 'HSP-004',
    treatment: 'Rhinoplasty with Septoplasty',
    treatmentCategory: 'Cosmetic',
    status: 'rejected',
    submittedDate: '2025-01-08',
    responseDate: '2025-01-11',
    estimatedCost: '$3,500 - $5,000',
    notes: 'Patient has breathing issues. Combined functional and cosmetic procedure.'
  },
  {
    id: 'TR-005',
    patientName: 'Khalid Ibrahim',
    patientId: 'PAT-005',
    hospital: 'Narayana Health City',
    hospitalId: 'HSP-005',
    treatment: 'Liver Transplant Evaluation',
    treatmentCategory: 'Transplant',
    status: 'pending',
    submittedDate: '2025-01-15',
    responseDate: null,
    estimatedCost: '$35,000 - $50,000',
    notes: 'Patient with chronic liver disease. Requires comprehensive evaluation.'
  },
  {
    id: 'TR-006',
    patientName: 'Amira Saleh',
    patientId: 'PAT-006',
    hospital: 'Manipal Hospitals Bangalore',
    hospitalId: 'HSP-006',
    treatment: 'Knee Arthroscopy',
    treatmentCategory: 'Orthopedic',
    status: 'responded',
    submittedDate: '2025-01-12',
    responseDate: '2025-01-14',
    estimatedCost: '$4,000 - $6,000',
    notes: 'ACL reconstruction required after sports injury.'
  },
  {
    id: 'TR-007',
    patientName: 'Youssef Kamal',
    patientId: 'PAT-007',
    hospital: 'Apollo Hospitals Chennai',
    hospitalId: 'HSP-001',
    treatment: 'Angioplasty with Stent',
    treatmentCategory: 'Cardiac',
    status: 'accepted',
    submittedDate: '2025-01-06',
    responseDate: '2025-01-08',
    estimatedCost: '$5,000 - $7,000',
    notes: 'Single vessel disease. Drug-eluting stent recommended.'
  },
  {
    id: 'TR-008',
    patientName: 'Nadia Abbas',
    patientId: 'PAT-008',
    hospital: 'Fortis Memorial Research',
    hospitalId: 'HSP-002',
    treatment: 'Bariatric Surgery (Gastric Sleeve)',
    treatmentCategory: 'Bariatric',
    status: 'pending',
    submittedDate: '2025-01-16',
    responseDate: null,
    estimatedCost: '$6,500 - $9,000',
    notes: 'BMI 42. Failed multiple weight loss programs. Requires pre-op evaluation.'
  }
]

const getStatusBadge = (status: RequestStatus) => {
  const config: Record<RequestStatus, { variant: 'default' | 'secondary' | 'success' | 'destructive' | 'warning'; icon: React.ReactNode; label: string }> = {
    pending: { variant: 'warning', icon: <Clock className="h-3 w-3" />, label: 'Pending' },
    responded: { variant: 'default', icon: <AlertCircle className="h-3 w-3" />, label: 'Responded' },
    accepted: { variant: 'success', icon: <CheckCircle2 className="h-3 w-3" />, label: 'Accepted' },
    rejected: { variant: 'destructive', icon: <XCircle className="h-3 w-3" />, label: 'Rejected' }
  }

  const { variant, icon, label } = config[status]

  return (
    <Badge variant={variant} className="flex items-center gap-1">
      {icon}
      {label}
    </Badge>
  )
}

const formatDate = (dateString: string | null) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export default function TreatmentRequests() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedRequest, setSelectedRequest] = useState<TreatmentRequest | null>(null)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)

  // Fetch treatments from API
  const { data: treatmentsData, isLoading, isError } = useTreatments({
    status: statusFilter === 'all' ? undefined : statusFilter
  })
  const treatments = treatmentsData?.data || []

  const filteredRequests = treatments.filter((request: any) => {
    const matchesSearch =
      request.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.hospital.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.treatment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.id.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' || request.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const statusCounts = {
    all: treatments.length,
    pending: treatments.filter((r: any) => r.status === 'pending').length,
    responded: treatments.filter((r: any) => r.status === 'responded').length,
    accepted: treatments.filter((r: any) => r.status === 'accepted').length,
    rejected: treatments.filter((r: any) => r.status === 'rejected').length
  }

  const handleViewDetails = (request: TreatmentRequest) => {
    setSelectedRequest(request)
    setDetailsDialogOpen(true)
  }

  const handleFollowUp = (request: TreatmentRequest) => {
    // In a real app, this would open a message composer
    console.log('Follow up on request:', request.id)
  }

  const handleCancelRequest = (request: TreatmentRequest) => {
    setSelectedRequest(request)
    setCancelDialogOpen(true)
  }

  const confirmCancelRequest = () => {
    // In a real app, this would call an API to cancel the request
    console.log('Cancelling request:', selectedRequest?.id)
    setCancelDialogOpen(false)
    setSelectedRequest(null)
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
        <p className="text-red-500">Failed to load treatment requests</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Treatment Requests</h1>
        <p className="text-muted-foreground">
          Manage and track all outgoing treatment requests to partner hospitals
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="cursor-pointer hover:border-primary transition-colors" onClick={() => setStatusFilter('all')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Filter className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statusCounts.all}</div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:border-warning transition-colors" onClick={() => setStatusFilter('pending')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{statusCounts.pending}</div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:border-primary transition-colors" onClick={() => setStatusFilter('responded')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Responded</CardTitle>
            <AlertCircle className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{statusCounts.responded}</div>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:border-success transition-colors" onClick={() => setStatusFilter('accepted')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Accepted</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">{statusCounts.accepted}</div>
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
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="responded">Responded</SelectItem>
                  <SelectItem value="accepted">Accepted</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Hospital</TableHead>
                <TableHead>Treatment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Response</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    <p className="text-muted-foreground">No treatment requests found.</p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="font-medium">{request.id}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{request.patientName}</p>
                        <p className="text-xs text-muted-foreground">{request.patientId}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{request.hospital}</p>
                        <p className="text-xs text-muted-foreground">{request.hospitalId}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium max-w-[200px] truncate">{request.treatment}</p>
                        <p className="text-xs text-muted-foreground">{request.treatmentCategory}</p>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(request.status)}</TableCell>
                    <TableCell>{formatDate(request.submittedDate)}</TableCell>
                    <TableCell>{formatDate(request.responseDate)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewDetails(request)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleFollowUp(request)}>
                            <MessageSquare className="mr-2 h-4 w-4" />
                            Follow Up
                          </DropdownMenuItem>
                          {request.status === 'pending' && (
                            <DropdownMenuItem
                              onClick={() => handleCancelRequest(request)}
                              className="text-destructive focus:text-destructive"
                            >
                              <XIcon className="mr-2 h-4 w-4" />
                              Cancel Request
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* View Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Treatment Request Details</DialogTitle>
            <DialogDescription>
              Request ID: {selectedRequest?.id}
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Patient</p>
                  <p className="font-medium">{selectedRequest.patientName}</p>
                  <p className="text-sm text-muted-foreground">{selectedRequest.patientId}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Hospital</p>
                  <p className="font-medium">{selectedRequest.hospital}</p>
                  <p className="text-sm text-muted-foreground">{selectedRequest.hospitalId}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Treatment</p>
                <p className="font-medium">{selectedRequest.treatment}</p>
                <Badge variant="secondary" className="mt-1">{selectedRequest.treatmentCategory}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Estimated Cost</p>
                  <p className="font-medium">{selectedRequest.estimatedCost}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  {getStatusBadge(selectedRequest.status)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Submitted Date</p>
                  <p className="font-medium">{formatDate(selectedRequest.submittedDate)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Response Date</p>
                  <p className="font-medium">{formatDate(selectedRequest.responseDate)}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Notes</p>
                <p className="text-sm">{selectedRequest.notes}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsDialogOpen(false)}>
              Close
            </Button>
            <Button onClick={() => selectedRequest && handleFollowUp(selectedRequest)}>
              <MessageSquare className="mr-2 h-4 w-4" />
              Follow Up
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Treatment Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this treatment request? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <div className="py-4">
              <p className="text-sm">
                <span className="font-medium">Request ID:</span> {selectedRequest.id}
              </p>
              <p className="text-sm">
                <span className="font-medium">Patient:</span> {selectedRequest.patientName}
              </p>
              <p className="text-sm">
                <span className="font-medium">Treatment:</span> {selectedRequest.treatment}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelDialogOpen(false)}>
              Keep Request
            </Button>
            <Button variant="destructive" onClick={confirmCancelRequest}>
              Cancel Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
