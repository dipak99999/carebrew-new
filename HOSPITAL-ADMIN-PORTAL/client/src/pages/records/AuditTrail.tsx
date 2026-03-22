import { useState, useMemo } from 'react'
import {
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  LogIn,
  LogOut,
  FileText,
  Shield,
  User,
  Calendar,
  Loader2,
  XCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Label } from '@/components/ui/label'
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
import { cn, formatDate, getInitials } from '@/lib/utils'
import { useAuditLogs, useExportAuditTrail } from '@/hooks/useRecords'

const actionConfig: Record<string, { label: string; className: string; icon: any }> = {
  view: { label: 'View', className: 'bg-info/15 text-info', icon: Eye },
  VIEW: { label: 'View', className: 'bg-info/15 text-info', icon: Eye },
  edit: { label: 'Edit', className: 'bg-warning/15 text-warning', icon: Edit },
  UPDATE: { label: 'Update', className: 'bg-warning/15 text-warning', icon: Edit },
  create: { label: 'Create', className: 'bg-success/15 text-success', icon: FileText },
  CREATE: { label: 'Create', className: 'bg-success/15 text-success', icon: FileText },
  delete: { label: 'Delete', className: 'bg-destructive/15 text-destructive', icon: Trash2 },
  DELETE: { label: 'Delete', className: 'bg-destructive/15 text-destructive', icon: Trash2 },
  login: { label: 'Login', className: 'bg-primary/15 text-primary', icon: LogIn },
  LOGIN: { label: 'Login', className: 'bg-primary/15 text-primary', icon: LogIn },
  logout: { label: 'Logout', className: 'bg-muted text-muted-foreground', icon: LogOut },
  LOGOUT: { label: 'Logout', className: 'bg-muted text-muted-foreground', icon: LogOut },
  export: { label: 'Export', className: 'bg-info/15 text-info', icon: Download },
  EXPORT: { label: 'Export', className: 'bg-info/15 text-info', icon: Download },
}

export default function AuditTrail() {
  const [searchQuery, setSearchQuery] = useState('')
  const [actionFilter, setActionFilter] = useState('')
  const [entityTypeFilter, setEntityTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [userId, setUserId] = useState('')

  const exportMutation = useExportAuditTrail()

  // Fetch audit logs with filters
  const { data: auditData, isLoading, error } = useAuditLogs({
    action: actionFilter || undefined,
    entityType: entityTypeFilter || undefined,
    status: statusFilter || undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    userId: userId || undefined,
    limit: 100,
  })

  const auditLogs = (() => { const d = auditData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()

  // Filter logs based on search query
  const filteredLogs = useMemo(() => {
    if (!auditLogs) return []

    return auditLogs.filter((log) => {
      const matchesSearch =
        (log.userEmail?.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (log.description?.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (log.entityType?.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (log.action?.toLowerCase().includes(searchQuery.toLowerCase()))

      return matchesSearch
    })
  }, [auditLogs, searchQuery])

  const counts = useMemo(() => {
    if (!auditLogs) return { total: 0, views: 0, edits: 0, failed: 0 }

    return {
      total: auditLogs.length,
      views: auditLogs.filter((l) => l.action?.toUpperCase() === 'VIEW').length,
      edits: auditLogs.filter((l) => l.action?.toUpperCase() === 'UPDATE' || l.action?.toUpperCase() === 'EDIT').length,
      failed: auditLogs.filter((l) => l.status === 'failure' || l.status === 'error').length,
    }
  }, [auditLogs])

  const handleExport = () => {
    exportMutation.mutate({
      action: actionFilter || undefined,
      entityType: entityTypeFilter || undefined,
      status: statusFilter || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      userId: userId || undefined,
    })
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Audit Trail</h1>
          <p className="text-muted-foreground">Monitor system activity and access logs</p>
        </div>
        <Button
          variant="outline"
          onClick={handleExport}
          disabled={exportMutation.isPending}
        >
          {exportMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="h-4 w-4 mr-2" />
              Export Logs
            </>
          )}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Events</p>
                <p className="text-2xl font-bold">{counts.total}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Record Views</p>
                <p className="text-2xl font-bold">{counts.views}</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <Eye className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Modifications</p>
                <p className="text-2xl font-bold">{counts.edits}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Edit className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Failed Actions</p>
                <p className="text-2xl font-bold">{counts.failed}</p>
              </div>
              <div className="p-3 rounded-xl bg-destructive/10">
                <Shield className="h-5 w-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Filter audit logs by various criteria</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by user, action, or details..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Action Type</Label>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Actions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Actions</SelectItem>
                  <SelectItem value="VIEW">View</SelectItem>
                  <SelectItem value="UPDATE">Update</SelectItem>
                  <SelectItem value="CREATE">Create</SelectItem>
                  <SelectItem value="DELETE">Delete</SelectItem>
                  <SelectItem value="LOGIN">Login</SelectItem>
                  <SelectItem value="LOGOUT">Logout</SelectItem>
                  <SelectItem value="EXPORT">Export</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Entity Type</Label>
              <Select value={entityTypeFilter} onValueChange={setEntityTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Entities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Entities</SelectItem>
                  <SelectItem value="patient">Patient</SelectItem>
                  <SelectItem value="treatment">Treatment</SelectItem>
                  <SelectItem value="document">Document</SelectItem>
                  <SelectItem value="appointment">Appointment</SelectItem>
                  <SelectItem value="user">User</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Status</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="failure">Failure</SelectItem>
                  <SelectItem value="error">Error</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>End Date</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('')
                setActionFilter('')
                setEntityTypeFilter('')
                setStatusFilter('')
                setStartDate('')
                setEndDate('')
                setUserId('')
              }}
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Audit Log Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <XCircle className="h-12 w-12 text-destructive mb-4" />
              <p className="text-lg font-medium">Failed to load audit logs</p>
              <p className="text-sm text-muted-foreground">Please try again later</p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Shield className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No audit logs found</p>
              <p className="text-sm text-muted-foreground">Try adjusting your search filters</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity Type</TableHead>
                  <TableHead>Entity ID</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => {
                  const config = actionConfig[log.action] || actionConfig.view
                  const ActionIcon = config.icon
                  return (
                    <TableRow key={log.id}>
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        {formatDate(log.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className="text-xs">
                              {log.userEmail ? getInitials(log.userEmail) : 'UN'}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{log.userEmail || 'Unknown'}</p>
                            <p className="text-xs text-muted-foreground">{log.userRole || 'N/A'}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('gap-1', config.className)}>
                          <ActionIcon className="h-3 w-3" />
                          {config.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-sm capitalize">{log.entityType || 'N/A'}</p>
                      </TableCell>
                      <TableCell>
                        {log.entityId && (
                          <p className="text-xs text-muted-foreground font-mono">{log.entityId}</p>
                        )}
                      </TableCell>
                      <TableCell className="max-w-[300px]">
                        <p className="text-sm truncate">{log.description || log.endpoint || 'N/A'}</p>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {log.ipAddress || 'N/A'}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            log.status === 'success'
                              ? 'bg-success/15 text-success'
                              : log.status === 'warning'
                              ? 'bg-warning/15 text-warning'
                              : 'bg-destructive/15 text-destructive'
                          }
                        >
                          {log.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {!isLoading && filteredLogs.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {filteredLogs.length} of {auditLogs.length} events
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
            <Button variant="outline" size="sm" className="bg-primary text-primary-foreground">
              1
            </Button>
            <Button variant="outline" size="sm" disabled>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
