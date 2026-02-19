import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { claimsService } from '@/services/claims.service'
import { fraudService } from '@/services/fraud.service'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import {
  ArrowLeft,
  FileText,
  User,
  Building2,
  Stethoscope,
  Shield,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  Link as LinkIcon,
  Copy,
  ExternalLink,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Award,
  Verified,
  Loader2,
} from 'lucide-react'
import { formatCurrency, formatDate, truncateHash } from '@/lib/utils'

const statusConfig: Record<string, { label: string; variant: 'pending' | 'info' | 'approved' | 'rejected' | 'warning'; icon: typeof Clock }> = {
  'draft': { label: 'Draft', variant: 'pending', icon: Clock },
  'submitted': { label: 'Submitted', variant: 'info', icon: FileText },
  'pending': { label: 'Pending Review', variant: 'pending', icon: Clock },
  'under_review': { label: 'Under Review', variant: 'info', icon: FileText },
  'pending_documents': { label: 'Pending Documents', variant: 'warning', icon: AlertTriangle },
  'verified': { label: 'Verified', variant: 'approved', icon: CheckCircle },
  'approved': { label: 'Approved', variant: 'approved', icon: CheckCircle },
  'rejected': { label: 'Rejected', variant: 'rejected', icon: XCircle },
  'disputed': { label: 'Disputed', variant: 'warning', icon: AlertTriangle },
  'paid': { label: 'Paid', variant: 'approved', icon: CheckCircle },
}

