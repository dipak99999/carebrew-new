import { useState } from 'react'
import {
  Search,
  Download,
  FileText,
  Calendar,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Eye,
  Filter,
  Plus,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn, formatDate } from '@/lib/utils'

// Mock audit reports
const mockReports = [
  {
    id: 'AUD-001',
    title: 'Annual Compliance Audit 2024',
    type: 'Internal',
    auditor: 'Internal Audit Team',
    auditDate: '2024-01-15',
    scope: 'Full Hospital Operations',
    findings: 3,
    criticalFindings: 0,
    status: 'completed',
    result: 'passed',
  },
  {
    id: 'AUD-002',
    title: 'JCI Accreditation Survey',
    type: 'External',
    auditor: 'Joint Commission International',
    auditDate: '2023-12-10',
    scope: 'Quality & Patient Safety',
    findings: 5,
    criticalFindings: 1,
    status: 'completed',
    result: 'conditional',
  },
  {
    id: 'AUD-003',
    title: 'HIPAA Compliance Review',
    type: 'External',
    auditor: 'Healthcare Compliance Partners',
    auditDate: '2024-01-08',
    scope: 'Data Privacy & Security',
    findings: 2,
    criticalFindings: 0,
    status: 'completed',
    result: 'passed',
  },
  {
    id: 'AUD-004',
    title: 'Fire Safety Inspection',
    type: 'Regulatory',
    auditor: 'Fire Department',
    auditDate: '2024-01-20',
    scope: 'Facility Safety',
    findings: null,
    criticalFindings: null,
    status: 'in_progress',
    result: null,
  },
  {
    id: 'AUD-005',
    title: 'Medical Waste Handling Audit',
    type: 'Regulatory',
    auditor: 'Environmental Protection Agency',
    auditDate: '2024-02-01',
    scope: 'Waste Management',
    findings: null,
    criticalFindings: null,
    status: 'scheduled',
    result: null,
  },
  {
    id: 'AUD-006',
    title: 'Infection Control Assessment',
    type: 'Internal',
    auditor: 'Quality Assurance Team',
    auditDate: '2023-11-15',
    scope: 'Infection Prevention',
    findings: 4,
    criticalFindings: 2,
    status: 'completed',
    result: 'failed',
  },
]

const statusConfig = {
  completed: { label: 'Completed', className: 'bg-success/15 text-success', icon: CheckCircle },
  in_progress: { label: 'In Progress', className: 'bg-info/15 text-info', icon: FileText },
  scheduled: { label: 'Scheduled', className: 'bg-warning/15 text-warning', icon: Calendar },
}

const resultConfig = {
  passed: { label: 'Passed', className: 'bg-success/15 text-success' },
  conditional: { label: 'Conditional', className: 'bg-warning/15 text-warning' },
  failed: { label: 'Failed', className: 'bg-destructive/15 text-destructive' },
}

export default function AuditReports() {
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredReports = mockReports.filter((report) => {
    const matchesSearch = report.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = typeFilter === 'all' || report.type === typeFilter
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter
    return matchesSearch && matchesType && matchesStatus
  })

  const counts = {
    total: mockReports.length,
    completed: mockReports.filter((r) => r.status === 'completed').length,
    inProgress: mockReports.filter((r) => r.status === 'in_progress').length,
    scheduled: mockReports.filter((r) => r.status === 'scheduled').length,
  }

  const totalFindings = mockReports
    .filter((r) => r.findings !== null)
    .reduce((sum, r) => sum + (r.findings || 0), 0)

  const criticalFindings = mockReports
    .filter((r) => r.criticalFindings !== null)
    .reduce((sum, r) => sum + (r.criticalFindings || 0), 0)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Audit Reports</h1>
          <p className="text-muted-foreground">View and manage compliance audit reports</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export All
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Schedule Audit
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Audits</p>
                <p className="text-2xl font-bold">{counts.total}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{counts.completed}</p>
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
                <p className="text-sm text-muted-foreground">Total Findings</p>
                <p className="text-2xl font-bold">{totalFindings}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <AlertTriangle className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical Findings</p>
                <p className="text-2xl font-bold">{criticalFindings}</p>
              </div>
              <div className="p-3 rounded-xl bg-destructive/10">
                <XCircle className="h-5 w-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search audits..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Internal">Internal</SelectItem>
                <SelectItem value="External">External</SelectItem>
                <SelectItem value="Regulatory">Regulatory</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Auditor</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Findings</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Result</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReports.map((report) => {
                const statusCfg = statusConfig[report.status as keyof typeof statusConfig]
                const StatusIcon = statusCfg.icon

                return (
                  <TableRow key={report.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{report.title}</p>
                        <p className="text-xs text-muted-foreground">{report.scope}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{report.type}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{report.auditor}</TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(report.auditDate)}</TableCell>
                    <TableCell>
                      {report.findings !== null ? (
                        <div className="flex items-center gap-2">
                          <span>{report.findings}</span>
                          {report.criticalFindings !== null && report.criticalFindings > 0 && (
                            <Badge className="bg-destructive/15 text-destructive text-xs">
                              {report.criticalFindings} critical
                            </Badge>
                          )}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={cn('gap-1', statusCfg.className)}>
                        <StatusIcon className="h-3 w-3" />
                        {statusCfg.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {report.result ? (
                        <Badge className={cn(resultConfig[report.result as keyof typeof resultConfig].className)}>
                          {resultConfig[report.result as keyof typeof resultConfig].label}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Download className="h-4 w-4" />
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

      {/* Upcoming Audits */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Audits</CardTitle>
          <CardDescription>Scheduled and in-progress audits</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockReports
              .filter((r) => r.status !== 'completed')
              .map((report) => (
                <div
                  key={report.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Calendar className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{report.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {report.auditor} • {report.scope}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-medium">{formatDate(report.auditDate)}</p>
                      <Badge className={cn(statusConfig[report.status as keyof typeof statusConfig].className)}>
                        {statusConfig[report.status as keyof typeof statusConfig].label}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
