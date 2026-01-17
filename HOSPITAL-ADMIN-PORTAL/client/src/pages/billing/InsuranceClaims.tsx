import { useState } from 'react'
import {
  Search,
  Plus,
  Filter,
  Download,
  MoreHorizontal,
  Eye,
  Send,
  Building2,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileText,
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

// Mock insurance claims
const mockClaims = [
  {
    id: 'CLM-001',
    patient: { id: 'PAT-001', name: 'John Smith' },
    invoice: 'INV-001',
    insurer: 'Blue Cross Blue Shield',
    policyNumber: 'BCBS-123456',
    claimAmount: 45000,
    approvedAmount: 40000,
    status: 'approved',
    submittedAt: '2024-01-16',
    processedAt: '2024-01-22',
  },
  {
    id: 'CLM-002',
    patient: { id: 'PAT-002', name: 'Maria Garcia' },
    invoice: 'INV-002',
    insurer: 'Aetna',
    policyNumber: 'AET-789012',
    claimAmount: 28000,
    approvedAmount: null,
    status: 'pending',
    submittedAt: '2024-01-20',
    processedAt: null,
  },
  {
    id: 'CLM-003',
    patient: { id: 'PAT-003', name: 'Ahmed Hassan' },
    invoice: 'INV-003',
    insurer: 'Cigna International',
    policyNumber: 'CIG-345678',
    claimAmount: 32000,
    approvedAmount: null,
    status: 'in_review',
    submittedAt: '2024-01-18',
    processedAt: null,
  },
  {
    id: 'CLM-004',
    patient: { id: 'PAT-004', name: 'Sophie Mueller' },
    invoice: 'INV-004',
    insurer: 'Allianz',
    policyNumber: 'ALZ-901234',
    claimAmount: 55000,
    approvedAmount: 0,
    status: 'denied',
    submittedAt: '2024-01-10',
    processedAt: '2024-01-18',
    denialReason: 'Pre-existing condition not covered',
  },
  {
    id: 'CLM-005',
    patient: { id: 'PAT-005', name: 'Raj Patel' },
    invoice: 'INV-005',
    insurer: 'United Healthcare',
    policyNumber: 'UHC-567890',
    claimAmount: 18000,
    approvedAmount: 15000,
    status: 'partial',
    submittedAt: '2024-01-15',
    processedAt: '2024-01-21',
  },
]

const statusConfig = {
  pending: { label: 'Pending', className: 'bg-warning/15 text-warning', icon: Clock },
  in_review: { label: 'In Review', className: 'bg-info/15 text-info', icon: FileText },
  approved: { label: 'Approved', className: 'bg-success/15 text-success', icon: CheckCircle },
  partial: { label: 'Partial', className: 'bg-info/15 text-info', icon: AlertTriangle },
  denied: { label: 'Denied', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

export default function InsuranceClaims() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredClaims = mockClaims.filter((claim) => {
    const matchesSearch =
      claim.patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      claim.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      claim.insurer.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || claim.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const totalClaimed = mockClaims.reduce((sum, c) => sum + c.claimAmount, 0)
  const totalApproved = mockClaims.reduce((sum, c) => sum + (c.approvedAmount || 0), 0)
  const pendingCount = mockClaims.filter((c) => c.status === 'pending' || c.status === 'in_review').length

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Insurance Claims</h1>
          <p className="text-muted-foreground">Manage insurance claim submissions and tracking</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Claim
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Claimed</p>
                <p className="text-2xl font-bold">{formatCurrency(totalClaimed)}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Approved</p>
                <p className="text-2xl font-bold">{formatCurrency(totalApproved)}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Claims</p>
                <p className="text-2xl font-bold">{pendingCount}</p>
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
                <p className="text-sm text-muted-foreground">Approval Rate</p>
                <p className="text-2xl font-bold">
                  {((totalApproved / totalClaimed) * 100).toFixed(0)}%
                </p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <FileText className="h-5 w-5 text-info" />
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
                placeholder="Search by patient, claim ID, or insurer..."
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
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_review">In Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="denied">Denied</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Claims Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Claim ID</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Insurer</TableHead>
                <TableHead>Policy #</TableHead>
                <TableHead>Claimed</TableHead>
                <TableHead>Approved</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClaims.map((claim) => {
                const StatusIcon = statusConfig[claim.status as keyof typeof statusConfig].icon
                return (
                  <TableRow key={claim.id}>
                    <TableCell className="font-medium">{claim.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(claim.patient.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{claim.patient.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>{claim.insurer}</TableCell>
                    <TableCell className="font-mono text-sm text-muted-foreground">
                      {claim.policyNumber}
                    </TableCell>
                    <TableCell className="font-semibold">{formatCurrency(claim.claimAmount)}</TableCell>
                    <TableCell>
                      {claim.approvedAmount !== null ? (
                        <span className={claim.approvedAmount > 0 ? 'text-success font-semibold' : 'text-destructive'}>
                          {formatCurrency(claim.approvedAmount)}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={cn('gap-1', statusConfig[claim.status as keyof typeof statusConfig].className)}>
                        <StatusIcon className="h-3 w-3" />
                        {statusConfig[claim.status as keyof typeof statusConfig].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(claim.submittedAt)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Send className="h-4 w-4 mr-2" />
                            Follow Up
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Download className="h-4 w-4 mr-2" />
                            Download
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
