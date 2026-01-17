import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Clock,
  Search,
  Eye,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Building2,
  User,
  Calendar,
  ArrowRight,
} from 'lucide-react'
import { formatCurrency, formatDate, truncateHash, calculateProcessingTime } from '@/lib/utils'

// Mock data
const mockPendingClaims = [
  {
    id: '1',
    claimId: 'CLM-2024-0893',
    patientName: 'Ahmed Khalil',
    hospitalName: 'Apollo Hospital, Chennai',
    procedure: 'Cardiac Bypass Surgery',
    amount: 45000,
    submittedAt: new Date().toISOString(),
    blockchainHash: '0x8a7b3c4d5e6f7890abcd1234efgh5678ijkl9012',
    riskScore: 15,
    slaProgress: 25,
    priority: 'high',
  },
  {
    id: '2',
    claimId: 'CLM-2024-0887',
    patientName: 'David Wilson',
    hospitalName: 'Bumrungrad International, Bangkok',
    procedure: 'Liver Transplant',
    amount: 125000,
    submittedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    blockchainHash: '0x6f7890abcd1234efgh5678ijkl9012mnopqrstuv',
    riskScore: 45,
    slaProgress: 60,
    priority: 'high',
  },
  {
    id: '3',
    claimId: 'CLM-2024-0885',
    patientName: 'Lisa Chen',
    hospitalName: 'Fortis Healthcare, Mumbai',
    procedure: 'Orthopedic Surgery',
    amount: 18500,
    submittedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    blockchainHash: '0x7890abcd1234efgh5678ijkl9012mnopqrstuvwx',
    riskScore: 8,
    slaProgress: 45,
    priority: 'medium',
  },
  {
    id: '4',
    claimId: 'CLM-2024-0884',
    patientName: 'Robert Taylor',
    hospitalName: 'Mount Elizabeth, Singapore',
    procedure: 'Bariatric Surgery',
    amount: 22000,
    submittedAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
    blockchainHash: '0x890abcd1234efgh5678ijkl9012mnopqrstuvwxy',
    riskScore: 22,
    slaProgress: 75,
    priority: 'medium',
  },
  {
    id: '5',
    claimId: 'CLM-2024-0883',
    patientName: 'Jennifer Lee',
    hospitalName: 'Gleneagles Hospital, Malaysia',
    procedure: 'Eye Surgery (LASIK)',
    amount: 4500,
    submittedAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    blockchainHash: '0x90abcd1234efgh5678ijkl9012mnopqrstuvwxyz',
    riskScore: 5,
    slaProgress: 90,
    priority: 'low',
  },
]

const getRiskBadge = (score: number) => {
  if (score >= 40) return { label: 'High Risk', variant: 'destructive' as const }
  if (score >= 20) return { label: 'Medium Risk', variant: 'warning' as const }
  return { label: 'Low Risk', variant: 'success' as const }
}

const getSLAColor = (progress: number) => {
  if (progress >= 80) return 'bg-destructive'
  if (progress >= 60) return 'bg-warning'
  return 'bg-primary'
}

export default function PendingClaims() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const filteredClaims = mockPendingClaims.filter(claim =>
    claim.claimId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.hospitalName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Clock className="h-6 w-6 text-warning" />
            Pending Claims
          </h1>
          <p className="text-muted-foreground">
            Claims awaiting your review and decision
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-2xl font-bold text-warning">{mockPendingClaims.length}</p>
            <p className="text-sm text-muted-foreground">Pending Review</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search pending claims..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Claims Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Review Queue ({filteredClaims.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Claim</TableHead>
                <TableHead>Patient / Hospital</TableHead>
                <TableHead>Procedure</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Risk Score</TableHead>
                <TableHead>SLA Progress</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClaims.map((claim) => {
                const risk = getRiskBadge(claim.riskScore)
                return (
                  <TableRow key={claim.id}>
                    <TableCell>
                      <div>
                        <p className="font-mono font-medium text-primary">{claim.claimId}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {calculateProcessingTime(claim.submittedAt)} in queue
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
                    <TableCell className="font-semibold">
                      {formatCurrency(claim.amount)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {claim.riskScore >= 40 && (
                          <AlertTriangle className="h-4 w-4 text-destructive" />
                        )}
                        <Badge variant={risk.variant}>{risk.label}</Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 w-24">
                        <Progress
                          value={claim.slaProgress}
                          className={`h-2 ${getSLAColor(claim.slaProgress)}`}
                        />
                        <p className="text-[10px] text-muted-foreground text-center">
                          {claim.slaProgress}% of SLA
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8"
                          onClick={() => navigate(`/verification/${claim.id}`)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Review
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 text-success hover:text-success hover:bg-success/10"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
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
