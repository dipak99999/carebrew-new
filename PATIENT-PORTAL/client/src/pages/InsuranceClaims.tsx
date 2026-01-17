import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatCurrency, formatDate, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  ArrowLeft,
  Search,
  Filter,
  Download,
  Upload,
  Shield,
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  Building2,
  Calendar,
  ChevronRight,
  Plus,
  Eye,
  MessageSquare,
  RefreshCw,
} from 'lucide-react'

type ClaimStatus = 'submitted' | 'under_review' | 'approved' | 'partially_approved' | 'denied' | 'paid'

interface InsuranceClaim {
  id: string
  claimNumber: string
  insuranceProvider: string
  treatment: string
  hospital: string
  claimAmount: number
  approvedAmount?: number
  submittedDate: string
  lastUpdated: string
  status: ClaimStatus
  documents: number
  notes?: string
}

const mockClaims: InsuranceClaim[] = [
  {
    id: '1',
    claimNumber: 'CLM-2024-0012',
    insuranceProvider: 'BlueCross Shield',
    treatment: 'Cardiac Bypass Surgery',
    hospital: 'Apollo Hospital, Chennai',
    claimAmount: 12500,
    submittedDate: '2024-01-15',
    lastUpdated: '2024-01-16T14:30:00',
    status: 'under_review',
    documents: 5,
    notes: 'Additional documentation requested for pre-authorization',
  },
  {
    id: '2',
    claimNumber: 'CLM-2024-0008',
    insuranceProvider: 'Aetna International',
    treatment: 'MRI Scan & Consultation',
    hospital: 'Max Healthcare, Delhi',
    claimAmount: 450,
    approvedAmount: 450,
    submittedDate: '2024-01-10',
    lastUpdated: '2024-01-14T09:00:00',
    status: 'paid',
    documents: 3,
  },
  {
    id: '3',
    claimNumber: 'CLM-2023-0156',
    insuranceProvider: 'BlueCross Shield',
    treatment: 'Knee Replacement Surgery',
    hospital: 'Fortis Hospital, Mumbai',
    claimAmount: 8500,
    approvedAmount: 7200,
    submittedDate: '2023-11-05',
    lastUpdated: '2023-11-20T16:00:00',
    status: 'partially_approved',
    documents: 8,
    notes: 'Out-of-network provider adjustment applied',
  },
  {
    id: '4',
    claimNumber: 'CLM-2023-0142',
    insuranceProvider: 'Cigna Global',
    treatment: 'Dental Implants',
    hospital: 'Dental Excellence, Bangkok',
    claimAmount: 3200,
    submittedDate: '2023-10-25',
    lastUpdated: '2023-11-01T11:00:00',
    status: 'denied',
    documents: 4,
    notes: 'Cosmetic procedures not covered under plan',
  },
]

const statusConfig = {
  submitted: { label: 'Submitted', color: 'info', icon: Clock },
  under_review: { label: 'Under Review', color: 'warning', icon: RefreshCw },
  approved: { label: 'Approved', color: 'success', icon: CheckCircle },
  partially_approved: { label: 'Partially Approved', color: 'warning', icon: AlertCircle },
  denied: { label: 'Denied', color: 'destructive', icon: XCircle },
  paid: { label: 'Paid', color: 'success', icon: CheckCircle },
}

const claimSteps = [
  { id: 'submitted', label: 'Submitted' },
  { id: 'under_review', label: 'Under Review' },
  { id: 'decision', label: 'Decision' },
  { id: 'payment', label: 'Payment' },
]

