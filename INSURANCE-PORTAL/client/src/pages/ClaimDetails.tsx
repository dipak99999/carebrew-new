import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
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
} from 'lucide-react'
import { formatCurrency, formatDate, truncateHash } from '@/lib/utils'

// Mock claim data
const mockClaim = {
  id: '1',
  claimId: 'CLM-2024-0893',
  status: 'pending',
  amount: 45000,
  submittedAt: new Date().toISOString(),
  blockchainHash: '0x8a7b3c4d5e6f7890abcd1234efgh5678ijkl9012',
  transactionHash: '0xdef456789012345678901234567890123456789012345678901234567890abcd',

  // Patient Info
  patient: {
    name: 'Ahmed Khalil',
    id: 'PAT-2024-0156',
    dateOfBirth: '1985-03-15',
    nationality: 'UAE',
    policyNumber: 'POL-GHI-2024-78956',
    policyType: 'Premium International',
    coverageLimit: 500000,
    usedCoverage: 125000,
  },

  // Treatment Info
  treatment: {
    procedure: 'Cardiac Bypass Surgery',
    procedureCode: 'CPT-33533',
    diagnosis: 'Coronary Artery Disease',
    diagnosisCode: 'ICD-10-I25.1',
    treatmentDate: '2024-01-20',
    dischargeDate: '2024-01-28',
    lengthOfStay: 8,
  },

  // Hospital Info
  hospital: {
    name: 'Apollo Hospital, Chennai',
    id: 'HOSP-APL-CHN-001',
    address: 'Greams Road, Chennai 600006, India',
    phone: '+91 44 2829 0200',
    email: 'international@apollohospitals.com',
    accreditations: ['JCI', 'NABH', 'ISO 9001'],
    blockchainVerified: true,
    verificationDate: '2023-06-15',
    rating: 4.8,
    totalClaims: 1250,
    approvalRate: 92,
  },

  // Doctor Info
  doctor: {
    name: 'Dr. Rajesh Patel',
    id: 'DOC-APL-4521',
    specialty: 'Interventional Cardiologist',
    qualifications: ['MD', 'DM Cardiology', 'FACC'],
    experience: 22,
    hospital: 'Apollo Hospital, Chennai',
    blockchainVerified: true,
    verificationDate: '2023-08-20',
    licensesVerified: true,
    totalProcedures: 3500,
    successRate: 98.5,
  },

  // Cost Breakdown
  costs: {
    procedureCost: 32000,
    roomCharges: 4800,
    medication: 3200,
    diagnostics: 2500,
    doctorFees: 2500,
    total: 45000,
    marketAverage: 42000,
    variance: 7.1,
  },

  // Risk Assessment
  risk: {
    score: 15,
    level: 'low',
    factors: [
      { factor: 'Provider Verified', status: 'pass', weight: 20 },
      { factor: 'Cost Within Range', status: 'pass', weight: 20 },
      { factor: 'Documentation Complete', status: 'pass', weight: 25 },
      { factor: 'No Duplicate Claims', status: 'pass', weight: 15 },
      { factor: 'Treatment Timeline', status: 'warning', weight: 20 },
    ],
  },

  // Documents
  documents: [
    { name: 'Medical Records', status: 'verified', hash: '0xabc123...' },
    { name: 'Itemized Bill', status: 'verified', hash: '0xdef456...' },
    { name: 'Discharge Summary', status: 'verified', hash: '0xghi789...' },
    { name: 'Pre-authorization', status: 'pending', hash: null },
  ],
}

const statusConfig: Record<string, { label: string; variant: 'pending' | 'info' | 'approved' | 'rejected' | 'warning'; icon: typeof Clock }> = {
  'pending': { label: 'Pending Review', variant: 'pending', icon: Clock },
  'under-review': { label: 'Under Review', variant: 'info', icon: FileText },
  'approved': { label: 'Approved', variant: 'approved', icon: CheckCircle },
  'rejected': { label: 'Rejected', variant: 'rejected', icon: XCircle },
  'disputed': { label: 'Disputed', variant: 'warning', icon: AlertTriangle },
}

