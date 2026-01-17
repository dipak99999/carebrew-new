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
  CreditCard,
  Search,
  Download,
  Eye,
  Building2,
  User,
  Calendar,
  DollarSign,
  CheckCircle,
  Send,
  Clock,
} from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

// Mock data
const mockPaymentQueue = [
  {
    id: '1',
    claimId: 'CLM-2024-0891',
    patientName: 'John Smith',
    hospitalName: 'Fortis Healthcare, Mumbai',
    procedure: 'Dental Implants',
    amount: 8500,
    approvedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    bankDetails: 'HDFC ****4521',
    priority: 'normal',
  },
  {
    id: '2',
    claimId: 'CLM-2024-0880',
    patientName: 'James Wilson',
    hospitalName: 'Bumrungrad International, Bangkok',
    procedure: 'Appendectomy',
    amount: 12000,
    approvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    bankDetails: 'SCB ****7893',
    priority: 'high',
  },
  {
    id: '3',
    claimId: 'CLM-2024-0878',
    patientName: 'Emily Davis',
    hospitalName: 'Apollo Hospital, Chennai',
    procedure: 'Cataract Surgery',
    amount: 5200,
    approvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    bankDetails: 'ICICI ****3456',
    priority: 'normal',
  },
  {
    id: '4',
    claimId: 'CLM-2024-0870',
    patientName: 'Thomas Lee',
    hospitalName: 'Gleneagles Hospital, Malaysia',
    procedure: 'Gallbladder Removal',
    amount: 15500,
    approvedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    bankDetails: 'MBB ****6789',
    priority: 'high',
  },
]

export default function PaymentQueue() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedClaims, setSelectedClaims] = useState<string[]>([])

  const filteredClaims = mockPaymentQueue.filter(claim =>
    claim.claimId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.patientName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalPending = filteredClaims.reduce((sum, claim) => sum + claim.amount, 0)

  const toggleSelect = (id: string) => {
    setSelectedClaims(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const selectAll = () => {
    if (selectedClaims.length === filteredClaims.length) {
      setSelectedClaims([])
    } else {
      setSelectedClaims(filteredClaims.map(c => c.id))
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CreditCard className="h-6 w-6 text-primary" />
            Payment Queue
          </h1>
          <p className="text-muted-foreground">
            Approved claims pending payment processing
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button disabled={selectedClaims.length === 0}>
            <Send className="h-4 w-4 mr-2" />
            Process Selected ({selectedClaims.length})
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Payments</p>
                <p className="text-2xl font-bold">{filteredClaims.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-success/10">
                <DollarSign className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Pending Value</p>
                <p className="text-2xl font-bold">{formatCurrency(totalPending)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-warning/10">
                <CreditCard className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">High Priority</p>
                <p className="text-2xl font-bold">
                  {filteredClaims.filter(c => c.priority === 'high').length}
                </p>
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
              placeholder="Search payment queue..."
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
                <TableHead className="w-12">
                  <input
                    type="checkbox"
                    checked={selectedClaims.length === filteredClaims.length}
                    onChange={selectAll}
                    className="rounded border-border"
                  />
                </TableHead>
                <TableHead>Claim ID</TableHead>
                <TableHead>Patient / Hospital</TableHead>
                <TableHead>Procedure</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Bank Details</TableHead>
                <TableHead>Approved</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClaims.map((claim) => (
                <TableRow key={claim.id} className={selectedClaims.includes(claim.id) ? 'bg-primary/5' : ''}>
                  <TableCell>
                    <input
                      type="checkbox"
                      checked={selectedClaims.includes(claim.id)}
                      onChange={() => toggleSelect(claim.id)}
                      className="rounded border-border"
                    />
                  </TableCell>
                  <TableCell>
                    <p className="font-mono font-medium text-primary">{claim.claimId}</p>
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
                    <span className="font-mono text-sm">{claim.bankDetails}</span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span className="text-sm">{formatDate(claim.approvedAt)}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={claim.priority === 'high' ? 'warning' : 'outline'}>
                      {claim.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => navigate(`/verification/${claim.id}`)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" className="text-success">
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
