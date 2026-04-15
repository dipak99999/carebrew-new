import { useState } from 'react'
import {
  Search,
  Shield,
  Award,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Upload,
  Eye,
  Download,
  FileText,
  TrendingUp,
  RefreshCw,
  Lock,
  ChevronRight,
  Calendar,
  Building2,
  FileCheck,
  Link as LinkIcon,
  Globe,
  Activity,
  Plus,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn, formatDate } from '@/lib/utils'

// Mock Data
const mockCredentials = [
  {
    id: '1',
    name: 'JCI Accreditation',
    type: 'Accreditation',
    issuingAuthority: 'Joint Commission International',
    issueDate: '2023-01-15',
    expiryDate: '2026-01-15',
    status: 'active' as const,
    documentUrl: '#',
    verificationStatus: 'verified',
    blockchainHash: '0x7a8f9e2d1c4b5a6e3f8d9c7b5a4e2f1d',
    certificateNumber: 'JCI-2023-0015',
  },
  {
    id: '2',
    name: 'NABH Accreditation',
    type: 'Accreditation',
    issuingAuthority: 'National Accreditation Board for Hospitals',
    issueDate: '2023-06-20',
    expiryDate: '2026-06-20',
    status: 'active' as const,
    documentUrl: '#',
    verificationStatus: 'verified',
    blockchainHash: '0x9b7e5c3a1d8f6e4c2a9b7e5c3a1d8f6e',
    certificateNumber: 'NABH-2023-0420',
  },
  {
    id: '3',
    name: 'HIPAA Compliance Certificate',
    type: 'Compliance',
    issuingAuthority: 'US Department of Health',
    issueDate: '2024-01-10',
    expiryDate: '2025-01-10',
    status: 'pending_renewal' as const,
    documentUrl: '#',
    verificationStatus: 'pending',
    certificateNumber: 'HIPAA-2024-0110',
  },
  {
    id: '4',
    name: 'ISO 27001:2013',
    type: 'Certification',
    issuingAuthority: 'International Organization for Standardization',
    issueDate: '2023-09-12',
    expiryDate: '2026-09-12',
    status: 'active' as const,
    documentUrl: '#',
    verificationStatus: 'verified',
    blockchainHash: '0x4d6e8c2a5b9f7e3c1a8d6e4b2c9f7e5a',
    certificateNumber: 'ISO-27001-2023',
  },
  {
    id: '5',
    name: 'State Medical License',
    type: 'License',
    issuingAuthority: 'State Medical Board',
    issueDate: '2022-03-15',
    expiryDate: '2024-02-15',
    status: 'expired' as const,
    documentUrl: '#',
    verificationStatus: 'expired',
    certificateNumber: 'SML-2022-0315',
  },
]

const mockComplianceChecklist = [
  {
    id: '1',
    standard: 'HIPAA',
    fullName: 'Health Insurance Portability and Accountability Act',
    description: 'US healthcare data privacy and security',
    status: 'compliant' as const,
    lastAudit: '2024-02-15',
    nextAudit: '2024-08-15',
    score: 95,
    requirements: 24,
    completed: 23,
    items: [
      { name: 'Privacy Rule Implementation', status: 'completed' },
      { name: 'Security Rule Compliance', status: 'completed' },
      { name: 'Breach Notification Procedures', status: 'completed' },
      { name: 'Business Associate Agreements', status: 'pending' },
    ],
  },
  {
    id: '2',
    standard: 'GDPR',
    fullName: 'General Data Protection Regulation',
    description: 'EU data protection and privacy regulation',
    status: 'compliant' as const,
    lastAudit: '2024-01-20',
    nextAudit: '2024-07-20',
    score: 88,
    requirements: 18,
    completed: 16,
    items: [
      { name: 'Data Protection Officer Appointed', status: 'completed' },
      { name: 'Privacy Impact Assessments', status: 'completed' },
      { name: 'Consent Management System', status: 'completed' },
      { name: 'Data Breach Response Plan', status: 'pending' },
    ],
  },
  {
    id: '3',
    standard: 'ISO 27001',
    fullName: 'Information Security Management',
    description: 'International security management standard',
    status: 'in_progress' as const,
    lastAudit: '2023-12-10',
    nextAudit: '2024-06-10',
    score: 72,
    requirements: 20,
    completed: 14,
    items: [
      { name: 'Risk Assessment Completed', status: 'completed' },
      { name: 'Security Policies Documented', status: 'completed' },
      { name: 'Incident Response Plan', status: 'pending' },
      { name: 'Employee Security Training', status: 'pending' },
    ],
  },
  {
    id: '4',
    standard: 'NABH',
    fullName: 'National Accreditation Board Standards',
    description: 'Indian healthcare quality standards',
    status: 'compliant' as const,
    lastAudit: '2024-01-05',
    nextAudit: '2024-07-05',
    score: 92,
    requirements: 22,
    completed: 20,
    items: [
      { name: 'Patient Safety Protocols', status: 'completed' },
      { name: 'Quality Management System', status: 'completed' },
      { name: 'Infection Control Measures', status: 'completed' },
      { name: 'Continuous Quality Improvement', status: 'pending' },
    ],
  },
]

