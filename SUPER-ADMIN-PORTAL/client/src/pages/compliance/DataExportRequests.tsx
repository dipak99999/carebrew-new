import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Download, Clock, CheckCircle2, XCircle, Eye, User, Globe } from 'lucide-react'

const exportRequests = [
  { id: '1', user: 'Ahmed Khalil', email: 'ahmed.k@email.com', type: 'GDPR Export', requestDate: '2024-03-10', status: 'Pending', deadline: '2024-04-10' },
  { id: '2', user: 'Sarah Johnson', email: 'sarah.j@email.com', type: 'Data Deletion', requestDate: '2024-03-08', status: 'In Progress', deadline: '2024-04-08' },
  { id: '3', user: 'John Smith', email: 'john.s@email.com', type: 'GDPR Export', requestDate: '2024-03-05', status: 'Completed', deadline: '2024-04-05' },
  { id: '4', user: 'Maria Garcia', email: 'maria.g@email.com', type: 'Account Data', requestDate: '2024-03-01', status: 'Completed', deadline: '2024-04-01' },
]

const stats = {
  pendingRequests: 5,
  inProgress: 3,
  completedMonth: 12,
  avgProcessingTime: '3 days',
}

export default function DataExportRequests() {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Pending':
        return <Badge variant="warning">Pending</Badge>
      case 'In Progress':
        return <Badge variant="info">In Progress</Badge>
      case 'Completed':
        return <Badge variant="success">Completed</Badge>
      case 'Rejected':
        return <Badge variant="destructive">Rejected</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Data Export Requests</h1>
          <p className="text-muted-foreground">GDPR and data portability requests</p>
        </div>
        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export All
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                <Clock className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.pendingRequests}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10">
                <Globe className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.inProgress}</p>
                <p className="text-xs text-muted-foreground">In Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.completedMonth}</p>
                <p className="text-xs text-muted-foreground">Completed (30d)</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.avgProcessingTime}</p>
                <p className="text-xs text-muted-foreground">Avg Processing</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Export Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Request Type</TableHead>
                <TableHead>Request Date</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {exportRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{request.user}</p>
                        <p className="text-xs text-muted-foreground">{request.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="outline">{request.type}</Badge></TableCell>
                  <TableCell className="text-muted-foreground">{request.requestDate}</TableCell>
                  <TableCell className="text-muted-foreground">{request.deadline}</TableCell>
                  <TableCell>{getStatusBadge(request.status)}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      {request.status === 'Pending' && (
                        <Button size="sm">Process</Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