export default function InsuranceClaims() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ClaimStatus | 'all'>('all')

  const filteredClaims = mockClaims.filter((claim) => {
    const matchesSearch =
      claim.claimNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      claim.treatment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      claim.insuranceProvider.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || claim.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalClaimed = mockClaims.reduce((sum, c) => sum + c.claimAmount, 0)
  const totalApproved = mockClaims.reduce((sum, c) => sum + (c.approvedAmount || 0), 0)
  const pendingClaims = mockClaims.filter(
    (c) => c.status === 'submitted' || c.status === 'under_review'
  ).length

  const getStepStatus = (claim: InsuranceClaim, stepId: string) => {
    const statusOrder = ['submitted', 'under_review', 'decision', 'payment']
    const currentIndex = (() => {
      switch (claim.status) {
        case 'submitted':
          return 0
        case 'under_review':
          return 1
        case 'approved':
        case 'partially_approved':
        case 'denied':
          return 2
        case 'paid':
          return 3
        default:
          return 0
      }
    })()
    const stepIndex = statusOrder.indexOf(stepId)
    if (stepIndex < currentIndex) return 'completed'
    if (stepIndex === currentIndex) return 'current'
    return 'pending'
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/billing">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Insurance Claims</h1>
          <p className="text-muted-foreground">Track and manage your insurance claims</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          File New Claim
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockClaims.length}</p>
              <p className="text-sm text-muted-foreground">Total Claims</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-warning/10">
              <Clock className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pendingClaims}</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-info/10">
              <Shield className="h-5 w-5 text-info" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatCurrency(totalClaimed)}</p>
              <p className="text-sm text-muted-foreground">Total Claimed</p>
            </div>
          </div>
        </div>
        <div className="card-stats p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success/10">
              <CheckCircle className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatCurrency(totalApproved)}</p>
              <p className="text-sm text-muted-foreground">Total Approved</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search claims..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {(['all', 'under_review', 'approved', 'denied'] as const).map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(status)}
            >
              {status === 'all' ? 'All' : statusConfig[status].label}
            </Button>
          ))}
        </div>
      </div>

      {/* Claims List */}
      <div className="space-y-4">
        {filteredClaims.length === 0 ? (
          <div className="card-dashboard p-12 text-center">
            <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No claims found</h3>
            <p className="text-muted-foreground">
              {searchQuery ? 'Try adjusting your search' : 'File your first insurance claim'}
            </p>
          </div>
        ) : (
          filteredClaims.map((claim) => {
            const config = statusConfig[claim.status]
            const StatusIcon = config.icon

            return (
              <div key={claim.id} className="card-dashboard p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm text-primary">{claim.claimNumber}</span>
                      <Badge variant={config.color as any} className="gap-1">
                        <StatusIcon className="h-3 w-3" />
                        {config.label}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-semibold">{claim.treatment}</h3>
                    <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Shield className="h-4 w-4" />
                        {claim.insuranceProvider}
                      </span>
                      <span className="flex items-center gap-1">
                        <Building2 className="h-4 w-4" />
                        {claim.hospital}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">{formatCurrency(claim.claimAmount)}</p>
                    {claim.approvedAmount !== undefined && (
                      <p className="text-sm text-success">
                        Approved: {formatCurrency(claim.approvedAmount)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Progress Steps */}
                <div className="mb-4">
                  <div className="flex items-center justify-between">
                    {claimSteps.map((step, index) => {
                      const stepStatus = getStepStatus(claim, step.id)
                      return (
                        <div key={step.id} className="flex items-center flex-1">
                          <div className="flex flex-col items-center">
                            <div
                              className={cn(
                                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium',
                                stepStatus === 'completed' && 'bg-success text-white',
                                stepStatus === 'current' && 'bg-primary text-white',
                                stepStatus === 'pending' && 'bg-muted text-muted-foreground'
                              )}
                            >
                              {stepStatus === 'completed' ? (
                                <CheckCircle className="h-4 w-4" />
                              ) : (
                                index + 1
                              )}
                            </div>
                            <span className="text-xs mt-1 text-muted-foreground">{step.label}</span>
                          </div>
                          {index < claimSteps.length - 1 && (
                            <div
                              className={cn(
                                'flex-1 h-0.5 mx-2',
                                stepStatus === 'completed' ? 'bg-success' : 'bg-muted'
                              )}
                            />
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Notes */}
                {claim.notes && (
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 mb-4">
                    <AlertCircle className="h-4 w-4 text-warning mt-0.5" />
                    <p className="text-sm text-muted-foreground">{claim.notes}</p>
                  </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Submitted: {formatDate(claim.submittedDate)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      Updated: {getRelativeTime(claim.lastUpdated)}
                    </span>
                    <span className="flex items-center gap-1">
                      <FileText className="h-4 w-4" />
                      {claim.documents} documents
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    {(claim.status === 'submitted' || claim.status === 'under_review') && (
                      <Button variant="outline" size="sm">
                        <Upload className="h-4 w-4 mr-1" />
                        Add Documents
                      </Button>
                    )}
                    {claim.status === 'denied' && (
                      <Button variant="outline" size="sm">
                        <MessageSquare className="h-4 w-4 mr-1" />
                        Appeal
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