export default function ClaimDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [approveAmount, setApproveAmount] = useState('')
  const [rejectReason, setRejectReason] = useState('')
  const [showApproveForm, setShowApproveForm] = useState(false)
  const [showRejectForm, setShowRejectForm] = useState(false)

  // Fetch claim data
  const { data: claimResponse, isLoading: claimLoading } = useQuery({
    queryKey: ['claim', id],
    queryFn: async () => {
      const response = await claimsService.getClaimById(id!)
      return response.data
    },
    enabled: !!id,
  })

  // Fetch risk score
  const { data: riskData } = useQuery({
    queryKey: ['risk-score', id],
    queryFn: async () => {
      const response = await fraudService.getRiskScore(id!)
      return response.data
    },
    enabled: !!id,
  })

  // Fetch documents
  const { data: documentsData } = useQuery({
    queryKey: ['claim-documents', id],
    queryFn: async () => {
      const response = await claimsService.getDocuments(id!)
      return response.data
    },
    enabled: !!id,
  })

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: (data: { approvedAmount: number; notes?: string }) =>
      claimsService.approveClaim(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['claim', id] })
      toast.success('Claim approved successfully')
      setShowApproveForm(false)
    },
    onError: () => toast.error('Failed to approve claim'),
  })

  // Reject mutation
  const rejectMutation = useMutation({
    mutationFn: (data: { reason: string }) =>
      claimsService.rejectClaim(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['claim', id] })
      toast.success('Claim rejected')
      setShowRejectForm(false)
    },
    onError: () => toast.error('Failed to reject claim'),
  })

  if (claimLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading claim details...</p>
        </div>
      </div>
    )
  }

  const claim = claimResponse
  if (!claim) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <XCircle className="h-12 w-12 text-muted-foreground" />
        <p className="text-muted-foreground">Claim not found</p>
        <Button variant="outline" onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    )
  }

  const status = statusConfig[claim.status] || statusConfig['pending']
  const riskScore = riskData?.riskScore ?? claim.fraudScore ?? 0
  const riskLevel = riskScore >= 75 ? 'critical' : riskScore >= 50 ? 'high' : riskScore >= 25 ? 'medium' : 'low'
  const documents = documentsData || claim.documents || []
  const claimedAmount = claim.claimedAmount || claim.amount || 0

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold font-mono">{claim.claimNumber || claim.claimId}</h1>
              <Badge variant={status.variant} className="gap-1">
                <status.icon className="h-3 w-3" />
                {status.label}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1">
              Submitted {formatDate(claim.submittedAt)}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {!showRejectForm && !showApproveForm && (
            <>
              <Button variant="outline" onClick={() => setShowRejectForm(true)}>
                <XCircle className="h-4 w-4 mr-2" />
                Reject
              </Button>
              <Button onClick={() => { setShowApproveForm(true); setApproveAmount(String(claimedAmount)) }}>
                <CheckCircle className="h-4 w-4 mr-2" />
                Approve
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Approve Form */}
      {showApproveForm && (
        <Card className="border-success/50">
          <CardContent className="pt-6">
            <div className="flex items-end gap-4">
              <div className="flex-1 space-y-2">
                <label className="text-sm font-medium">Approved Amount ($)</label>
                <Input
                  type="number"
                  value={approveAmount}
                  onChange={(e) => setApproveAmount(e.target.value)}
                  placeholder="Enter approved amount"
                />
              </div>
              <Button
                onClick={() => approveMutation.mutate({ approvedAmount: Number(approveAmount) })}
                disabled={approveMutation.isPending || !approveAmount}
              >
                {approveMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Confirm Approve
              </Button>
              <Button variant="outline" onClick={() => setShowApproveForm(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reject Form */}
      {showRejectForm && (
        <Card className="border-destructive/50">
          <CardContent className="pt-6">
            <div className="flex items-end gap-4">
              <div className="flex-1 space-y-2">
                <label className="text-sm font-medium">Rejection Reason</label>
                <Input
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Enter reason for rejection"
                />
              </div>
              <Button
                variant="destructive"
                onClick={() => rejectMutation.mutate({ reason: rejectReason })}
                disabled={rejectMutation.isPending || !rejectReason}
              >
                {rejectMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Confirm Reject
              </Button>
              <Button variant="outline" onClick={() => setShowRejectForm(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Claim Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Claim Amount</p>
                <p className="text-xl font-bold">{formatCurrency(claimedAmount)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-info/10">
                <User className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Patient</p>
                <p className="text-lg font-semibold">{claim.patientName || claim.patientId}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-success/10">
                <Building2 className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Hospital</p>
                <p className="text-lg font-semibold truncate max-w-[150px]">{claim.hospitalName || claim.providerName || claim.providerId}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${riskLevel === 'low' ? 'bg-success/10' : riskLevel === 'medium' ? 'bg-warning/10' : 'bg-destructive/10'}`}>
                <Shield className={`h-5 w-5 ${riskLevel === 'low' ? 'text-success' : riskLevel === 'medium' ? 'text-warning' : 'text-destructive'}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Risk Score</p>
                <p className="text-xl font-bold">{riskScore}/100</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Verification Tabs */}
      <Tabs defaultValue="details" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="details">Claim Details</TabsTrigger>
          <TabsTrigger value="patient">Patient Records</TabsTrigger>
          <TabsTrigger value="blockchain">Blockchain Proof</TabsTrigger>
          <TabsTrigger value="hospital">Hospital</TabsTrigger>
          <TabsTrigger value="doctor">Doctor</TabsTrigger>
          <TabsTrigger value="cost">Cost Analysis</TabsTrigger>
        </TabsList>

        {/* Claim Details Tab */}
        <TabsContent value="details">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Treatment Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Procedure</p>
                    <p className="font-medium">{claim.procedureDescription || claim.procedure || 'N/A'}</p>
                    {claim.procedureCode && <p className="text-xs text-muted-foreground font-mono">{claim.procedureCode}</p>}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Diagnosis</p>
                    <p className="font-medium">{claim.diagnosisDescription || 'N/A'}</p>
                    <p className="text-xs text-muted-foreground font-mono">{claim.diagnosisCode}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Treatment Date</p>
                    <p className="font-medium">{formatDate(claim.treatmentDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Claim Type</p>
                    <p className="font-medium capitalize">{claim.claimType?.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Priority</p>
                    <Badge variant={claim.priority === 'urgent' || claim.priority === 'high' ? 'warning' : 'outline'}>
                      {claim.priority}
                    </Badge>
                  </div>
                  {claim.assignedToName && (
                    <div>
                      <p className="text-sm text-muted-foreground">Assigned To</p>
                      <p className="font-medium">{claim.assignedToName}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  Risk Assessment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <span className="font-medium">Overall Risk Score</span>
                  <span className={`text-lg font-bold ${riskLevel === 'low' ? 'text-success' : riskLevel === 'medium' ? 'text-warning' : 'text-destructive'}`}>
                    {riskScore}/100 ({riskLevel})
                  </span>
                </div>
                {riskData?.factors && riskData.factors.map((factor: any, i: number) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {(factor.score || factor.weight || 0) < 25 ? (
                        <CheckCircle className="h-4 w-4 text-success" />
                      ) : (factor.score || factor.weight || 0) < 50 ? (
                        <AlertTriangle className="h-4 w-4 text-warning" />
                      ) : (
                        <XCircle className="h-4 w-4 text-destructive" />
                      )}
                      <span className="text-sm">{factor.name || factor.factor}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{factor.score || factor.weight}%</span>
                  </div>
                ))}
                {!riskData?.factors && (
                  <p className="text-sm text-muted-foreground">Detailed risk factors will appear after fraud scan.</p>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Documents ({documents.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {documents.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {documents.map((doc: any, i: number) => (
                      <div key={doc.id || i} className="p-4 rounded-lg border border-border/50 hover:border-primary/30 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                          <Badge variant="success" className="text-[10px]">Uploaded</Badge>
                        </div>
                        <p className="font-medium text-sm">{doc.fileName || doc.documentType?.replace('_', ' ')}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          {doc.uploadedAt ? formatDate(doc.uploadedAt) : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm">No documents uploaded yet.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Patient Records Tab */}
        <TabsContent value="patient">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Patient Information
              </CardTitle>
              <CardDescription>Policy holder and coverage details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Personal Details</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Full Name</p>
                      <p className="font-medium">{claim.patientName || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Patient ID</p>
                      <p className="font-mono">{claim.patientId}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Policy Details</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Policy Number</p>
                      <p className="font-mono">{claim.policyNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Claim Type</p>
                      <Badge variant="outline" className="capitalize">{claim.claimType?.replace('_', ' ')}</Badge>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Claim Financials</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Claimed Amount</p>
                      <p className="font-semibold text-lg">{formatCurrency(claimedAmount)}</p>
                    </div>
                    {claim.approvedAmount != null && (
                      <div>
                        <p className="text-sm text-muted-foreground">Approved Amount</p>
                        <p className="font-medium text-success">{formatCurrency(claim.approvedAmount)}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-muted-foreground">Deductible</p>
                      <p className="font-medium">{formatCurrency(claim.deductible || 0)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Co-Insurance</p>
                      <p className="font-medium">{claim.coInsurance || 0}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Blockchain Proof Tab */}
        <TabsContent value="blockchain">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <LinkIcon className="h-5 w-5 text-primary" />
                Blockchain Verification
              </CardTitle>
              <CardDescription>On-chain proof of treatment and records</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {claim.blockchainVerified ? (
                <div className="p-4 rounded-lg bg-success/5 border border-success/20">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-6 w-6 text-success" />
                    <div>
                      <p className="font-semibold text-success">Blockchain Verified</p>
                      <p className="text-sm text-muted-foreground">Records have been anchored on-chain</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-warning/5 border border-warning/20">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="h-6 w-6 text-warning" />
                    <div>
                      <p className="font-semibold text-warning">Not Yet Verified</p>
                      <p className="text-sm text-muted-foreground">Blockchain verification pending</p>
                    </div>
                  </div>
                </div>
              )}

              {claim.blockchainHash && (
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Claim Hash</h4>
                  <div className="p-4 rounded-lg bg-muted/50 font-mono text-sm break-all">
                    {claim.blockchainHash}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-2"
                      onClick={() => {
                        navigator.clipboard.writeText(claim.blockchainHash!)
                        toast.success('Hash copied!')
                      }}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )}

              {!claim.blockchainHash && (
                <p className="text-muted-foreground text-sm">No blockchain hash available for this claim.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hospital Tab */}
        <TabsContent value="hospital">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Hospital / Provider Information
              </CardTitle>
              <CardDescription>Provider credentials and verification</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Building2 className="h-8 w-8 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold">{claim.hospitalName || claim.providerName || 'Unknown Provider'}</h3>
                    <p className="text-muted-foreground font-mono text-sm">{claim.providerId}</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Detailed provider information is available in the Provider Network section.
                </p>
                <Button variant="outline" onClick={() => navigate('/providers')}>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Provider Network
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Doctor Tab */}
        <TabsContent value="doctor">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-primary" />
                Doctor Information
              </CardTitle>
              <CardDescription>Physician credentials and verification</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Doctor verification details are linked to the provider. Visit Provider Network for full credentials.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Procedure</p>
                    <p className="font-medium">{claim.procedureDescription || claim.procedure || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Diagnosis</p>
                    <p className="font-medium">{claim.diagnosisDescription || claim.diagnosisCode}</p>
                  </div>
                </div>
                <Button variant="outline" onClick={() => navigate('/providers')}>
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Provider Details
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cost Analysis Tab */}
        <TabsContent value="cost">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-primary" />
                Cost Analysis
              </CardTitle>
              <CardDescription>Claim financial breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Financial Summary</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <span>Claimed Amount</span>
                      <span className="font-semibold">{formatCurrency(claimedAmount)}</span>
                    </div>
                    {claim.approvedAmount != null && (
                      <div className="flex items-center justify-between py-2 border-b border-border/50">
                        <span>Approved Amount</span>
                        <span className="font-semibold text-success">{formatCurrency(claim.approvedAmount)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <span>Deductible</span>
                      <span className="font-semibold">{formatCurrency(claim.deductible || 0)}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <span>Co-Insurance</span>
                      <span className="font-semibold">{claim.coInsurance || 0}%</span>
                    </div>
                    {claim.rejectionReason && (
                      <div className="flex items-center justify-between py-2 border-b border-border/50">
                        <span>Rejection Reason</span>
                        <span className="font-medium text-destructive">{claim.rejectionReason}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Status Timeline</h4>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm text-muted-foreground">Submitted</p>
                        <p className="font-medium">{formatDate(claim.submittedAt || claim.createdAt)}</p>
                      </div>
                    </div>
                    {claim.verifiedAt && (
                      <div className="flex items-center gap-3">
                        <CheckCircle className="h-4 w-4 text-success" />
                        <div>
                          <p className="text-sm text-muted-foreground">Verified</p>
                          <p className="font-medium">{formatDate(claim.verifiedAt)}</p>
                        </div>
                      </div>
                    )}
                    {claim.approvedAt && (
                      <div className="flex items-center gap-3">
                        <CheckCircle className="h-4 w-4 text-success" />
                        <div>
                          <p className="text-sm text-muted-foreground">Approved</p>
                          <p className="font-medium">{formatDate(claim.approvedAt)}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