export default function ClaimDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const claim = mockClaim // In real app, fetch by id
  const status = statusConfig[claim.status]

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
              <h1 className="text-2xl font-bold font-mono">{claim.claimId}</h1>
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
          <Button variant="outline">
            <XCircle className="h-4 w-4 mr-2" />
            Reject
          </Button>
          <Button>
            <CheckCircle className="h-4 w-4 mr-2" />
            Approve
          </Button>
        </div>
      </div>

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
                <p className="text-xl font-bold">{formatCurrency(claim.amount)}</p>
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
                <p className="text-lg font-semibold">{claim.patient.name}</p>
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
                <p className="text-lg font-semibold truncate max-w-[150px]">{claim.hospital.name}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${claim.risk.level === 'low' ? 'bg-success/10' : claim.risk.level === 'medium' ? 'bg-warning/10' : 'bg-destructive/10'}`}>
                <Shield className={`h-5 w-5 ${claim.risk.level === 'low' ? 'text-success' : claim.risk.level === 'medium' ? 'text-warning' : 'text-destructive'}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Risk Score</p>
                <p className="text-xl font-bold">{claim.risk.score}/100</p>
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
                    <p className="font-medium">{claim.treatment.procedure}</p>
                    <p className="text-xs text-muted-foreground font-mono">{claim.treatment.procedureCode}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Diagnosis</p>
                    <p className="font-medium">{claim.treatment.diagnosis}</p>
                    <p className="text-xs text-muted-foreground font-mono">{claim.treatment.diagnosisCode}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Treatment Date</p>
                    <p className="font-medium">{formatDate(claim.treatment.treatmentDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Discharge Date</p>
                    <p className="font-medium">{formatDate(claim.treatment.dischargeDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Length of Stay</p>
                    <p className="font-medium">{claim.treatment.lengthOfStay} days</p>
                  </div>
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
                {claim.risk.factors.map((factor, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {factor.status === 'pass' ? (
                        <CheckCircle className="h-4 w-4 text-success" />
                      ) : factor.status === 'warning' ? (
                        <AlertTriangle className="h-4 w-4 text-warning" />
                      ) : (
                        <XCircle className="h-4 w-4 text-destructive" />
                      )}
                      <span className="text-sm">{factor.factor}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{factor.weight}%</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Documents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {claim.documents.map((doc, i) => (
                    <div key={i} className="p-4 rounded-lg border border-border/50 hover:border-primary/30 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        {doc.status === 'verified' ? (
                          <Badge variant="success" className="text-[10px]">Verified</Badge>
                        ) : (
                          <Badge variant="warning" className="text-[10px]">Pending</Badge>
                        )}
                      </div>
                      <p className="font-medium text-sm">{doc.name}</p>
                      {doc.hash && (
                        <p className="text-[10px] text-muted-foreground font-mono mt-1">
                          {truncateHash(doc.hash)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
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
                      <p className="font-medium">{claim.patient.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Patient ID</p>
                      <p className="font-mono">{claim.patient.id}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Date of Birth</p>
                      <p className="font-medium">{formatDate(claim.patient.dateOfBirth)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Nationality</p>
                      <p className="font-medium">{claim.patient.nationality}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Policy Details</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Policy Number</p>
                      <p className="font-mono">{claim.patient.policyNumber}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Policy Type</p>
                      <Badge variant="verified">{claim.patient.policyType}</Badge>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Coverage Status</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Coverage Limit</p>
                      <p className="font-semibold text-lg">{formatCurrency(claim.patient.coverageLimit)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Used Coverage</p>
                      <p className="font-medium">{formatCurrency(claim.patient.usedCoverage)}</p>
                      <Progress
                        value={(claim.patient.usedCoverage / claim.patient.coverageLimit) * 100}
                        className="h-2 mt-2"
                      />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Available</p>
                      <p className="font-semibold text-success">
                        {formatCurrency(claim.patient.coverageLimit - claim.patient.usedCoverage)}
                      </p>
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
              <div className="p-4 rounded-lg bg-success/5 border border-success/20">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-6 w-6 text-success" />
                  <div>
                    <p className="font-semibold text-success">Blockchain Verified</p>
                    <p className="text-sm text-muted-foreground">All records have been anchored on-chain</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Claim Hash</h4>
                  <div className="p-4 rounded-lg bg-muted/50 font-mono text-sm break-all">
                    {claim.blockchainHash}
                    <Button variant="ghost" size="sm" className="ml-2">
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Transaction Hash</h4>
                  <div className="p-4 rounded-lg bg-muted/50 font-mono text-sm break-all">
                    {claim.transactionHash}
                    <Button variant="ghost" size="sm" className="ml-2">
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-4">Verified Records</h4>
                <div className="space-y-3">
                  {claim.documents.filter(d => d.status === 'verified').map((doc, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border/50">
                      <div className="flex items-center gap-3">
                        <CheckCircle className="h-4 w-4 text-success" />
                        <span className="font-medium">{doc.name}</span>
                      </div>
                      <span className="font-mono text-sm text-muted-foreground">{doc.hash}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hospital Tab */}
        <TabsContent value="hospital">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Hospital Verification
              </CardTitle>
              <CardDescription>Provider credentials and blockchain verification</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-primary/10">
                      <Building2 className="h-8 w-8 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold">{claim.hospital.name}</h3>
                        {claim.hospital.blockchainVerified && (
                          <Badge variant="verified" className="gap-1">
                            <Verified className="h-3 w-3" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground font-mono text-sm">{claim.hospital.id}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Address</p>
                        <p className="font-medium">{claim.hospital.address}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <p className="font-medium">{claim.hospital.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mail className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Email</p>
                        <p className="font-medium">{claim.hospital.email}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Calendar className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground">Verified On</p>
                        <p className="font-medium">{formatDate(claim.hospital.verificationDate)}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Accreditations</p>
                    <div className="flex gap-2">
                      {claim.hospital.accreditations.map((acc, i) => (
                        <Badge key={i} variant="outline" className="gap-1">
                          <Award className="h-3 w-3" />
                          {acc}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-3xl font-bold">{claim.hospital.rating}</p>
                        <p className="text-sm text-muted-foreground">Rating</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-3xl font-bold">{claim.hospital.totalClaims}</p>
                        <p className="text-sm text-muted-foreground">Total Claims</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-3xl font-bold text-success">{claim.hospital.approvalRate}%</p>
                        <p className="text-sm text-muted-foreground">Approval Rate</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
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
                Doctor Verification
              </CardTitle>
              <CardDescription>Physician credentials and license verification</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-primary/10">
                      <Stethoscope className="h-8 w-8 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold">{claim.doctor.name}</h3>
                        {claim.doctor.blockchainVerified && (
                          <Badge variant="verified" className="gap-1">
                            <Verified className="h-3 w-3" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground">{claim.doctor.specialty}</p>
                      <p className="text-sm font-mono text-muted-foreground">{claim.doctor.id}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Qualifications</p>
                      <div className="flex gap-2 mt-1">
                        {claim.doctor.qualifications.map((q, i) => (
                          <Badge key={i} variant="outline">{q}</Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Experience</p>
                      <p className="font-medium">{claim.doctor.experience} years</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Hospital</p>
                      <p className="font-medium">{claim.doctor.hospital}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">License Status</p>
                      {claim.doctor.licensesVerified ? (
                        <Badge variant="success" className="gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Verified
                        </Badge>
                      ) : (
                        <Badge variant="warning">Pending</Badge>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-3xl font-bold">{claim.doctor.totalProcedures.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">Total Procedures</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <p className="text-3xl font-bold text-success">{claim.doctor.successRate}%</p>
                        <p className="text-sm text-muted-foreground">Success Rate</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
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
                Cost Verification
              </CardTitle>
              <CardDescription>Compare against standard procedure costs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Cost Breakdown</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <span>Procedure Cost</span>
                      <span className="font-semibold">{formatCurrency(claim.costs.procedureCost)}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <span>Room Charges</span>
                      <span className="font-semibold">{formatCurrency(claim.costs.roomCharges)}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <span>Medication</span>
                      <span className="font-semibold">{formatCurrency(claim.costs.medication)}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <span>Diagnostics</span>
                      <span className="font-semibold">{formatCurrency(claim.costs.diagnostics)}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-border/50">
                      <span>Doctor Fees</span>
                      <span className="font-semibold">{formatCurrency(claim.costs.doctorFees)}</span>
                    </div>
                    <div className="flex items-center justify-between py-3 bg-muted/50 rounded-lg px-3">
                      <span className="font-bold">Total</span>
                      <span className="font-bold text-lg">{formatCurrency(claim.costs.total)}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Market Comparison</h4>
                  <Card className="border-2">
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span>Claim Amount</span>
                          <span className="font-bold text-lg">{formatCurrency(claim.costs.total)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span>Market Average</span>
                          <span className="font-semibold text-muted-foreground">{formatCurrency(claim.costs.marketAverage)}</span>
                        </div>
                        <Separator />
                        <div className="flex items-center justify-between">
                          <span>Variance</span>
                          <Badge variant={claim.costs.variance > 15 ? 'warning' : 'success'}>
                            +{claim.costs.variance}%
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="p-4 rounded-lg bg-success/5 border border-success/20">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-success" />
                      <div>
                        <p className="font-medium text-success">Within Acceptable Range</p>
                        <p className="text-sm text-muted-foreground">Cost is within 15% of market average</p>
                      </div>
                    </div>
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
