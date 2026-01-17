import { useState } from 'react'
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
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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

// Mock audit logs
const mockAuditLogs = [
  {
    id: 'LOG-001',
    timestamp: '2024-01-22T14:30:00',
    user: { id: 'USR-001', name: 'Dr. Sarah Chen', role: 'Doctor' },
    action: 'view',
    resource: 'Patient Record',
    resourceId: 'PAT-001',
    details: 'Viewed patient John Smith medical history',
    ipAddress: '192.168.1.100',
    status: 'success',
  },
  {
    id: 'LOG-002',
    timestamp: '2024-01-22T14:25:00',
    user: { id: 'USR-002', name: 'Admin User', role: 'Admin' },
    action: 'edit',
    resource: 'Treatment Proposal',
    resourceId: 'PROP-001',
    details: 'Updated treatment cost from $40,000 to $45,000',
    ipAddress: '192.168.1.105',
    status: 'success',
  },
  {
    id: 'LOG-003',
    timestamp: '2024-01-22T14:20:00',
    user: { id: 'USR-003', name: 'Nurse Williams', role: 'Nurse' },
    action: 'create',
    resource: 'Medical Record',
    resourceId: 'REC-045',
    details: 'Uploaded new lab results for patient Maria Garcia',
    ipAddress: '192.168.1.108',
    status: 'success',
  },
  {
    id: 'LOG-004',
    timestamp: '2024-01-22T14:15:00',
    user: { id: 'USR-001', name: 'Dr. Sarah Chen', role: 'Doctor' },
    action: 'login',
    resource: 'System',
    resourceId: null,
    details: 'User logged in successfully',
    ipAddress: '192.168.1.100',
    status: 'success',
  },
  {
    id: 'LOG-005',
    timestamp: '2024-01-22T14:10:00',
    user: { id: 'USR-004', name: 'Unknown', role: 'Unknown' },
    action: 'login',
    resource: 'System',
    resourceId: null,
    details: 'Failed login attempt - invalid credentials',
    ipAddress: '203.45.67.89',
    status: 'failed',
  },
  {
    id: 'LOG-006',
    timestamp: '2024-01-22T14:00:00',
    user: { id: 'USR-002', name: 'Admin User', role: 'Admin' },
    action: 'delete',
    resource: 'Draft Proposal',
    resourceId: 'PROP-draft-12',
    details: 'Deleted draft proposal',
    ipAddress: '192.168.1.105',
    status: 'success',
  },
  {
    id: 'LOG-007',
    timestamp: '2024-01-22T13:45:00',
    user: { id: 'USR-005', name: 'Dr. Michael Patel', role: 'Doctor' },
    action: 'export',
    resource: 'Patient Data',
    resourceId: 'PAT-003',
    details: 'Exported patient records to PDF',
    ipAddress: '192.168.1.112',
    status: 'success',
  },
  {
    id: 'LOG-008',
    timestamp: '2024-01-22T13:30:00',
    user: { id: 'USR-002', name: 'Admin User', role: 'Admin' },
    action: 'logout',
    resource: 'System',
    resourceId: null,
    details: 'User logged out',
    ipAddress: '192.168.1.105',
    status: 'success',
  },
]

const actionConfig = {
  view: { label: 'View', className: 'bg-info/15 text-info', icon: Eye },
  edit: { label: 'Edit', className: 'bg-warning/15 text-warning', icon: Edit },
  create: { label: 'Create', className: 'bg-success/15 text-success', icon: FileText },
  delete: { label: 'Delete', className: 'bg-destructive/15 text-destructive', icon: Trash2 },
  login: { label: 'Login', className: 'bg-primary/15 text-primary', icon: LogIn },
  logout: { label: 'Logout', className: 'bg-muted text-muted-foreground', icon: LogOut },
  export: { label: 'Export', className: 'bg-info/15 text-info', icon: Download },
}

export default function AuditTrail() {
  const [searchQuery, setSearchQuery] = useState('')
  const [actionFilter, setActionFilter] = useState('all')
  const [dateRange, setDateRange] = useState('today')

  const filteredLogs = mockAuditLogs.filter((log) => {
    const matchesSearch =
      log.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.resource.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesAction = actionFilter === 'all' || log.action === actionFilter
    return matchesSearch && matchesAction
  })

  const counts = {
    total: mockAuditLogs.length,
    views: mockAuditLogs.filter((l) => l.action === 'view').length,
    edits: mockAuditLogs.filter((l) => l.action === 'edit').length,
    failed: mockAuditLogs.filter((l) => l.status === 'failed').length,
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Audit Trail</h1>
          <p className="text-muted-foreground">Monitor system activity and access logs</p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Logs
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
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by user, action, or details..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="Action type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="view">View</SelectItem>
                <SelectItem value="edit">Edit</SelectItem>
                <SelectItem value="create">Create</SelectItem>
                <SelectItem value="delete">Delete</SelectItem>
                <SelectItem value="login">Login</SelectItem>
                <SelectItem value="logout">Logout</SelectItem>
                <SelectItem value="export">Export</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="Date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Audit Log Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Resource</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => {
                const config = actionConfig[log.action as keyof typeof actionConfig]
                const ActionIcon = config.icon
                return (
                  <TableRow key={log.id}>
                    <TableCell className="text-muted-foreground whitespace-nowrap">
                      {formatDate(log.timestamp)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="text-xs">
                            {getInitials(log.user.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{log.user.name}</p>
                          <p className="text-xs text-muted-foreground">{log.user.role}</p>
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
                      <div>
                        <p className="font-medium text-sm">{log.resource}</p>
                        {log.resourceId && (
                          <p className="text-xs text-muted-foreground">{log.resourceId}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[300px]">
                      <p className="text-sm truncate">{log.details}</p>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {log.ipAddress}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          log.status === 'success'
                            ? 'bg-success/15 text-success'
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
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredLogs.length} of {mockAuditLogs.length} events
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled>
            Previous
          </Button>
          <Button variant="outline" size="sm" className="bg-primary text-primary-foreground">
            1
          </Button>
          <Button variant="outline" size="sm">
            2
          </Button>
          <Button variant="outline" size="sm">
            3
          </Button>
          <Button variant="outline" size="sm">
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
