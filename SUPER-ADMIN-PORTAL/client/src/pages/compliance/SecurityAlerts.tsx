import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, Shield, Eye, XCircle, CheckCircle2, Clock, AlertCircle } from 'lucide-react'

const alerts = [
  {
    id: '1',
    severity: 'Critical',
    title: 'Multiple Failed Login Attempts',
    description: 'Detected 15 failed login attempts from IP 192.168.1.250',
    time: '5 mins ago',
    status: 'Open',
  },
  {
    id: '2',
    severity: 'High',
    title: 'Unusual API Activity',
    description: 'Abnormal spike in API calls from Agency ID #4521',
    time: '30 mins ago',
    status: 'Investigating',
  },
  {
    id: '3',
    severity: 'Medium',
    title: 'Expired SSL Certificate Warning',
    description: 'SSL certificate for api.medibridge.com expiring in 14 days',
    time: '2 hours ago',
    status: 'Open',
  },
  {
    id: '4',
    severity: 'Low',
    title: 'New Admin Login Location',
    description: 'Admin user logged in from new location: Singapore',
    time: '4 hours ago',
    status: 'Resolved',
  },
]

const stats = {
  openAlerts: 3,
  critical: 1,
  resolved24h: 12,
  avgResponseTime: '15 mins',
}

export default function SecurityAlerts() {
  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Critical':
        return <Badge variant="destructive">Critical</Badge>
      case 'High':
        return <Badge variant="warning">High</Badge>
      case 'Medium':
        return <Badge variant="info">Medium</Badge>
      case 'Low':
        return <Badge variant="outline">Low</Badge>
      default:
        return <Badge>{severity}</Badge>
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Open':
        return <Badge variant="destructive">Open</Badge>
      case 'Investigating':
        return <Badge variant="warning">Investigating</Badge>
      case 'Resolved':
        return <Badge variant="success">Resolved</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Security Alerts</h1>
          <p className="text-muted-foreground">Monitor security threats and anomalies</p>
        </div>
        <Button>
          <Shield className="h-4 w-4 mr-2" />
          Run Security Scan
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-destructive/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.openAlerts}</p>
                <p className="text-xs text-muted-foreground">Open Alerts</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10">
                <AlertCircle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.critical}</p>
                <p className="text-xs text-muted-foreground">Critical</p>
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
                <p className="text-xl font-bold">{stats.resolved24h}</p>
                <p className="text-xs text-muted-foreground">Resolved (24h)</p>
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
                <p className="text-xl font-bold">{stats.avgResponseTime}</p>
                <p className="text-xs text-muted-foreground">Avg Response</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-lg border ${
                  alert.severity === 'Critical' ? 'border-destructive bg-destructive/5' : 'bg-muted/50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <AlertTriangle
                      className={`h-5 w-5 mt-0.5 ${
                        alert.severity === 'Critical' ? 'text-destructive' : 'text-warning'
                      }`}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{alert.title}</h3>
                        {getSeverityBadge(alert.severity)}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{alert.description}</p>
                      <p className="text-xs text-muted-foreground mt-2">{alert.time}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(alert.status)}
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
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
