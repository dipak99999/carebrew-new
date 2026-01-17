import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Filter,
  Download,
  MoreHorizontal,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  FileText,
  Send,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn, formatDate, getInitials } from '@/lib/utils'

// Mock record requests data
const mockRequests = [
  {
    id: 'REQ-001',
    patient: { id: 'PAT-001', name: 'John Smith' },
    requestType: 'Medical History',
    requestedBy: 'Dr. Sarah Chen',
    source: 'Memorial Hospital',
    status: 'pending',
    priority: 'high',
    createdAt: '2024-01-20',
    dueDate: '2024-01-25',
  },
  {
    id: 'REQ-002',
    patient: { id: 'PAT-002', name: 'Maria Garcia' },
    requestType: 'Lab Results',
    requestedBy: 'Dr. Michael Patel',
    source: 'City Medical Center',
    status: 'completed',
    priority: 'medium',
    createdAt: '2024-01-18',
    dueDate: '2024-01-23',
  },
  {
    id: 'REQ-003',
    patient: { id: 'PAT-003', name: 'Ahmed Hassan' },
    requestType: 'Imaging Records',
    requestedBy: 'Dr. Emily Watson',
    source: 'Dubai Hospital',
    status: 'in_progress',
    priority: 'high',
    createdAt: '2024-01-19',
    dueDate: '2024-01-24',
  },
  {
    id: 'REQ-004',
    patient: { id: 'PAT-004', name: 'Sophie Mueller' },
    requestType: 'Surgical Records',
    requestedBy: 'Dr. James Wilson',
    source: 'Berlin Clinic',
    status: 'failed',
    priority: 'low',
    createdAt: '2024-01-15',
    dueDate: '2024-01-20',
  },
  {
    id: 'REQ-005',
    patient: { id: 'PAT-005', name: 'Raj Patel' },
    requestType: 'Prescription History',
    requestedBy: 'Dr. Sarah Chen',
    source: 'Apollo Hospital',
    status: 'pending',
    priority: 'medium',
    createdAt: '2024-01-21',
    dueDate: '2024-01-26',
  },
]

const statusConfig = {
  pending: { label: 'Pending', className: 'bg-warning/15 text-warning', icon: Clock },
  in_progress: { label: 'In Progress', className: 'bg-info/15 text-info', icon: FileText },
  completed: { label: 'Completed', className: 'bg-success/15 text-success', icon: CheckCircle },
  failed: { label: 'Failed', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

const priorityConfig = {
  high: { label: 'High', className: 'bg-destructive/15 text-destructive' },
  medium: { label: 'Medium', className: 'bg-warning/15 text-warning' },
  low: { label: 'Low', className: 'bg-muted text-muted-foreground' },
}

export default function RecordRequests() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredRequests = mockRequests.filter((request) => {
    const matchesSearch =
      request.patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      request.requestType.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const counts = {
    all: mockRequests.length,
    pending: mockRequests.filter((r) => r.status === 'pending').length,
    inProgress: mockRequests.filter((r) => r.status === 'in_progress').length,
    completed: mockRequests.filter((r) => r.status === 'completed').length,
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Record Requests</h1>
          <p className="text-muted-foreground">Manage medical record transfer requests</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => navigate('/records/upload')}>
            <Send className="h-4 w-4 mr-2" />
            New Request
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Requests</p>
                <p className="text-2xl font-bold">{counts.all}</p>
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
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">{counts.pending}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Clock className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">{counts.inProgress}</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <FileText className="h-5 w-5 text-info" />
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
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by patient, ID, or type..."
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
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Record Type</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Requested By</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRequests.map((request) => {
                const StatusIcon = statusConfig[request.status as keyof typeof statusConfig].icon
                return (
                  <TableRow key={request.id} className="cursor-pointer hover:bg-muted/50">
                    <TableCell className="font-medium">{request.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {getInitials(request.patient.name)}
                          </AvatarFallback>
                        </Avatar>
                        <span>{request.patient.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>{request.requestType}</TableCell>
                    <TableCell className="text-muted-foreground">{request.source}</TableCell>
                    <TableCell className="text-muted-foreground">{request.requestedBy}</TableCell>
                    <TableCell>
                      <Badge className={cn('font-medium', priorityConfig[request.priority as keyof typeof priorityConfig].className)}>
                        {priorityConfig[request.priority as keyof typeof priorityConfig].label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn('gap-1', statusConfig[request.status as keyof typeof statusConfig].className)}>
                        <StatusIcon className="h-3 w-3" />
                        {statusConfig[request.status as keyof typeof statusConfig].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatDate(request.dueDate)}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Download className="h-4 w-4 mr-2" />
                            Download Records
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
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
