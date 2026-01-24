import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { claimsService } from '@/services/claims.service'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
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
  FileText,
  Search,
  Filter,
  Download,
  Eye,
  MoreHorizontal,
  Building2,
  User,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatCurrency, formatDate, truncateHash } from '@/lib/utils'

// Mock data
const mockClaims = [
  {
    id: '1',
    claimId: 'CLM-2024-0893',
    patientName: 'Ahmed Khalil',
    hospitalName: 'Apollo Hospital, Chennai',
    procedure: 'Cardiac Bypass Surgery',
    amount: 45000,
    status: 'pending',
    submittedAt: new Date().toISOString(),
    blockchainHash: '0x8a7b3c4d5e6f7890abcd1234efgh5678ijkl9012',
  },
  {
    id: '2',
    claimId: 'CLM-2024-0892',
    patientName: 'Maria Garcia',
    hospitalName: 'Bumrungrad International, Bangkok',
    procedure: 'Knee Replacement',
    amount: 28000,
    status: 'under-review',
    submittedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    blockchainHash: '0x1a2b3c4d5e6f7890abcd1234efgh5678ijkl9012',
  },
  {
    id: '3',
    claimId: 'CLM-2024-0891',
    patientName: 'John Smith',
    hospitalName: 'Fortis Healthcare, Mumbai',
    procedure: 'Dental Implants',
    amount: 8500,
    status: 'approved',
    submittedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    blockchainHash: '0x2b3c4d5e6f7890abcd1234efgh5678ijkl9012mn',
  },
  {
    id: '4',
    claimId: 'CLM-2024-0890',
    patientName: 'Sarah Johnson',
    hospitalName: 'Mount Elizabeth, Singapore',
    procedure: 'Spine Surgery',
    amount: 65000,
    status: 'disputed',
    submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    blockchainHash: '0x3c4d5e6f7890abcd1234efgh5678ijkl9012mnop',
  },
  {
    id: '5',
    claimId: 'CLM-2024-0889',
    patientName: 'Michael Brown',
    hospitalName: 'Gleneagles Hospital, Malaysia',
    procedure: 'Hip Replacement',
    amount: 32000,
    status: 'rejected',
    submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    blockchainHash: '0x4d5e6f7890abcd1234efgh5678ijkl9012mnopqr',
  },
  {
    id: '6',
    claimId: 'CLM-2024-0888',
    patientName: 'Emily Davis',
    hospitalName: 'Apollo Hospital, Chennai',
    procedure: 'Cataract Surgery',
    amount: 5200,
    status: 'approved',
    submittedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    blockchainHash: '0x5e6f7890abcd1234efgh5678ijkl9012mnopqrst',
  },
  {
    id: '7',
    claimId: 'CLM-2024-0887',
    patientName: 'David Wilson',
    hospitalName: 'Bumrungrad International, Bangkok',
    procedure: 'Liver Transplant',
    amount: 125000,
    status: 'pending',
    submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    blockchainHash: '0x6f7890abcd1234efgh5678ijkl9012mnopqrstuv',
  },
]

const statusConfig: Record<string, { label: string; variant: 'pending' | 'info' | 'approved' | 'rejected' | 'warning' }> = {
  'pending': { label: 'Pending', variant: 'pending' },
  'under-review': { label: 'Under Review', variant: 'info' },
  'approved': { label: 'Approved', variant: 'approved' },
  'rejected': { label: 'Rejected', variant: 'rejected' },
  'disputed': { label: 'Disputed', variant: 'warning' },
}

export default function AllClaims() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  // Fetch claims from API
  const { data: claimsData, isLoading } = useQuery({
    queryKey: ['claims', statusFilter, searchQuery, currentPage],
    queryFn: async () => {
      const filters: any = {
        page: currentPage,
        limit: 10,
      }

      if (statusFilter !== 'all') {
        filters.status = statusFilter
      }

      if (searchQuery) {
        filters.search = searchQuery
      }

      const response = await claimsService.getClaims(filters)
      return response
    },
  })

  const claims = claimsData?.data || mockClaims
  const filteredClaims = claims

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6 text-primary" />
            All Claims
          </h1>
          <p className="text-muted-foreground">
            View and manage all insurance claims
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => navigate('/claims/new')}>
            <FileText className="h-4 w-4 mr-2" />
            New Claim
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by claim ID, patient, or hospital..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="under-review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="disputed">Disputed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Claims Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Claims ({filteredClaims.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Claim ID</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Hospital</TableHead>
                <TableHead>Procedure</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClaims.map((claim) => {
                const status = statusConfig[claim.status]
                return (
                  <TableRow
                    key={claim.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/verification/${claim.id}`)}
                  >
                    <TableCell>
                      <div>
                        <p className="font-mono font-medium text-primary">{claim.claimId}</p>
                        {claim.blockchainHash && (
                          <p className="text-[10px] text-muted-foreground font-mono">
                            {truncateHash(claim.blockchainHash)}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span>{claim.patientName}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        <span className="max-w-[200px] truncate">{claim.hospitalName}</span>
                      </div>
                    </TableCell>
                    <TableCell>{claim.procedure}</TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(claim.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span className="text-sm">{formatDate(claim.submittedAt)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => navigate(`/verification/${claim.id}`)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <p className="text-sm text-muted-foreground">
              Showing 1-{filteredClaims.length} of {filteredClaims.length} claims
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" disabled>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
