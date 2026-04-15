import { useState } from 'react'
import {
  Search,
  Filter,
  Download,
  Upload,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  FileText,
  FolderOpen,
  Shield,
  Database,
  Activity,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Send,
  FileCheck,
  History,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { cn } from '@/lib/utils'

// Mock data for demonstration
const recordRequestsData = [
  {
    id: 'RR001',
    patientName: 'Sarah Johnson',
    patientId: 'P1001',
    requestType: 'Medical History',
    requestedBy: 'Dr. Michael Chen',
    requestDate: '2024-03-20',
    priority: 'high',
    status: 'pending',
    dueDate: '2024-03-25',
  },
  {
    id: 'RR002',
    patientName: 'James Smith',
    patientId: 'P1002',
    requestType: 'Lab Results',
    requestedBy: 'Dr. Sarah Williams',
    requestDate: '2024-03-18',
    priority: 'medium',
    status: 'in_progress',
    dueDate: '2024-03-23',
  },
  {
    id: 'RR003',
    patientName: 'Emily Davis',
    patientId: 'P1003',
    requestType: 'Imaging Reports',
    requestedBy: 'Dr. Robert Brown',
    requestDate: '2024-03-15',
    priority: 'low',
    status: 'completed',
    dueDate: '2024-03-20',
  },
]

const uploadedRecordsData = [
  {
    id: 'UR001',
    fileName: 'patient_lab_results_march.pdf',
    category: 'Lab Results',
    uploadedBy: 'Admin User',
    uploadDate: '2024-03-20',
    fileSize: '2.4 MB',
    status: 'verified',
    patientCount: 15,
  },
  {
    id: 'UR002',
    fileName: 'xray_reports_batch_1.zip',
    category: 'Imaging',
    uploadedBy: 'Dr. Michael Chen',
    uploadDate: '2024-03-19',
    fileSize: '45.2 MB',
    status: 'pending_review',
    patientCount: 8,
  },
]

const fhirIntegrationData = [
  {
    id: 'FH001',
    source: 'External Hospital A',
    resourceType: 'Patient Records',
    lastSync: '2024-03-20 14:30',
    status: 'synced',
    recordsCount: 124,
    successRate: 98,
  },
  {
    id: 'FH002',
    source: 'Lab System B',
    resourceType: 'Observations',
    lastSync: '2024-03-20 12:15',
    status: 'syncing',
    recordsCount: 456,
    successRate: 95,
  },
]

const auditTrailData = [
  {
    id: 'AT001',
    action: 'Record Accessed',
    user: 'Dr. Michael Chen',
    patientId: 'P1001',
    recordType: 'Medical History',
    timestamp: '2024-03-20 15:45:00',
    ipAddress: '192.168.1.100',
    result: 'success',
  },
  {
    id: 'AT002',
    action: 'Record Downloaded',
    user: 'Dr. Sarah Williams',
    patientId: 'P1002',
    recordType: 'Lab Results',
    timestamp: '2024-03-20 14:30:00',
    ipAddress: '192.168.1.101',
    result: 'success',
  },
  {
    id: 'AT003',
    action: 'Record Modified',
    user: 'Admin User',
    patientId: 'P1003',
    recordType: 'Imaging Reports',
    timestamp: '2024-03-20 13:15:00',
    ipAddress: '192.168.1.102',
    result: 'failed',
  },
]

export default function RecordRequests() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { label: string; className: string; icon: any }> = {
      pending: { label: 'Pending', className: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20', icon: Clock },
      in_progress: { label: 'In Progress', className: 'bg-blue-500/10 text-blue-600 border-blue-500/20', icon: Activity },
      completed: { label: 'Completed', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20', icon: CheckCircle },
      synced: { label: 'Synced', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20', icon: CheckCircle },
      syncing: { label: 'Syncing', className: 'bg-blue-500/10 text-blue-600 border-blue-500/20', icon: Activity },
      verified: { label: 'Verified', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20', icon: FileCheck },
      pending_review: { label: 'Pending Review', className: 'bg-orange-500/10 text-orange-600 border-orange-500/20', icon: AlertCircle },
      failed: { label: 'Failed', className: 'bg-red-500/10 text-red-600 border-red-500/20', icon: XCircle },
      success: { label: 'Success', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20', icon: CheckCircle },
    }
    return configs[status] || configs.pending
  }

  const getPriorityBadge = (priority: string) => {
    const configs: Record<string, string> = {
      high: 'bg-red-500/10 text-red-600 border-red-500/20',
      medium: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
      low: 'bg-green-500/10 text-green-600 border-green-500/20',
    }
    return configs[priority] || configs.medium
  }

  const stats = [
    {
      title: 'Total Requests',
      value: '3',
      change: '+12%',
      trend: 'up',
      icon: FileText,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Pending Requests',
      value: '1',
      change: '-5%',
      trend: 'down',
      icon: Clock,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
    },
    {
      title: 'FHIR Integrations',
      value: '2',
      change: '+20%',
      trend: 'up',
      icon: Database,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Audit Entries',
      value: '3',
      change: '+8%',
      trend: 'up',
      icon: Shield,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
    },
  ]

  return (
    <div className="space-y-6 p-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Medical Records Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage record requests, uploads, FHIR integration, and audit trail
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button>
            <Send className="h-4 w-4 mr-2" />
            New Request
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                  <div className="flex items-center gap-1 text-xs">
                    {stat.trend === 'up' ? (
                      <ArrowUpRight className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3 text-red-500" />
                    )}
                    <span className={stat.trend === 'up' ? 'text-emerald-500' : 'text-red-500'}>
                      {stat.change}
                    </span>
                    <span className="text-muted-foreground">vs last month</span>
                  </div>
                </div>
                <div className={cn('p-3 rounded-xl', stat.bgColor)}>
                  <stat.icon className={cn('h-6 w-6', stat.color)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Record Requests Section */}
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Record Requests</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Incoming medical record transfer requests
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by patient, request type, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>

          {/* Requests Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Request ID</TableHead>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Request Type</TableHead>
                  <TableHead>Requested By</TableHead>
                  <TableHead>Request Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recordRequestsData.map((request) => {
                  const statusConfig = getStatusConfig(request.status)
                  const StatusIcon = statusConfig.icon
                  return (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.id}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{request.patientName}</div>
                          <div className="text-xs text-muted-foreground">{request.patientId}</div>
                        </div>
                      </TableCell>
                      <TableCell>{request.requestType}</TableCell>
                      <TableCell className="text-muted-foreground">{request.requestedBy}</TableCell>
                      <TableCell className="text-muted-foreground">{request.requestDate}</TableCell>
                      <TableCell className="text-muted-foreground">{request.dueDate}</TableCell>
                      <TableCell>
                        <Badge className={getPriorityBadge(request.priority)}>
                          {request.priority.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('gap-1.5', statusConfig.className)}>
                          <StatusIcon className="h-3 w-3" />
                          {statusConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Upload Records Section */}
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Upload Records</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Batch upload and manage medical records
              </p>
            </div>
            <Button variant="outline">
              <Upload className="h-4 w-4 mr-2" />
              Upload New Records
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>File ID</TableHead>
                  <TableHead>File Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Uploaded By</TableHead>
                  <TableHead>Upload Date</TableHead>
                  <TableHead>File Size</TableHead>
                  <TableHead>Patient Count</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {uploadedRecordsData.map((record) => {
                  const statusConfig = getStatusConfig(record.status)
                  const StatusIcon = statusConfig.icon
                  return (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{record.fileName}</span>
                        </div>
                      </TableCell>
                      <TableCell>{record.category}</TableCell>
                      <TableCell className="text-muted-foreground">{record.uploadedBy}</TableCell>
                      <TableCell className="text-muted-foreground">{record.uploadDate}</TableCell>
                      <TableCell className="text-muted-foreground">{record.fileSize}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{record.patientCount} patients</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('gap-1.5', statusConfig.className)}>
                          <StatusIcon className="h-3 w-3" />
                          {statusConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon">
                          <Download className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* FHIR Integration Section */}
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">FHIR Integration</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Health information exchange via FHIR standard
              </p>
            </div>
            <Button variant="outline">
              <Database className="h-4 w-4 mr-2" />
              Configure Integration
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Integration ID</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Resource Type</TableHead>
                  <TableHead>Last Sync</TableHead>
                  <TableHead>Records Count</TableHead>
                  <TableHead>Success Rate</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fhirIntegrationData.map((integration) => {
                  const statusConfig = getStatusConfig(integration.status)
                  const StatusIcon = statusConfig.icon
                  return (
                    <TableRow key={integration.id}>
                      <TableCell className="font-medium">{integration.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Database className="h-4 w-4 text-purple-500" />
                          <span className="font-medium">{integration.source}</span>
                        </div>
                      </TableCell>
                      <TableCell>{integration.resourceType}</TableCell>
                      <TableCell className="text-muted-foreground">{integration.lastSync}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{integration.recordsCount} records</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-muted rounded-full h-2">
                            <div
                              className="bg-emerald-500 h-2 rounded-full"
                              style={{ width: `${integration.successRate}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium">{integration.successRate}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('gap-1.5', statusConfig.className)}>
                          <StatusIcon className="h-3 w-3" />
                          {statusConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Audit Trail Section */}
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Audit Trail</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Track all record access and modifications for compliance
              </p>
            </div>
            <Button variant="outline">
              <History className="h-4 w-4 mr-2" />
              View Full Log
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Audit ID</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Patient ID</TableHead>
                  <TableHead>Record Type</TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Result</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {auditTrailData.map((audit) => {
                  const resultConfig = getStatusConfig(audit.result)
                  const ResultIcon = resultConfig.icon
                  return (
                    <TableRow key={audit.id}>
                      <TableCell className="font-medium">{audit.id}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4 text-blue-500" />
                          <span className="font-medium">{audit.action}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{audit.user}</TableCell>
                      <TableCell className="font-mono text-sm">{audit.patientId}</TableCell>
                      <TableCell>{audit.recordType}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">{audit.timestamp}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {audit.ipAddress}
                      </TableCell>
                      <TableCell>
                        <Badge className={cn('gap-1.5', resultConfig.className)}>
                          <ResultIcon className="h-3 w-3" />
                          {resultConfig.label}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
