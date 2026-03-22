import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Plus,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Loader2,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn, formatDate, formatCurrency, getInitials } from '@/lib/utils'
import { useTreatmentProposals } from '@/hooks/useTreatments'
import { toast } from 'sonner'

const statusConfig = {
  pending_review: { label: 'Pending Review', className: 'bg-warning/15 text-warning', icon: Clock },
  in_review: { label: 'In Review', className: 'bg-info/15 text-info', icon: FileText },
  approved: { label: 'Approved', className: 'bg-success/15 text-success', icon: CheckCircle },
  rejected: { label: 'Rejected', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

const priorityConfig = {
  emergency: { label: 'Emergency', className: 'bg-destructive/15 text-destructive' },
  urgent: { label: 'Urgent', className: 'bg-warning/15 text-warning' },
  routine: { label: 'Routine', className: 'bg-muted text-muted-foreground' },
}

export default function TreatmentProposals() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  // Fetch proposals from API
  const { data: proposalsData, isLoading, error } = useTreatmentProposals({
    status: statusFilter !== 'all' ? statusFilter : undefined,
  })

  // Handle error
  if (error) {
    toast.error('Failed to load treatment proposals')
  }

  const rawData = proposalsData?.data;
  const proposals = Array.isArray(rawData) ? rawData : Array.isArray(rawData?.data) ? rawData.data : []

  // Client-side filtering for search
  const filteredProposals = proposals.filter((proposal) => {
    if (!searchQuery) return true
    const searchLower = searchQuery.toLowerCase()
    return (
      proposal.proposalNumber.toLowerCase().includes(searchLower) ||
      proposal.treatmentName.toLowerCase().includes(searchLower)
    )
  })

  const counts = {
    all: proposals.length,
    pending: proposals.filter((p) => p.status === 'pending_review').length,
    inReview: proposals.filter((p) => p.status === 'in_review').length,
    approved: proposals.filter((p) => p.status === 'approved').length,
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Treatment Proposals</h1>
          <p className="text-muted-foreground">Manage and review treatment proposals</p>
        </div>
        <Button onClick={() => navigate('/treatments/create')}>
          <Plus className="h-4 w-4 mr-2" />
          Create Proposal
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Proposals</p>
                <p className="text-2xl font-bold">{counts.all}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Approval</p>
                <p className="text-2xl font-bold">{counts.pending}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Clock className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Review</p>
                <p className="text-2xl font-bold">{counts.inReview}</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <AlertTriangle className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold">{counts.approved}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by patient, treatment, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending_review">Pending Review</SelectItem>
                <SelectItem value="in_review">In Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Proposals Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredProposals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No treatment proposals found</p>
              <p className="text-sm text-muted-foreground mt-1">
                {searchQuery || statusFilter !== 'all'
                  ? 'Try adjusting your search or filters'
                  : 'Create your first proposal to get started'}
              </p>
              {!searchQuery && statusFilter === 'all' && (
                <Button className="mt-4" onClick={() => navigate('/treatments/create')}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Proposal
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Proposal ID</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Treatment</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Est. Cost</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Valid Until</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProposals.map((proposal) => {
                  const StatusIcon = statusConfig[proposal.status as keyof typeof statusConfig]?.icon || Clock
                  return (
                    <TableRow key={proposal.id} className="cursor-pointer hover:bg-muted/50">
                      <TableCell className="font-medium">{proposal.proposalNumber}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs">
                              {proposal.patientId.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span>{proposal.patientId}</span>
                        </div>
                      </TableCell>
                      <TableCell>{proposal.treatmentName}</TableCell>
                      <TableCell className="text-muted-foreground">{proposal.proposedByDoctorId || 'N/A'}</TableCell>
                      <TableCell className="font-medium">{formatCurrency(proposal.estimatedCost)}</TableCell>
                      <TableCell>
                        <Badge className={cn('font-medium', priorityConfig[proposal.urgencyLevel as keyof typeof priorityConfig]?.className || 'bg-muted text-muted-foreground')}>
                          {priorityConfig[proposal.urgencyLevel as keyof typeof priorityConfig]?.label || proposal.urgencyLevel}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('gap-1', statusConfig[proposal.status as keyof typeof statusConfig]?.className || 'bg-muted text-muted-foreground')}>
                          <StatusIcon className="h-3 w-3" />
                          {statusConfig[proposal.status as keyof typeof statusConfig]?.label || proposal.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {proposal.validUntil ? formatDate(proposal.validUntil) : 'N/A'}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => navigate(`/treatments/${proposal.id}`)}>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit Proposal
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
