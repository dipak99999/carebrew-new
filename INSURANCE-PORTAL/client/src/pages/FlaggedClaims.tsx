import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fraudService } from '@/services/fraud.service'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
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
  Loader2,
} from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { FraudAlert } from '@/types'

// Fallback data when API unavailable
const fallbackFlaggedClaims = [
  {
    id: '1',
    claimId: 'CLM-2024-0892',
    alertType: 'provider_risk' as const,
    severity: 'critical' as const,
    status: 'new' as const,
    riskScore: 92,
    description: 'Unverified provider with multiple claims same day',
    indicators: ['Unverified Provider', 'High Value', 'Multiple Claims Same Day'],
    createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

const fraudTypeConfig: Record<string, { label: string; icon: typeof AlertTriangle; color: string }> = {
  provider_risk: { label: 'Provider Fraud', icon: Building2, color: 'text-destructive' },
  unverified_provider: { label: 'Unverified Provider', icon: Building2, color: 'text-destructive' },
  amount_anomaly: { label: 'Billing Anomaly', icon: AlertOctagon, color: 'text-warning' },
  duplicate_claim: { label: 'Duplicate Claim', icon: AlertTriangle, color: 'text-warning' },
  frequency_anomaly: { label: 'Frequency Anomaly', icon: AlertTriangle, color: 'text-primary' },
  pattern_match: { label: 'Pattern Match', icon: Shield, color: 'text-primary' },
  high_risk_score: { label: 'High Risk', icon: ShieldAlert, color: 'text-destructive' },
}

export default function FlaggedClaims() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')

  // Fetch fraud alerts
  const { data: alertsResponse, isLoading } = useQuery({
    queryKey: ['fraud-alerts'],
    queryFn: async () => {
      const response = await fraudService.getAlerts()
      return response
    },
  })

  // Investigate mutation
  const investigateMutation = useMutation({
    mutationFn: ({ id, notes }: { id: string; notes: string }) =>
      fraudService.investigateAlert(id, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fraud-alerts'] })
      toast.success('Investigation started')
    },
    onError: () => toast.error('Failed to start investigation'),
  })

  // Resolve mutation
  const resolveMutation = useMutation({
    mutationFn: ({ id, resolution, isFraudulent }: { id: string; resolution: string; isFraudulent: boolean }) =>
      fraudService.resolveAlert(id, resolution, isFraudulent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fraud-alerts'] })
      toast.success('Alert resolved')
    },
    onError: () => toast.error('Failed to resolve alert'),
  })

  const alerts: any[] = alertsResponse?.data || fallbackFlaggedClaims

  const filteredClaims = alerts.filter((alert: any) =>
    (alert.claimId || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (alert.description || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading flagged claims...</p>
        </div>
      </div>
    )
  }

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
          {filteredClaims.length} Alerts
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
                  {filteredClaims.filter((c: any) => c.riskScore >= 75).length}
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
                  {filteredClaims.filter((c: any) => c.riskScore >= 50 && c.riskScore < 75).length}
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
                <p className="text-sm text-muted-foreground">Total Flagged</p>
                <p className="text-2xl font-bold">{filteredClaims.length}</p>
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
                <p className="text-sm text-muted-foreground">Investigating</p>
                <p className="text-2xl font-bold">
                  {filteredClaims.filter((c: any) => c.status === 'investigating').length}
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
                <TableHead>Description</TableHead>
                <TableHead>Risk Score</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Indicators</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClaims.map((alert: any) => {
                const fraudConfig = fraudTypeConfig[alert.alertType] || fraudTypeConfig['high_risk_score']
                return (
                  <TableRow key={alert.id} className="bg-destructive/5">
                    <TableCell>
                      <div>
                        <p className="font-mono font-medium text-destructive">{alert.claimId || `Alert #${alert.id}`}</p>
                        <p className="text-[10px] text-muted-foreground">
                          Flagged {formatDate(alert.createdAt)}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm max-w-[200px] truncate">{alert.description}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={`w-12 h-2 rounded-full ${
                          alert.riskScore >= 75 ? 'bg-destructive' :
                          alert.riskScore >= 50 ? 'bg-warning' : 'bg-primary'
                        }`}>
                          <div
                            className="h-full rounded-full bg-foreground/20"
                            style={{ width: `${100 - alert.riskScore}%`, marginLeft: 'auto' }}
                          />
                        </div>
                        <span className={`font-bold ${
                          alert.riskScore >= 75 ? 'text-destructive' :
                          alert.riskScore >= 50 ? 'text-warning' : 'text-primary'
                        }`}>
                          {alert.riskScore}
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
                      <Badge variant={
                        alert.status === 'resolved' ? 'success' :
                        alert.status === 'investigating' ? 'info' :
                        'warning'
                      }>
                        {alert.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {(alert.indicators || []).slice(0, 3).map((flag: string, i: number) => (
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
                          onClick={() => navigate(`/verification/${alert.claimId || alert.id}`)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        {alert.status === 'new' && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-info hover:text-info hover:bg-info/10"
                            onClick={() => investigateMutation.mutate({ id: alert.id, notes: 'Started investigation' })}
                            disabled={investigateMutation.isPending}
                          >
                            <Search className="h-4 w-4" />
                          </Button>
                        )}
                        {alert.status === 'investigating' && (
                          <>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-success hover:text-success hover:bg-success/10"
                              onClick={() => resolveMutation.mutate({ id: alert.id, resolution: 'False positive', isFraudulent: false })}
                              disabled={resolveMutation.isPending}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => resolveMutation.mutate({ id: alert.id, resolution: 'Confirmed fraud', isFraudulent: true })}
                              disabled={resolveMutation.isPending}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredClaims.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No flagged claims found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