const mockAuditReports = [
  {
    id: '1',
    title: 'Q4 2023 Compliance Audit Report',
    type: 'Quarterly Audit',
    date: '2023-12-28',
    auditor: 'External Compliance Team',
    status: 'completed' as const,
    score: 94,
    findings: 3,
    critical: 0,
    major: 1,
    minor: 2,
    fileSize: '2.4 MB',
    pages: 48,
  },
  {
    id: '2',
    title: 'HIPAA Annual Compliance Review',
    type: 'Annual Audit',
    date: '2024-02-15',
    auditor: 'HIPAA Compliance Auditors Inc.',
    status: 'completed' as const,
    score: 96,
    findings: 2,
    critical: 0,
    major: 0,
    minor: 2,
    fileSize: '3.8 MB',
    pages: 72,
  },
  {
    id: '3',
    title: 'ISO 27001 Surveillance Audit',
    type: 'Surveillance Audit',
    date: '2024-03-10',
    auditor: 'ISO Certification Body',
    status: 'in_progress' as const,
    score: null,
    findings: 0,
    critical: 0,
    major: 0,
    minor: 0,
    fileSize: null,
    pages: null,
  },
  {
    id: '4',
    title: 'GDPR Data Protection Assessment',
    type: 'Risk Assessment',
    date: '2024-01-20',
    auditor: 'EU Data Protection Consultants',
    status: 'completed' as const,
    score: 89,
    findings: 5,
    critical: 0,
    major: 2,
    minor: 3,
    fileSize: '1.9 MB',
    pages: 36,
  },
]

const mockVerificationLog = [
  {
    id: '1',
    credential: 'JCI Accreditation',
    action: 'Blockchain Verification',
    timestamp: '2024-03-20 14:32:15',
    status: 'success',
    verifiedBy: 'Automated System',
    blockchainTx: '0x7a8f9e2d1c4b5a6e3f8d9c7b5a4e2f1d',
  },
  {
    id: '2',
    credential: 'NABH Accreditation',
    action: 'Manual Verification',
    timestamp: '2024-03-19 10:15:42',
    status: 'success',
    verifiedBy: 'Dr. Sarah Johnson',
    blockchainTx: '0x9b7e5c3a1d8f6e4c2a9b7e5c3a1d8f6e',
  },
  {
    id: '3',
    credential: 'HIPAA Compliance Certificate',
    action: 'Renewal Pending',
    timestamp: '2024-03-18 09:22:30',
    status: 'pending',
    verifiedBy: 'System',
    blockchainTx: null,
  },
  {
    id: '4',
    credential: 'ISO 27001:2013',
    action: 'Re-verification',
    timestamp: '2024-03-15 16:45:10',
    status: 'success',
    verifiedBy: 'Automated System',
    blockchainTx: '0x4d6e8c2a5b9f7e3c1a8d6e4b2c9f7e5a',
  },
]

const statusConfig = {
  active: { label: 'Active', className: 'bg-success/15 text-success', icon: CheckCircle },
  pending_renewal: { label: 'Pending Renewal', className: 'bg-warning/15 text-warning', icon: Clock },
  expired: { label: 'Expired', className: 'bg-destructive/15 text-destructive', icon: XCircle },
  suspended: { label: 'Suspended', className: 'bg-warning/15 text-warning', icon: AlertTriangle },
}

