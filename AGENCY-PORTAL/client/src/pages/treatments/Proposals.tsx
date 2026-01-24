import { useState } from 'react'
import {
  Search,
  Building2,
  Calendar,
  Clock,
  DollarSign,
  User,
  CheckCircle2,
  XCircle,
  Scale,
  Send,
  Eye,
  Star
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
type ProposalStatus = 'new' | 'under_review' | 'accepted' | 'rejected' | 'forwarded'

interface Proposal {
  id: string
  requestId: string
  patientName: string
  patientId: string
  hospital: string
  hospitalId: string
  hospitalRating: number
  treatment: string
  treatmentCategory: string
  cost: number
  currency: string
  duration: string
  hospitalStay: string
  doctor: string
  doctorSpecialty: string
  doctorExperience: string
  validUntil: string
  status: ProposalStatus
  receivedDate: string
  inclusions: string[]
  exclusions: string[]
  notes: string
}

// Mock Data
const mockProposals: Proposal[] = [
  {
    id: 'PROP-001',
    requestId: 'TR-001',
    patientName: 'Ahmed Al-Rashid',
    patientId: 'PAT-001',
    hospital: 'Apollo Hospitals Chennai',
    hospitalId: 'HSP-001',
    hospitalRating: 4.8,
    treatment: 'Coronary Artery Bypass Grafting (CABG)',
    treatmentCategory: 'Cardiac',
    cost: 18500,
    currency: 'USD',
    duration: '10-14 days',
    hospitalStay: '7 days',
    doctor: 'Dr. Rajesh Kumar',
    doctorSpecialty: 'Cardiothoracic Surgery',
    doctorExperience: '25 years',
    validUntil: '2025-02-15',
    status: 'new',
    receivedDate: '2025-01-12',
    inclusions: [
      'Pre-operative investigations',
      'Surgery and anesthesia charges',
      'ICU stay (3 days)',
      'Post-operative medications',
      'Physiotherapy sessions',
      'Follow-up consultation'
    ],
    exclusions: [
      'Travel and accommodation',
      'Visa processing',
      'Additional investigations if required',
      'Extended hospital stay'
    ],
    notes: 'Patient suitable for minimally invasive CABG. Expected recovery time is shorter.'
  },
  {
    id: 'PROP-002',
    requestId: 'TR-001',
    patientName: 'Ahmed Al-Rashid',
    patientId: 'PAT-001',
    hospital: 'Fortis Memorial Research',
    hospitalId: 'HSP-002',
    hospitalRating: 4.6,
    treatment: 'Coronary Artery Bypass Grafting (CABG)',
    treatmentCategory: 'Cardiac',
    cost: 17000,
    currency: 'USD',
    duration: '12-16 days',
    hospitalStay: '8 days',
    doctor: 'Dr. Sunil Sharma',
    doctorSpecialty: 'Cardiac Surgery',
    doctorExperience: '20 years',
    validUntil: '2025-02-10',
    status: 'new',
    receivedDate: '2025-01-13',
    inclusions: [
      'All diagnostic tests',
      'Surgery charges',
      'ICU and ward stay',
      'Medications during stay',
      'Nursing care'
    ],
    exclusions: [
      'Travel arrangements',
      'Accommodation for attendants',
      'Post-discharge medications'
    ],
    notes: 'Traditional CABG approach recommended. Experienced team available.'
  },
  {
    id: 'PROP-003',
    requestId: 'TR-003',
    patientName: 'Omar Farouk',
    patientId: 'PAT-003',
    hospital: 'Max Super Speciality Hospital',
    hospitalId: 'HSP-003',
    hospitalRating: 4.5,
    treatment: 'Dental Implants (Full Mouth)',
    treatmentCategory: 'Dental',
    cost: 7200,
    currency: 'USD',
    duration: '7-10 days',
    hospitalStay: '0 days (Outpatient)',
    doctor: 'Dr. Priya Mehta',
    doctorSpecialty: 'Prosthodontics',
    doctorExperience: '15 years',
    validUntil: '2025-02-20',
    status: 'accepted',
    receivedDate: '2025-01-07',
    inclusions: [
      '8 titanium implants',
      'Ceramic crowns',
      'CT scan and X-rays',
      'Local anesthesia',
      'Temporary dentures',
      '3 follow-up visits'
    ],
    exclusions: [
      'Bone grafting if required',
      'Sedation charges',
      'Additional visits'
    ],
    notes: 'Two-stage implant procedure. First stage completed, second stage in 3 months.'
  },
  {
    id: 'PROP-004',
    requestId: 'TR-006',
    patientName: 'Amira Saleh',
    patientId: 'PAT-006',
    hospital: 'Manipal Hospitals Bangalore',
    hospitalId: 'HSP-006',
    hospitalRating: 4.7,
    treatment: 'ACL Reconstruction',
    treatmentCategory: 'Orthopedic',
    cost: 5500,
    currency: 'USD',
    duration: '5-7 days',
    hospitalStay: '2 days',
    doctor: 'Dr. Arun Krishnan',
    doctorSpecialty: 'Sports Medicine',
    doctorExperience: '18 years',
    validUntil: '2025-02-25',
    status: 'under_review',
    receivedDate: '2025-01-14',
    inclusions: [
      'Arthroscopic surgery',
      'Hamstring graft',
      'Pre-op physiotherapy',
      'Post-op rehabilitation plan',
      'Knee brace'
    ],
    exclusions: [
      'Extended physiotherapy',
      'MRI if required again'
    ],
    notes: 'Excellent candidate for surgery. Expected return to sports in 6-9 months.'
  },
  {
    id: 'PROP-005',
    requestId: 'TR-007',
    patientName: 'Youssef Kamal',
    patientId: 'PAT-007',
    hospital: 'Apollo Hospitals Chennai',
    hospitalId: 'HSP-001',
    hospitalRating: 4.8,
    treatment: 'Angioplasty with Drug-Eluting Stent',
    treatmentCategory: 'Cardiac',
    cost: 6000,
    currency: 'USD',
    duration: '3-4 days',
    hospitalStay: '2 days',
    doctor: 'Dr. Venkat Rao',
    doctorSpecialty: 'Interventional Cardiology',
    doctorExperience: '22 years',
    validUntil: '2025-02-18',
    status: 'forwarded',
    receivedDate: '2025-01-08',
    inclusions: [
      'Coronary angiography',
      'Drug-eluting stent',
      'CCU monitoring',
      'Medications',
      'Echo before discharge'
    ],
    exclusions: [
      'Additional stents if required',
      'IVUS imaging'
    ],
    notes: 'Single vessel disease. Excellent prognosis expected.'
  },
  {
    id: 'PROP-006',
    requestId: 'TR-004',
    patientName: 'Layla Mohammed',
    patientId: 'PAT-004',
    hospital: 'Medanta - The Medicity',
    hospitalId: 'HSP-004',
    hospitalRating: 4.9,
    treatment: 'Rhinoplasty with Septoplasty',
    treatmentCategory: 'Cosmetic',
    cost: 4200,
    currency: 'USD',
    duration: '5-7 days',
    hospitalStay: '1 day',
    doctor: 'Dr. Neha Kapoor',
    doctorSpecialty: 'Plastic Surgery',
    doctorExperience: '12 years',
    validUntil: '2025-02-01',
    status: 'rejected',
    receivedDate: '2025-01-11',
    inclusions: [
      'Surgery and anesthesia',
      'Nasal splints and packing',
      'Post-op care kit',
      '2 follow-up visits'
    ],
    exclusions: [
      'Revision surgery',
      'Extended follow-up'
    ],
    notes: 'Combined functional and aesthetic procedure for optimal results.'
  }
]

const getStatusBadge = (status: ProposalStatus) => {
  const config: Record<ProposalStatus, { variant: 'default' | 'secondary' | 'success' | 'destructive' | 'warning'; label: string }> = {
    new: { variant: 'warning', label: 'New' },
    under_review: { variant: 'default', label: 'Under Review' },
    accepted: { variant: 'success', label: 'Accepted' },
    rejected: { variant: 'destructive', label: 'Rejected' },
    forwarded: { variant: 'secondary', label: 'Forwarded to Patient' }
  }

  const { variant, label } = config[status]
  return <Badge variant={variant}>{label}</Badge>
}

const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount)
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const isExpiringSoon = (validUntil: string) => {
  const daysUntilExpiry = Math.ceil((new Date(validUntil).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
  return daysUntilExpiry <= 7 && daysUntilExpiry > 0
}

const isExpired = (validUntil: string) => {
  return new Date(validUntil) < new Date()
}

export default function Proposals() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const [compareDialogOpen, setCompareDialogOpen] = useState(false)
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([])
  const [actionDialogOpen, setActionDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<'accept' | 'reject' | 'forward' | null>(null)

  // Fetch proposals from API - using treatments hook with filter
  const { data: proposalsData, isLoading, isError } = useTreatments({ hasProposal: true })
  const proposals = (proposalsData?.data || mockProposals) as Proposal[]

  const filteredProposals = proposals.filter((proposal) => {
    const matchesSearch =
      proposal.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proposal.hospital.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proposal.treatment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proposal.id.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' || proposal.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleViewDetails = (proposal: Proposal) => {
    setSelectedProposal(proposal)
    setDetailsDialogOpen(true)
  }

  const handleToggleCompare = (proposalId: string) => {
    setSelectedForCompare(prev => {
      if (prev.includes(proposalId)) {
        return prev.filter(id => id !== proposalId)
      }
      if (prev.length >= 3) {
        return prev
      }
      return [...prev, proposalId]
    })
  }

  const handleAction = (proposal: Proposal, type: 'accept' | 'reject' | 'forward') => {
    setSelectedProposal(proposal)
    setActionType(type)
    setActionDialogOpen(true)
  }

  const confirmAction = () => {
    console.log(`${actionType} proposal:`, selectedProposal?.id)
    toast.success(`Proposal ${actionType}ed successfully`)
    setActionDialogOpen(false)
    setSelectedProposal(null)
    setActionType(null)
  }

  const getCompareProposals = () => {
    return proposals.filter(p => selectedForCompare.includes(p.id))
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
        <p className="text-red-500">Failed to load proposals</p>
      </div>
    )
  }

  const renderRating = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
        <span className="font-medium">{rating}</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hospital Proposals</h1>
          <p className="text-muted-foreground">
            Review and manage treatment proposals from partner hospitals
          </p>
        </div>
        {selectedForCompare.length >= 2 && (
          <Button onClick={() => setCompareDialogOpen(true)}>
            <Scale className="mr-2 h-4 w-4" />
            Compare ({selectedForCompare.length})
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search proposals..."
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
                  <SelectItem value="all">All Proposals</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="accepted">Accepted</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="forwarded">Forwarded</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Proposal Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredProposals.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="flex h-48 items-center justify-center">
                <p className="text-muted-foreground">No proposals found.</p>
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredProposals.map((proposal) => (
            <Card key={proposal.id} className={`relative ${selectedForCompare.includes(proposal.id) ? 'ring-2 ring-primary' : ''}`}>
              {(proposal.status === 'new' || proposal.status === 'under_review') && (
                <div className="absolute right-4 top-4">
                  <input
                    type="checkbox"
                    checked={selectedForCompare.includes(proposal.id)}
                    onChange={() => handleToggleCompare(proposal.id)}
                    className="h-5 w-5 rounded border-gray-300"
                    disabled={!selectedForCompare.includes(proposal.id) && selectedForCompare.length >= 3}
                  />
                </div>
              )}
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <CardTitle className="text-lg">{proposal.hospital}</CardTitle>
                    </div>
                    <div className="flex items-center gap-2">
                      {renderRating(proposal.hospitalRating)}
                      {getStatusBadge(proposal.status)}
                    </div>
                  </div>
                </div>
                <CardDescription className="mt-2">
                  <span className="font-medium text-foreground">{proposal.treatment}</span>
                  <br />
                  <span className="text-xs">For: {proposal.patientName}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Cost</p>
                      <p className="font-semibold">{formatCurrency(proposal.cost, proposal.currency)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Duration</p>
                      <p className="font-medium">{proposal.duration}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{proposal.doctor}</p>
                    <p className="text-xs text-muted-foreground">
                      {proposal.doctorSpecialty} - {proposal.doctorExperience}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Valid Until</p>
                    <p className={`font-medium ${isExpired(proposal.validUntil) ? 'text-destructive' : isExpiringSoon(proposal.validUntil) ? 'text-warning' : ''}`}>
                      {formatDate(proposal.validUntil)}
                      {isExpired(proposal.validUntil) && ' (Expired)'}
                      {isExpiringSoon(proposal.validUntil) && ' (Expiring Soon)'}
                    </p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => handleViewDetails(proposal)}>
                  <Eye className="mr-1 h-3 w-3" />
                  Details
                </Button>
                {(proposal.status === 'new' || proposal.status === 'under_review') && (
                  <>
                    <Button variant="default" size="sm" onClick={() => handleAction(proposal, 'accept')}>
                      <CheckCircle2 className="mr-1 h-3 w-3" />
                      Accept
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleAction(proposal, 'reject')}>
                      <XCircle className="mr-1 h-3 w-3" />
                      Reject
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => handleAction(proposal, 'forward')}>
                      <Send className="mr-1 h-3 w-3" />
                      Forward
                    </Button>
                  </>
                )}
              </CardFooter>
            </Card>
          ))
        )}
      </div>

      {/* View Details Dialog */}
      <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Proposal Details</DialogTitle>
            <DialogDescription>
              {selectedProposal?.id} - Received {selectedProposal && formatDate(selectedProposal.receivedDate)}
            </DialogDescription>
          </DialogHeader>
          {selectedProposal && (
            <div className="grid gap-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Hospital</p>
                  <p className="font-medium">{selectedProposal.hospital}</p>
                  <div className="flex items-center gap-1 mt-1">
                    {renderRating(selectedProposal.hospitalRating)}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Patient</p>
                  <p className="font-medium">{selectedProposal.patientName}</p>
                  <p className="text-sm text-muted-foreground">{selectedProposal.patientId}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Treatment</p>
                <p className="font-medium">{selectedProposal.treatment}</p>
                <Badge variant="secondary" className="mt-1">{selectedProposal.treatmentCategory}</Badge>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Cost</p>
                  <p className="text-xl font-bold text-primary">
                    {formatCurrency(selectedProposal.cost, selectedProposal.currency)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Duration</p>
                  <p className="font-medium">{selectedProposal.duration}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Hospital Stay</p>
                  <p className="font-medium">{selectedProposal.hospitalStay}</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Doctor</p>
                <p className="font-medium">{selectedProposal.doctor}</p>
                <p className="text-sm text-muted-foreground">
                  {selectedProposal.doctorSpecialty} - {selectedProposal.doctorExperience} experience
                </p>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Inclusions</p>
                  <ul className="space-y-1">
                    {selectedProposal.inclusions.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="h-3 w-3 text-success" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Exclusions</p>
                  <ul className="space-y-1">
                    {selectedProposal.exclusions.map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm">
                        <XCircle className="h-3 w-3 text-destructive" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-muted-foreground">Doctor's Notes</p>
                <p className="text-sm mt-1">{selectedProposal.notes}</p>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Valid Until</p>
                  <p className={`font-medium ${isExpired(selectedProposal.validUntil) ? 'text-destructive' : isExpiringSoon(selectedProposal.validUntil) ? 'text-warning' : ''}`}>
                    {formatDate(selectedProposal.validUntil)}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  {getStatusBadge(selectedProposal.status)}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailsDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Compare Dialog */}
      <Dialog open={compareDialogOpen} onOpenChange={setCompareDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Compare Proposals</DialogTitle>
            <DialogDescription>
              Side-by-side comparison of selected proposals
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 font-medium text-muted-foreground">Criteria</th>
                  {getCompareProposals().map(p => (
                    <th key={p.id} className="text-left p-2 font-medium">{p.hospital}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="p-2 text-muted-foreground">Cost</td>
                  {getCompareProposals().map(p => (
                    <td key={p.id} className="p-2 font-semibold text-primary">
                      {formatCurrency(p.cost, p.currency)}
                    </td>
                  ))}
                </tr>
                <tr className="border-b">
                  <td className="p-2 text-muted-foreground">Duration</td>
                  {getCompareProposals().map(p => (
                    <td key={p.id} className="p-2">{p.duration}</td>
                  ))}
                </tr>
                <tr className="border-b">
                  <td className="p-2 text-muted-foreground">Hospital Stay</td>
                  {getCompareProposals().map(p => (
                    <td key={p.id} className="p-2">{p.hospitalStay}</td>
                  ))}
                </tr>
                <tr className="border-b">
                  <td className="p-2 text-muted-foreground">Doctor</td>
                  {getCompareProposals().map(p => (
                    <td key={p.id} className="p-2">
                      <p className="font-medium">{p.doctor}</p>
                      <p className="text-xs text-muted-foreground">{p.doctorExperience}</p>
                    </td>
                  ))}
                </tr>
                <tr className="border-b">
                  <td className="p-2 text-muted-foreground">Rating</td>
                  {getCompareProposals().map(p => (
                    <td key={p.id} className="p-2">{renderRating(p.hospitalRating)}</td>
                  ))}
                </tr>
                <tr className="border-b">
                  <td className="p-2 text-muted-foreground">Valid Until</td>
                  {getCompareProposals().map(p => (
                    <td key={p.id} className="p-2">{formatDate(p.validUntil)}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-2 text-muted-foreground">Inclusions</td>
                  {getCompareProposals().map(p => (
                    <td key={p.id} className="p-2">
                      <p className="text-sm">{p.inclusions.length} items included</p>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCompareDialogOpen(false)}>
              Close
            </Button>
            <Button onClick={() => {
              setSelectedForCompare([])
              setCompareDialogOpen(false)
            }}>
              Clear Selection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Action Confirmation Dialog */}
      <Dialog open={actionDialogOpen} onOpenChange={setActionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === 'accept' && 'Accept Proposal'}
              {actionType === 'reject' && 'Reject Proposal'}
              {actionType === 'forward' && 'Forward to Patient'}
            </DialogTitle>
            <DialogDescription>
              {actionType === 'accept' && 'Are you sure you want to accept this proposal?'}
              {actionType === 'reject' && 'Are you sure you want to reject this proposal?'}
              {actionType === 'forward' && 'This will send the proposal details to the patient for their decision.'}
            </DialogDescription>
          </DialogHeader>
          {selectedProposal && (
            <div className="py-4 space-y-2">
              <p className="text-sm">
                <span className="font-medium">Hospital:</span> {selectedProposal.hospital}
              </p>
              <p className="text-sm">
                <span className="font-medium">Treatment:</span> {selectedProposal.treatment}
              </p>
              <p className="text-sm">
                <span className="font-medium">Cost:</span> {formatCurrency(selectedProposal.cost, selectedProposal.currency)}
              </p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setActionDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant={actionType === 'reject' ? 'destructive' : 'default'}
              onClick={confirmAction}
            >
              {actionType === 'accept' && 'Accept Proposal'}
              {actionType === 'reject' && 'Reject Proposal'}
              {actionType === 'forward' && 'Forward to Patient'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
