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
  Scale,
  Search,
  Download,
  Eye,
  Building2,
  User,
  Calendar,
  MessageSquare,
  Clock,
  FileText,
} from 'lucide-react'
import { formatCurrency, formatDate, truncateHash } from '@/lib/utils'

// Mock data
const mockDisputedClaims = [
  {
    id: '1',
    claimId: 'CLM-2024-0890',
    patientName: 'Sarah Johnson',
    hospitalName: 'Mount Elizabeth, Singapore',
    procedure: 'Spine Surgery',
    amount: 65000,
    disputedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    disputeReason: 'Amount discrepancy - Provider claims additional complications',
    originalDecision: 'rejected',
    stage: 'under-review',
    stageProgress: 40,
    messages: 5,
    blockchainHash: '0x3c4d5e6f7890abcd1234efgh5678ijkl9012mnop',
  },
  {
    id: '2',
    claimId: 'CLM-2024-0872',
    patientName: 'Robert Anderson',
    hospitalName: 'Apollo Hospital, Chennai',
    procedure: 'Cardiac Stent',
    amount: 28000,
    disputedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    disputeReason: 'Documentation now available for pre-authorization',
    originalDecision: 'rejected',
    stage: 'evidence-review',
    stageProgress: 65,
    messages: 12,
    blockchainHash: '0x4d5e6f7890abcd1234efgh5678ijkl9012mnopqr',
  },
  {
    id: '3',
    claimId: 'CLM-2024-0860',
    patientName: 'Jennifer White',
    hospitalName: 'Bumrungrad International, Bangkok',
    procedure: 'Knee Surgery',
    amount: 35000,
    disputedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
    disputeReason: 'Provider challenging cost assessment',
    originalDecision: 'partial-approval',
    stage: 'arbitration',
    stageProgress: 85,
    messages: 18,
    blockchainHash: '0x5e6f7890abcd1234efgh5678ijkl9012mnopqrst',
  },
  {
    id: '4',
    claimId: 'CLM-2024-0845',
    patientName: 'Daniel Kim',
    hospitalName: 'Fortis Healthcare, Mumbai',
    procedure: 'Liver Biopsy',
    amount: 4500,
    disputedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    disputeReason: 'Patient disputing deductible calculation',
    originalDecision: 'approved',
    stage: 'pending-response',
    stageProgress: 20,
    messages: 3,
    blockchainHash: '0x6f7890abcd1234efgh5678ijkl9012mnopqrstuv',
  },
]

const stageConfig: Record<string, { label: string; color: string }> = {
  'pending-response': { label: 'Pending Response', color: 'bg-muted' },
  'under-review': { label: 'Under Review', color: 'bg-info' },
  'evidence-review': { label: 'Evidence Review', color: 'bg-warning' },
  'arbitration': { label: 'Arbitration', color: 'bg-primary' },
}

const decisionConfig: Record<string, { label: string; variant: 'destructive' | 'success' | 'warning' }> = {
  'rejected': { label: 'Rejected', variant: 'destructive' },
  'approved': { label: 'Approved', variant: 'success' },
  'partial-approval': { label: 'Partial', variant: 'warning' },
}

export default function DisputedClaims() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const filteredClaims = mockDisputedClaims.filter(claim =>
    claim.claimId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.disputeReason.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const totalDisputed = filteredClaims.reduce((sum, claim) => sum + claim.amount, 0)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Scale className="h-6 w-6 text-primary" />
            Disputed Claims
          </h1>
          <p className="text-muted-foreground">
            Claims under dispute or appeal process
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
              <div className="p-3 rounded-xl bg-primary/10">
                <Scale className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Disputes</p>
                <p className="text-2xl font-bold">{filteredClaims.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-warning/10">
                <FileText className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Disputed Value</p>
                <p className="text-2xl font-bold">{formatCurrency(totalDisputed)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-info/10">
                <Clock className="h-6 w-6 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg Resolution Time</p>
                <p className="text-2xl font-bold">12 days</p>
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
              placeholder="Search disputed claims..."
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
                <TableHead>Amount</TableHead>
                <TableHead>Original Decision</TableHead>
                <TableHead>Dispute Reason</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClaims.map((claim) => {
                const stage = stageConfig[claim.stage]
                const decision = decisionConfig[claim.originalDecision]
                return (
                  <TableRow key={claim.id}>
                    <TableCell>
                      <div>
                        <p className="font-mono font-medium text-primary">{claim.claimId}</p>
                        <div className="flex items-center gap-1 text-muted-foreground mt-1">
                          <Calendar className="h-3 w-3" />
                          <span className="text-[10px]">{formatDate(claim.disputedAt)}</span>
                        </div>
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
                    <TableCell className="font-semibold">
                      {formatCurrency(claim.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={decision.variant}>{decision.label}</Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-xs text-muted-foreground max-w-[200px] line-clamp-2">
                        {claim.disputeReason}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-2 w-32">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-[10px]">
                            {stage.label}
                          </Badge>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <MessageSquare className="h-3 w-3" />
                            <span className="text-[10px]">{claim.messages}</span>
                          </div>
                        </div>
                        <Progress value={claim.stageProgress} className="h-1.5" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => navigate(`/verification/${claim.id}`)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Review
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
