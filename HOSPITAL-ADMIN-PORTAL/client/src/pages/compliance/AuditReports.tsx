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
  Loader2,
  Clock,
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
import { useAuditLogs, useExportAuditTrail, type AuditLog } from '@/hooks/useRecords'

const statusConfig = {
  success: { label: 'Completed', className: 'bg-success/15 text-success', icon: CheckCircle },
  failure: { label: 'Failed', className: 'bg-destructive/15 text-destructive', icon: XCircle },
  error: { label: 'Error', className: 'bg-destructive/15 text-destructive', icon: XCircle },
  warning: { label: 'Warning', className: 'bg-warning/15 text-warning', icon: AlertTriangle },
}

// Map audit log actions to audit types
const getAuditType = (action: string): string => {
  if (action.toLowerCase().includes('view') || action.toLowerCase().includes('access')) return 'Access'
  if (action.toLowerCase().includes('create') || action.toLowerCase().includes('update') || action.toLowerCase().includes('delete')) return 'Modification'
  if (action.toLowerCase().includes('login') || action.toLowerCase().includes('logout')) return 'Authentication'
  if (action.toLowerCase().includes('export')) return 'Export'
  return 'Other'
}

export default function AuditReports() {
  const [searchQuery, setSearchQuery] = useState('')
  const [entityTypeFilter, setEntityTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  // Fetch audit logs with filters
  const filters = {
    entityType: entityTypeFilter !== 'all' ? entityTypeFilter : undefined,
    status: statusFilter !== 'all' ? statusFilter : undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
  }

  const { data: auditData, isLoading, error } = useAuditLogs(filters)
  const exportAudit = useExportAuditTrail()

  const auditLogs = (() => { const d = auditData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()

  const filteredReports = auditLogs.filter((log: AuditLog) => {
    const matchesSearch =
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.entityType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.description?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSearch
  })

  const counts = {
    total: auditLogs.length,
    completed: auditLogs.filter((r: AuditLog) => r.status === 'success').length,
    failed: auditLogs.filter((r: AuditLog) => r.status === 'failure' || r.status === 'error').length,
    hipaa: auditLogs.filter((r: AuditLog) => r.isHipaaRelevant).length,
  }

  const handleExportAll = async () => {
    await exportAudit.mutateAsync(filters)
  }

  if (error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-destructive">
              <XCircle className="h-12 w-12 mx-auto mb-4" />
              <p>Failed to load audit reports. Please try again later.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Audit Reports</h1>
          <p className="text-muted-foreground">View and manage compliance audit reports</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportAll} disabled={exportAudit.isPending}>
            {exportAudit.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            Export All
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Events</p>
                {isLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin" />
                ) : (
                  <p className="text-2xl font-bold">{counts.total}</p>
                )}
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
                <p className="text-sm text-muted-foreground">Successful</p>
                {isLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin" />
                ) : (
                  <p className="text-2xl font-bold">{counts.completed}</p>
                )}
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
                <p className="text-sm text-muted-foreground">Failed</p>
                {isLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin" />
                ) : (
                  <p className="text-2xl font-bold">{counts.failed}</p>
                )}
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
                <p className="text-sm text-muted-foreground">HIPAA Logs</p>
                {isLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin" />
                ) : (
                  <p className="text-2xl font-bold">{counts.hipaa}</p>
                )}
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
            <Select value={entityTypeFilter} onValueChange={setEntityTypeFilter}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="Entity Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Patient">Patient</SelectItem>
                <SelectItem value="Doctor">Doctor</SelectItem>
                <SelectItem value="Treatment">Treatment</SelectItem>
                <SelectItem value="User">User</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="failure">Failure</SelectItem>
                <SelectItem value="error">Error</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Audit Logs Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No audit logs found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity Type</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>HIPAA</TableHead>
                  <TableHead className="w-[100px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReports.map((log: AuditLog) => {
                  const statusCfg = statusConfig[log.status as keyof typeof statusConfig]
                  const StatusIcon = statusCfg.icon

                  return (
                    <TableRow key={log.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{log.action}</p>
                          {log.description && (
                            <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                              {log.description}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{log.entityType}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {log.userEmail || 'System'}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(log.createdAt)}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {log.ipAddress || 'N/A'}
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('gap-1', statusCfg.className)}>
                          <StatusIcon className="h-3 w-3" />
                          {statusCfg.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {log.isHipaaRelevant ? (
                          <Badge className="bg-destructive/15 text-destructive">
                            HIPAA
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
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Recent HIPAA-Relevant Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Recent HIPAA-Relevant Activities</CardTitle>
          <CardDescription>Recent activities involving protected health information</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-4">
              {auditLogs
                .filter((log: AuditLog) => log.isHipaaRelevant)
                .slice(0, 5)
                .map((log: AuditLog) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{log.action}</p>
                        <p className="text-sm text-muted-foreground">
                          {log.userEmail || 'System'} • {log.entityType}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-medium">{formatDate(log.createdAt)}</p>
                        <Badge className={cn(statusConfig[log.status as keyof typeof statusConfig].className)}>
                          {statusConfig[log.status as keyof typeof statusConfig].label}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              {auditLogs.filter((log: AuditLog) => log.isHipaaRelevant).length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No HIPAA-relevant activities found</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
