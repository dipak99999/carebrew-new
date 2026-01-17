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
  XCircle,
  Search,
  Download,
  Eye,
  Building2,
  User,
  Calendar,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react'
import { formatCurrency, formatDate, truncateHash } from '@/lib/utils'

// Mock data
const mockRejectedClaims = [
  {
    id: '1',
    claimId: 'CLM-2024-0889',
    patientName: 'Michael Brown',
    hospitalName: 'Gleneagles Hospital, Malaysia',
    procedure: 'Hip Replacement',
    amount: 32000,
    rejectedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    rejectedBy: 'Sarah Johnson',
    reason: 'Pre-existing condition not covered',
    reasonCode: 'PE-001',
    canAppeal: true,
    blockchainHash: '0x4d5e6f7890abcd1234efgh5678ijkl9012mnopqr',
  },
  {
    id: '2',
    claimId: 'CLM-2024-0878',
    patientName: 'Patricia Wilson',
    hospitalName: 'Apollo Hospital, Chennai',
    procedure: 'Cosmetic Surgery',
    amount: 15000,
    rejectedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    rejectedBy: 'Auto-Rejected',
    reason: 'Procedure not covered under policy',
    reasonCode: 'NC-002',
    canAppeal: false,
    blockchainHash: '0x6f7890abcd1234efgh5678ijkl9012mnopqrstuv',
  },
  {
    id: '3',
    claimId: 'CLM-2024-0865',
    patientName: 'Kevin Martinez',
    hospitalName: 'Bumrungrad International, Bangkok',
    procedure: 'Dental Crown',
    amount: 2500,
    rejectedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    rejectedBy: 'Michael Chen',
    reason: 'Insufficient documentation',
    reasonCode: 'DOC-003',
    canAppeal: true,
    blockchainHash: '0x7890abcd1234efgh5678ijkl9012mnopqrstuvwx',
  },
  {
    id: '4',
    claimId: 'CLM-2024-0850',
    patientName: 'Nancy Thompson',
    hospitalName: 'Mount Elizabeth, Singapore',
    procedure: 'Experimental Treatment',
    amount: 85000,
    rejectedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    rejectedBy: 'Sarah Johnson',
    reason: 'Treatment not FDA approved',
    reasonCode: 'EXP-001',
    canAppeal: true,
    blockchainHash: '0x890abcd1234efgh5678ijkl9012mnopqrstuvwxy',
  },
  {
    id: '5',
    claimId: 'CLM-2024-0842',
    patientName: 'Steven Adams',
    hospitalName: 'Fortis Healthcare, Mumbai',
    procedure: 'Routine Checkup',
    amount: 450,
    rejectedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    rejectedBy: 'Auto-Rejected',
    reason: 'Below deductible threshold',
    reasonCode: 'DED-001',
    canAppeal: false,
    blockchainHash: '0x90abcd1234efgh5678ijkl9012mnopqrstuvwxyz',
  },
]

const reasonColors: Record<string, string> = {
  'PE': 'bg-warning/10 text-warning border-warning/20',
  'NC': 'bg-destructive/10 text-destructive border-destructive/20',
  'DOC': 'bg-info/10 text-info border-info/20',
  'EXP': 'bg-primary/10 text-primary border-primary/20',
  'DED': 'bg-muted text-muted-foreground border-border',
}

export default function RejectedClaims() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const filteredClaims = mockRejectedClaims.filter(claim =>
    claim.claimId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.reason.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalRejected = filteredClaims.reduce((sum, claim) => sum + claim.amount, 0)
  const appealableCount = filteredClaims.filter(c => c.canAppeal).length

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <XCircle className="h-6 w-6 text-destructive" />
            Rejected Claims
          </h1>
          <p className="text-muted-foreground">
            Claims that have been rejected with documented reasons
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
              <div className="p-3 rounded-xl bg-destructive/10">
                <XCircle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Rejected</p>
                <p className="text-2xl font-bold">{filteredClaims.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-destructive/10">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Rejected Value</p>
                <p className="text-2xl font-bold">{formatCurrency(totalRejected)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-warning/10">
                <RotateCcw className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Can Appeal</p>
                <p className="text-2xl font-bold">{appealableCount}</p>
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
              placeholder="Search rejected claims or reasons..."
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
                <TableHead>Rejection Reason</TableHead>
                <TableHead>Rejected Date</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClaims.map((claim) => {
                const reasonPrefix = claim.reasonCode.split('-')[0]
                const colorClass = reasonColors[reasonPrefix] || reasonColors['DED']
                return (
                  <TableRow key={claim.id}>
                    <TableCell>
                      <div>
                        <p className="font-mono font-medium text-destructive">{claim.claimId}</p>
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
                    <TableCell className="font-semibold text-destructive">
                      {formatCurrency(claim.amount)}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <Badge variant="outline" className={`text-[10px] ${colorClass}`}>
                          {claim.reasonCode}
                        </Badge>
                        <p className="text-xs text-muted-foreground max-w-[200px]">
                          {claim.reason}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          <span className="text-sm">{formatDate(claim.rejectedAt)}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">by {claim.rejectedBy}</p>
                      </div>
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
                        {claim.canAppeal && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-warning hover:text-warning hover:bg-warning/10"
                          >
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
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
