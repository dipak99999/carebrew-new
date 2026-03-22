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
import { useInsuranceClaims } from '@/hooks/useBilling'
import { usePatients } from '@/hooks/usePatients'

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

  // Fetch claims from API
  const { data: claimsData, isLoading } = useInsuranceClaims({
    status: statusFilter !== 'all' ? statusFilter : undefined,
  })

  // Fetch patients to display patient names
  const { data: patientsData } = usePatients()

  const claims = (() => { const d = claimsData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()
  const patients = (() => { const d = patientsData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()

  // Create a patient map for quick lookups
  const patientMap = new Map(patients.map(p => [p.id, p]))

  // Filter claims by search query
  const filteredClaims = claims.filter((claim) => {
    const patient = patientMap.get(claim.patientId)
    const patientName = patient ? `${patient.firstName} ${patient.lastName}` : ''
    const matchesSearch =
      patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      claim.claimNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      claim.insuranceProvider.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSearch
  })

  const totalClaimed = claims.reduce((sum, c) => sum + c.claimAmount, 0)
  const totalApproved = claims.reduce((sum, c) => sum + (c.approvedAmount || 0), 0)
  const pendingCount = claims.filter((c) => c.status === 'pending' || c.status === 'in_review' || c.status === 'submitted').length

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
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredClaims.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-muted-foreground">No insurance claims found</p>
              <p className="text-sm text-muted-foreground mt-1">
                Try adjusting your search or filters
              </p>
            </div>
          ) : (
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
                  const patient = patientMap.get(claim.patientId)
                  const patientName = patient ? `${patient.firstName} ${patient.lastName}` : 'Unknown Patient'
                  const StatusIcon = statusConfig[claim.status as keyof typeof statusConfig]?.icon || FileText
                  return (
                    <TableRow key={claim.id}>
                      <TableCell className="font-medium">{claim.claimNumber}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs">
                              {getInitials(patientName)}
                            </AvatarFallback>
                          </Avatar>
                          <span>{patientName}</span>
                        </div>
                      </TableCell>
                      <TableCell>{claim.insuranceProvider}</TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {claim.policyNumber}
                      </TableCell>
                      <TableCell className="font-semibold">{formatCurrency(claim.claimAmount)}</TableCell>
                      <TableCell>
                        {claim.approvedAmount !== null && claim.approvedAmount !== undefined ? (
                          <span className={claim.approvedAmount > 0 ? 'text-success font-semibold' : 'text-destructive'}>
                            {formatCurrency(claim.approvedAmount)}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('gap-1', statusConfig[claim.status as keyof typeof statusConfig]?.className || 'bg-muted text-muted-foreground')}>
                          <StatusIcon className="h-3 w-3" />
                          {statusConfig[claim.status as keyof typeof statusConfig]?.label || claim.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {claim.submittedDate ? formatDate(claim.submittedDate) : 'Not submitted'}
                      </TableCell>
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
          )}
        </CardContent>
      </Card>
    </div>
  )
}
