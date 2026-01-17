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

// Mock proposals data
const mockProposals = [
  {
    id: 'PROP-001',
    patient: { id: 'PAT-001', name: 'John Smith' },
    doctor: { id: 'DOC-001', name: 'Dr. Sarah Chen' },
    treatment: 'Cardiac Bypass Surgery',
    estimatedCost: 45000,
    status: 'pending_approval',
    priority: 'high',
    createdAt: '2024-01-20',
    validUntil: '2024-02-20',
  },
  {
    id: 'PROP-002',
    patient: { id: 'PAT-002', name: 'Maria Garcia' },
    doctor: { id: 'DOC-002', name: 'Dr. Michael Patel' },
    treatment: 'Total Knee Replacement',
    estimatedCost: 28000,
    status: 'approved',
    priority: 'medium',
    createdAt: '2024-01-18',
    validUntil: '2024-02-18',
  },
  {
    id: 'PROP-003',
    patient: { id: 'PAT-003', name: 'Ahmed Hassan' },
    doctor: { id: 'DOC-003', name: 'Dr. Emily Watson' },
    treatment: 'Hip Replacement',
    estimatedCost: 32000,
    status: 'in_review',
    priority: 'medium',
    createdAt: '2024-01-15',
    validUntil: '2024-02-15',
  },
  {
    id: 'PROP-004',
    patient: { id: 'PAT-004', name: 'Sophie Mueller' },
    doctor: { id: 'DOC-004', name: 'Dr. James Wilson' },
    treatment: 'Spinal Fusion',
    estimatedCost: 55000,
    status: 'rejected',
    priority: 'low',
    createdAt: '2024-01-12',
    validUntil: '2024-02-12',
  },
  {
    id: 'PROP-005',
    patient: { id: 'PAT-005', name: 'Raj Patel' },
    doctor: { id: 'DOC-001', name: 'Dr. Sarah Chen' },
    treatment: 'Cardiac Stenting',
    estimatedCost: 18000,
    status: 'pending_approval',
    priority: 'high',
    createdAt: '2024-01-22',
    validUntil: '2024-02-22',
  },
]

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

export default function TreatmentProposals() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredProposals = mockProposals.filter((proposal) => {
    const matchesSearch =
      proposal.patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proposal.treatment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proposal.id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || proposal.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const counts = {
    all: mockProposals.length,
    pending: mockProposals.filter((p) => p.status === 'pending_approval').length,
    inReview: mockProposals.filter((p) => p.status === 'in_review').length,
    approved: mockProposals.filter((p) => p.status === 'approved').length,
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
                <SelectItem value="pending_approval">Pending Approval</SelectItem>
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
                const StatusIcon = statusConfig[proposal.status as keyof typeof statusConfig].icon
                return (
                  <TableRow key={proposal.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell className="font-medium">{proposal.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(proposal.patient.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{proposal.patient.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>{proposal.treatment}</TableCell>
                    <TableCell className="text-muted-foreground">{proposal.doctor.name}</TableCell>
                    <TableCell className="font-medium">{formatCurrency(proposal.estimatedCost)}</TableCell>
                    <TableCell>
                      <Badge className={cn('font-medium', priorityConfig[proposal.priority as keyof typeof priorityConfig].className)}>
                        {priorityConfig[proposal.priority as keyof typeof priorityConfig].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn('gap-1', statusConfig[proposal.status as keyof typeof statusConfig].className)}>
                        <StatusIcon className="h-3 w-3" />
                        {statusConfig[proposal.status as keyof typeof statusConfig].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(proposal.validUntil)}</TableCell>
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
        </CardContent>
      </Card>
    </div>
  )
}
