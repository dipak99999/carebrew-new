import { useState } from 'react'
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
import {
  Search,
  Filter,
  Download,
  LogIn,
  LogOut,
  FileText,
  CreditCard,
  Settings,
  Eye,
  Activity,
  Clock,
} from 'lucide-react'

// Mock activity data
const activityLogs = [
  {
    id: '1',
    user: 'Ahmed Khalil',
    email: 'ahmed.k@email.com',
    action: 'Login',
    description: 'User logged in successfully',
    ip: '192.168.1.100',
    device: 'Chrome / Windows',
    timestamp: '2024-03-15 14:30:22',
    type: 'auth',
  },
  {
    id: '2',
    user: 'Dr. Priya Sharma',
    email: 'priya.sharma@hospital.com',
    action: 'View Record',
    description: 'Accessed patient medical record #MR-2024-001',
    ip: '192.168.1.101',
    device: 'Safari / macOS',
    timestamp: '2024-03-15 14:25:18',
    type: 'access',
  },
  {
    id: '3',
    user: 'Apollo Hospital',
    email: 'admin@apollo.com',
    action: 'Payment',
    description: 'Monthly subscription payment processed',
    ip: '192.168.1.102',
    device: 'Chrome / Windows',
    timestamp: '2024-03-15 14:20:05',
    type: 'payment',
  },
  {
    id: '4',
    user: 'John Smith',
    email: 'john.smith@email.com',
    action: 'Profile Update',
    description: 'Updated contact information',
    ip: '192.168.1.103',
    device: 'Firefox / Linux',
    timestamp: '2024-03-15 14:15:33',
    type: 'settings',
  },
  {
    id: '5',
    user: 'MediTravel Agency',
    email: 'contact@meditravel.com',
    action: 'Logout',
    description: 'User logged out',
    ip: '192.168.1.104',
    device: 'Chrome / Android',
    timestamp: '2024-03-15 14:10:11',
    type: 'auth',
  },
]

const stats = {
  totalLogins: 1284,
  activeUsers: 892,
  failedLogins: 23,
  avgSessionTime: '12m 34s',
}

const actionTypes = ['All Actions', 'Login', 'Logout', 'View Record', 'Payment', 'Profile Update']

export default function UserActivity() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedAction, setSelectedAction] = useState('All Actions')

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'auth':
        return <LogIn className="h-4 w-4 text-info" />
      case 'access':
        return <Eye className="h-4 w-4 text-primary" />
      case 'payment':
        return <CreditCard className="h-4 w-4 text-success" />
      case 'settings':
        return <Settings className="h-4 w-4 text-muted-foreground" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">User Activity</h1>
          <p className="text-muted-foreground">
            Monitor user login history, actions, and system events
          </p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Logs
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <LogIn className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalLogins}</p>
                <p className="text-xs text-muted-foreground">Logins Today</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                <Activity className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.activeUsers}</p>
                <p className="text-xs text-muted-foreground">Active Now</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10">
                <LogOut className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.failedLogins}</p>
                <p className="text-xs text-muted-foreground">Failed Logins</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10">
                <Clock className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.avgSessionTime}</p>
                <p className="text-xs text-muted-foreground">Avg Session</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by user or IP..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedAction} onValueChange={setSelectedAction}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Action Type" />
              </SelectTrigger>
              <SelectContent>
                {actionTypes.map((action) => (
                  <SelectItem key={action} value={action}>
                    {action}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Activity Table */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Log</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activityLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{log.user}</p>
                      <p className="text-xs text-muted-foreground">{log.email}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getActionIcon(log.type)}
                      <span className="text-sm">{log.action}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                    {log.description}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{log.ip}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{log.device}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{log.timestamp}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
