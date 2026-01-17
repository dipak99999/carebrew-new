import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  CheckCircle,
  Search,
  Download,
  Eye,
  Building2,
  User,
  Calendar,
  DollarSign,
  CreditCard,
} from 'lucide-react'
import { formatCurrency, formatDate, truncateHash } from '@/lib/utils'

// Mock data
const mockApprovedClaims = [
  {
    id: '1',
    claimId: 'CLM-2024-0891',
    patientName: 'John Smith',
    hospitalName: 'Fortis Healthcare, Mumbai',
    procedure: 'Dental Implants',
    amount: 8500,
    approvedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    approvedBy: 'Sarah Johnson',
    paymentStatus: 'paid',
    blockchainHash: '0x2b3c4d5e6f7890abcd1234efgh5678ijkl9012mn',
  },
  {
    id: '2',
    claimId: 'CLM-2024-0888',
    patientName: 'Emily Davis',
    hospitalName: 'Apollo Hospital, Chennai',
    procedure: 'Cataract Surgery',
    amount: 5200,
    approvedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    approvedBy: 'Auto-Approved',
    paymentStatus: 'paid',
    blockchainHash: '0x5e6f7890abcd1234efgh5678ijkl9012mnopqrst',
  },
  {
    id: '3',
    claimId: 'CLM-2024-0880',
    patientName: 'James Wilson',
    hospitalName: 'Bumrungrad International, Bangkok',
    procedure: 'Appendectomy',
    amount: 12000,
    approvedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    approvedBy: 'Michael Chen',
    paymentStatus: 'pending',
    blockchainHash: '0x3c4d5e6f7890abcd1234efgh5678ijkl9012mnop',
  },
  {
    id: '4',
    claimId: 'CLM-2024-0875',
    patientName: 'Amanda Brown',
    hospitalName: 'Mount Elizabeth, Singapore',
    procedure: 'Hernia Repair',
    amount: 9800,
    approvedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    approvedBy: 'Sarah Johnson',
    paymentStatus: 'paid',
    blockchainHash: '0x4d5e6f7890abcd1234efgh5678ijkl9012mnopqr',
  },
  {
    id: '5',
    claimId: 'CLM-2024-0870',
    patientName: 'Thomas Lee',
    hospitalName: 'Gleneagles Hospital, Malaysia',
    procedure: 'Gallbladder Removal',
    amount: 15500,
    approvedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    approvedBy: 'Auto-Approved',
    paymentStatus: 'paid',
    blockchainHash: '0x5e6f7890abcd1234efgh5678ijkl9012mnopqrst',
  },
]

const paymentStatusConfig = {
  paid: { label: 'Paid', variant: 'success' as const, icon: DollarSign },
  pending: { label: 'Payment Pending', variant: 'warning' as const, icon: CreditCard },
}

export default function ApprovedClaims() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const filteredClaims = mockApprovedClaims.filter(claim =>
    claim.claimId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.hospitalName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalApproved = filteredClaims.reduce((sum, claim) => sum + claim.amount, 0)
  const paidCount = filteredClaims.filter(c => c.paymentStatus === 'paid').length

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CheckCircle className="h-6 w-6 text-success" />
            Approved Claims
          </h1>
          <p className="text-muted-foreground">
            Claims that have been approved for payment
          </p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Approved</p>
                <p className="text-2xl font-bold">{filteredClaims.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-2xl font-bold">{formatCurrency(totalApproved)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-success/10">
                <CreditCard className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Payments Complete</p>
                <p className="text-2xl font-bold">{paidCount}/{filteredClaims.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search approved claims..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Claims Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Claim ID</TableHead>
                <TableHead>Patient / Hospital</TableHead>
                <TableHead>Procedure</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Approved By</TableHead>
                <TableHead>Approved Date</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClaims.map((claim) => {
                const payment = paymentStatusConfig[claim.paymentStatus as keyof typeof paymentStatusConfig]
                return (
                  <TableRow key={claim.id}>
                    <TableCell>
                      <div>
                        <p className="font-mono font-medium text-primary">{claim.claimId}</p>
                        <p className="text-[10px] text-muted-foreground font-mono">
                          {truncateHash(claim.blockchainHash)}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <User className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm">{claim.patientName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground max-w-[180px] truncate">
                            {claim.hospitalName}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{claim.procedure}</TableCell>
                    <TableCell className="font-semibold text-success">
                      {formatCurrency(claim.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={claim.approvedBy === 'Auto-Approved' ? 'info' : 'outline'}>
                        {claim.approvedBy}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span className="text-sm">{formatDate(claim.approvedAt)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={payment.variant} className="gap-1">
                        <payment.icon className="h-3 w-3" />
                        {payment.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => navigate(`/verification/${claim.id}`)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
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