const complianceStatusConfig = {
  compliant: { label: 'Compliant', className: 'bg-success/15 text-success', icon: CheckCircle },
  in_progress: { label: 'In Progress', className: 'bg-warning/15 text-warning', icon: Clock },
  non_compliant: { label: 'Non-Compliant', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

const auditStatusConfig = {
  completed: { label: 'Completed', className: 'bg-success/15 text-success', icon: CheckCircle },
  in_progress: { label: 'In Progress', className: 'bg-primary/15 text-primary', icon: Activity },
  scheduled: { label: 'Scheduled', className: 'bg-muted text-muted-foreground', icon: Calendar },
}

export default function ComplianceCredentials() {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredCredentials = mockCredentials.filter((cred) =>
    cred.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const stats = {
    totalCredentials: mockCredentials.length,
    verified: mockCredentials.filter((c) => c.verificationStatus === 'verified').length,
    pending: mockCredentials.filter((c) => c.status === 'pending_renewal').length,
    expired: mockCredentials.filter((c) => c.status === 'expired').length,
    overallCompliance: 92,
    compliantStandards: mockComplianceChecklist.filter((c) => c.status === 'compliant').length,
    totalStandards: mockComplianceChecklist.length,
    lastAudit: '2024-03-10',
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Compliance & Credentials</h1>
          <p className="text-muted-foreground">
            Manage hospital accreditations, compliance standards, and verification status
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Sync Status
          </Button>
          <Button>
            <Upload className="h-4 w-4 mr-2" />
            Upload Credential
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overall Compliance</p>
                <p className="text-2xl font-bold">{stats.overallCompliance}%</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <Shield className="h-5 w-5 text-success" />
              </div>
            </div>
            <Progress value={stats.overallCompliance} className="h-2 mt-3" />
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Credentials</p>
                <p className="text-2xl font-bold">{stats.totalCredentials}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Award className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Verified Credentials</p>
                <p className="text-2xl font-bold">{stats.verified}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Needs Attention</p>
                <p className="text-2xl font-bold">{stats.pending + stats.expired}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <AlertTriangle className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Hospital Credentials Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" />
                Hospital Credentials
              </CardTitle>
              <CardDescription>Upload and manage hospital accreditations (JCI, NABH)</CardDescription>
            </div>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Credential
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search credentials by name or issuing authority..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Credentials Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCredentials.map((cred) => {
              const status = statusConfig[cred.status]
              const StatusIcon = status.icon

              return (
                <Card key={cred.id} className="hover:border-primary/30 transition-colors">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Award className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{cred.name}</h3>
                          <p className="text-sm text-muted-foreground">{cred.type}</p>
                        </div>
                      </div>
                      <Badge className={cn('gap-1', status.className)}>
                        <StatusIcon className="h-3 w-3" />
                        {status.label}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-sm">
                      <p className="text-muted-foreground">Issuing Authority</p>
                      <p className="font-medium">{cred.issuingAuthority}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground">Issue Date</p>
                        <p className="font-medium">{formatDate(cred.issueDate)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Expiry Date</p>
                        <p
                          className={cn(
                            'font-medium',
                            cred.status === 'expired' && 'text-destructive',
                            cred.status === 'pending_renewal' && 'text-warning'
                          )}
                        >
                          {formatDate(cred.expiryDate)}
                        </p>
                      </div>
                    </div>
                    <div className="text-sm">
                      <p className="text-muted-foreground">Certificate Number</p>
                      <p className="font-mono text-xs">{cred.certificateNumber}</p>
                    </div>
                    {cred.blockchainHash && (
                      <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                        <Shield className="h-4 w-4 text-success" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-muted-foreground">Blockchain Verified</p>
                          <p className="text-xs font-mono truncate">{cred.blockchainHash}</p>
                        </div>
                      </div>
                    )}
                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Download className="h-4 w-4 mr-1" />
                        Download
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Verification Status Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            Verification Status
          </CardTitle>
          <CardDescription>Blockchain verification status and activity log</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Verification Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-success/10">
                  <CheckCircle className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Verified</p>
                  <p className="text-lg font-bold">{stats.verified}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-warning/10">
                  <Clock className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-lg font-bold">{stats.pending}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Globe className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">On Blockchain</p>
                  <p className="text-lg font-bold">{mockCredentials.filter((c) => c.blockchainHash).length}</p>
                </div>
              </div>
            </div>

            {/* Verification Log */}
            <div>
              <h3 className="font-semibold mb-3">Recent Verification Activity</h3>
              <div className="space-y-2">
                {mockVerificationLog.map((log) => (
                  <div key={log.id} className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div
                      className={cn(
                        'p-2 rounded-lg',
                        log.status === 'success' && 'bg-success/10',
                        log.status === 'pending' && 'bg-warning/10'
                      )}
                    >
                      {log.status === 'success' ? (
                        <CheckCircle className="h-4 w-4 text-success" />
                      ) : (
                        <Clock className="h-4 w-4 text-warning" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{log.credential}</p>
                        <Badge variant="outline" className="text-xs">
                          {log.action}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                        <span>{log.timestamp}</span>
                        <span>by {log.verifiedBy}</span>
                      </div>
                      {log.blockchainTx && (
                        <div className="flex items-center gap-1 mt-1">
                          <LinkIcon className="h-3 w-3 text-muted-foreground" />
                          <span className="text-xs font-mono text-muted-foreground truncate">{log.blockchainTx}</span>
                        </div>
                      )}
                    </div>
                    {log.blockchainTx && (
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Compliance Checklist Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCheck className="h-5 w-5 text-primary" />
            Compliance Checklist
          </CardTitle>
          <CardDescription>HIPAA, GDPR compliance tracker and requirements</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Compliance Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="border-success/30 bg-success/5">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Compliant Standards</p>
                      <p className="text-2xl font-bold">
                        {stats.compliantStandards} / {stats.totalStandards}
                      </p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-success" />
                  </div>
                </CardContent>
              </Card>
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Last Audit</p>
                      <p className="text-2xl font-bold">{formatDate(stats.lastAudit)}</p>
                    </div>
                    <Calendar className="h-8 w-8 text-primary" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Compliance Standards */}
            <div className="space-y-4">
              {mockComplianceChecklist.map((standard) => {
                const status = complianceStatusConfig[standard.status]
                const StatusIcon = status.icon

                return (
                  <Card key={standard.id} className="hover:border-primary/30 transition-colors">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-primary/10 mt-1">
                            <Shield className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">{standard.standard}</h3>
                              <Badge className={cn('gap-1', status.className)}>
                                <StatusIcon className="h-3 w-3" />
                                {status.label}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{standard.fullName}</p>
                            <p className="text-xs text-muted-foreground mt-1">{standard.description}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">{standard.score}%</p>
                          <p className="text-xs text-muted-foreground">Compliance Score</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Progress */}
                      <div>
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-muted-foreground">
                            {standard.completed} of {standard.requirements} requirements met
                          </span>
                          <span className="font-medium">{Math.round((standard.completed / standard.requirements) * 100)}%</span>
                        </div>
                        <Progress value={(standard.completed / standard.requirements) * 100} className="h-2" />
                      </div>

                      {/* Audit Dates */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Last Audit</p>
                          <p className="font-medium">{formatDate(standard.lastAudit)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Next Audit</p>
                          <p className="font-medium">{formatDate(standard.nextAudit)}</p>
                        </div>
                      </div>

                      {/* Requirements */}
                      <div>
                        <p className="text-sm font-medium mb-2">Key Requirements</p>
                        <div className="space-y-2">
                          {standard.items.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm">
                              {item.status === 'completed' ? (
                                <CheckCircle className="h-4 w-4 text-success flex-shrink-0" />
                              ) : (
                                <Clock className="h-4 w-4 text-warning flex-shrink-0" />
                              )}
                              <span className={item.status === 'completed' ? 'text-muted-foreground' : ''}>
                                {item.name}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <Button variant="outline" size="sm" className="w-full">
                        View Full Checklist
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Reports Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Audit Reports
              </CardTitle>
              <CardDescription>Download compliance reports and audit findings</CardDescription>
            </div>
            <Button variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              Schedule Audit
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockAuditReports.map((report) => {
              const status = auditStatusConfig[report.status]
              const StatusIcon = status.icon

              return (
                <Card key={report.id} className="hover:border-primary/30 transition-colors">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg bg-primary/10">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="font-semibold">{report.title}</h3>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                              <span>{report.type}</span>
                              <span>•</span>
                              <span>{formatDate(report.date)}</span>
                              <span>•</span>
                              <span>{report.auditor}</span>
                            </div>
                          </div>
                          <Badge className={cn('gap-1', status.className)}>
                            <StatusIcon className="h-3 w-3" />
                            {status.label}
                          </Badge>
                        </div>

                        {report.status === 'completed' && (
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-4">
                            <div className="flex items-center gap-2">
                              <div className="p-2 rounded-lg bg-success/10">
                                <TrendingUp className="h-4 w-4 text-success" />
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Score</p>
                                <p className="font-bold">{report.score}%</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="p-2 rounded-lg bg-muted">
                                <AlertTriangle className="h-4 w-4" />
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Findings</p>
                                <p className="font-bold">{report.findings}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="p-2 rounded-lg bg-destructive/10">
                                <XCircle className="h-4 w-4 text-destructive" />
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Critical</p>
                                <p className="font-bold">{report.critical}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="p-2 rounded-lg bg-warning/10">
                                <AlertTriangle className="h-4 w-4 text-warning" />
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Major</p>
                                <p className="font-bold">{report.major}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="p-2 rounded-lg bg-primary/10">
                                <FileText className="h-4 w-4 text-primary" />
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">Pages</p>
                                <p className="font-bold">{report.pages}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="flex gap-2 mt-4">
                          {report.status === 'completed' ? (
                            <>
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4 mr-1" />
                                View Report
                              </Button>
                              <Button variant="outline" size="sm">
                                <Download className="h-4 w-4 mr-1" />
                                Download ({report.fileSize})
                              </Button>
                            </>
                          ) : (
                            <Button variant="outline" size="sm" disabled>
                              <Clock className="h-4 w-4 mr-1" />
                              Audit In Progress
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
