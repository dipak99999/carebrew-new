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
  AlertTriangle,
  Search,
  Eye,
  Building2,
  User,
  Shield,
  AlertOctagon,
  ShieldAlert,
  CheckCircle,
  XCircle,
} from 'lucide-react'
import { formatCurrency, formatDate, truncateHash } from '@/lib/utils'

// Mock data
const mockFlaggedClaims = [
  {
    id: '1',
    claimId: 'CLM-2024-0892',
    patientName: 'Unknown Provider',
    hospitalName: 'Unverified Clinic XYZ',
    procedure: 'Multiple Procedures',
    amount: 85000,
    flaggedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    riskScore: 92,
    flags: ['Unverified Provider', 'High Value', 'Multiple Claims Same Day'],
    fraudType: 'provider',
  },
  {
    id: '2',
    claimId: 'CLM-2024-0891',
    patientName: 'Maria Garcia',
    hospitalName: 'Bumrungrad International, Bangkok',
    procedure: 'Cardiac Surgery',
    amount: 125000,
    flaggedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    riskScore: 78,
    flags: ['Unusually High Cost', 'Short Treatment Duration'],
    fraudType: 'billing',
  },
  {
    id: '3',
    claimId: 'CLM-2024-0890',
    patientName: 'John Doe',
    hospitalName: 'Apollo Hospital, Chennai',
    procedure: 'Knee Replacement',
    amount: 45000,
    flaggedAt: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
    riskScore: 65,
    flags: ['Duplicate Patient ID Pattern'],
    fraudType: 'identity',
  },
  {
    id: '4',
    claimId: 'CLM-2024-0889',
    patientName: 'Sarah Wilson',
    hospitalName: 'Mount Elizabeth, Singapore',
    procedure: 'Spine Surgery',
    amount: 78000,
    flaggedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    riskScore: 58,
    flags: ['Unusual Billing Pattern', 'Previous Rejected Claims'],
    fraudType: 'billing',
  },
]

const fraudTypeConfig: Record<string, { label: string; icon: typeof AlertTriangle; color: string }> = {
  provider: { label: 'Provider Fraud', icon: Building2, color: 'text-destructive' },
  billing: { label: 'Billing Fraud', icon: AlertOctagon, color: 'text-warning' },
  identity: { label: 'Identity Fraud', icon: User, color: 'text-primary' },
}

export default function FlaggedClaims() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const filteredClaims = mockFlaggedClaims.filter(claim =>
    claim.claimId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.patientName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-destructive" />
            Flagged Claims
          </h1>
          <p className="text-muted-foreground">
            AI-flagged suspicious claims requiring investigation
          </p>
        </div>
        <Badge variant="destructive" className="text-lg px-4 py-2">
          {mockFlaggedClaims.length} Alerts
        </Badge>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-destructive/50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-destructive/10">
                <ShieldAlert className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">High Risk</p>
                <p className="text-2xl font-bold text-destructive">
                  {filteredClaims.filter(c => c.riskScore >= 75).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-warning/10">
                <AlertTriangle className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Medium Risk</p>
                <p className="text-2xl font-bold text-warning">
                  {filteredClaims.filter(c => c.riskScore >= 50 && c.riskScore < 75).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Flagged Value</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(filteredClaims.reduce((sum, c) => sum + c.amount, 0))}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-info/10">
                <AlertOctagon className="h-6 w-6 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold">{filteredClaims.length}</p>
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
              placeholder="Search flagged claims..."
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
                <TableHead>Claim</TableHead>
                <TableHead>Patient / Hospital</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Risk Score</TableHead>
                <TableHead>Fraud Type</TableHead>
                <TableHead>Flags</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClaims.map((claim) => {
                const fraudConfig = fraudTypeConfig[claim.fraudType]
                return (
                  <TableRow key={claim.id} className="bg-destructive/5">
                    <TableCell>
                      <div>
                        <p className="font-mono font-medium text-destructive">{claim.claimId}</p>
                        <p className="text-[10px] text-muted-foreground">
                          Flagged {new Date(claim.flaggedAt).toLocaleTimeString()}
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
                    <TableCell className="font-semibold">
                      {formatCurrency(claim.amount)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={`w-12 h-2 rounded-full ${
                          claim.riskScore >= 75 ? 'bg-destructive' :
                          claim.riskScore >= 50 ? 'bg-warning' : 'bg-primary'
                        }`}>
                          <div
                            className="h-full rounded-full bg-foreground/20"
                            style={{ width: `${100 - claim.riskScore}%`, marginLeft: 'auto' }}
                          />
                        </div>
                        <span className={`font-bold ${
                          claim.riskScore >= 75 ? 'text-destructive' :
                          claim.riskScore >= 50 ? 'text-warning' : 'text-primary'
                        }`}>
                          {claim.riskScore}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`gap-1 ${fraudConfig.color}`}>
                        <fraudConfig.icon className="h-3 w-3" />
                        {fraudConfig.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {claim.flags.map((flag, i) => (
                          <Badge key={i} variant="destructive" className="text-[10px]">
                            {flag}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => navigate(`/verification/${claim.id}`)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Investigate
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-success hover:text-success hover:bg-success/10"
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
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
