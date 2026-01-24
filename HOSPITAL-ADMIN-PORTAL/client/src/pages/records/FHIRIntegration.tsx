import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Link2,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Settings,
  Shield,
  Database,
  Activity,
  Info,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn, formatDate } from '@/lib/utils'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

// Mock connected systems
const connectedSystems = [
  {
    id: 'SYS-001',
    name: 'Epic MyChart',
    endpoint: 'https://epic.hospital.com/fhir/r4',
    status: 'connected',
    lastSync: '2024-01-22T10:30:00',
    recordsImported: 1256,
  },
  {
    id: 'SYS-002',
    name: 'Cerner PowerChart',
    endpoint: 'https://cerner.clinic.com/fhir/r4',
    status: 'connected',
    lastSync: '2024-01-22T08:15:00',
    recordsImported: 843,
  },
  {
    id: 'SYS-003',
    name: 'Athena Health',
    endpoint: 'https://athena.medcenter.com/fhir/r4',
    status: 'error',
    lastSync: '2024-01-20T14:00:00',
    recordsImported: 324,
    error: 'Authentication token expired',
  },
  {
    id: 'SYS-004',
    name: 'AllScripts',
    endpoint: 'https://allscripts.partner.com/fhir/r4',
    status: 'disconnected',
    lastSync: null,
    recordsImported: 0,
  },
]

const syncHistory = [
  { date: '2024-01-22T10:30:00', system: 'Epic MyChart', records: 45, status: 'success' },
  { date: '2024-01-22T08:15:00', system: 'Cerner PowerChart', records: 23, status: 'success' },
  { date: '2024-01-21T16:00:00', system: 'Epic MyChart', records: 67, status: 'success' },
  { date: '2024-01-20T14:00:00', system: 'Athena Health', records: 0, status: 'failed' },
  { date: '2024-01-20T10:00:00', system: 'Epic MyChart', records: 89, status: 'success' },
]

const statusConfig = {
  connected: { label: 'Connected', className: 'bg-success/15 text-success', icon: CheckCircle },
  error: { label: 'Error', className: 'bg-destructive/15 text-destructive', icon: XCircle },
  disconnected: { label: 'Disconnected', className: 'bg-muted text-muted-foreground', icon: AlertCircle },
}

export default function FHIRIntegration() {
  const navigate = useNavigate()
  const [autoSync, setAutoSync] = useState(true)

  const totalRecords = connectedSystems.reduce((sum, s) => sum + s.recordsImported, 0)
  const connectedCount = connectedSystems.filter((s) => s.status === 'connected').length

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">FHIR Integration</h1>
          <p className="text-muted-foreground">Manage healthcare data interoperability</p>
        </div>
        <Button variant="outline" disabled>
          <RefreshCw className="h-4 w-4 mr-2" />
          Sync All
        </Button>
        <Button disabled>
          <Link2 className="h-4 w-4 mr-2" />
          Connect System
        </Button>
      </div>

      {/* Backend Not Available Alert */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertTitle>FHIR Integration - Coming Soon</AlertTitle>
        <AlertDescription>
          The FHIR integration backend endpoints are currently under development. The data shown below
          is for demonstration purposes only. Full FHIR integration functionality will be available in a
          future release.
        </AlertDescription>
      </Alert>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Connected Systems</p>
                <p className="text-2xl font-bold">{connectedCount}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <Link2 className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Records</p>
                <p className="text-2xl font-bold">{totalRecords.toLocaleString()}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Database className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">FHIR Version</p>
                <p className="text-2xl font-bold">R4</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <Shield className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Last Sync</p>
                <p className="text-2xl font-bold">2h ago</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Activity className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="systems" className="space-y-4">
        <TabsList>
          <TabsTrigger value="systems">Connected Systems</TabsTrigger>
          <TabsTrigger value="history">Sync History</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="systems" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {connectedSystems.map((system) => {
              const config = statusConfig[system.status as keyof typeof statusConfig]
              const StatusIcon = config.icon
              return (
                <Card key={system.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold">{system.name}</h3>
                        <p className="text-xs text-muted-foreground font-mono truncate max-w-[250px]">
                          {system.endpoint}
                        </p>
                      </div>
                      <Badge className={cn('gap-1', config.className)}>
                        <StatusIcon className="h-3 w-3" />
                        {config.label}
                      </Badge>
                    </div>

                    {system.error && (
                      <div className="mb-4 p-2 bg-destructive/10 rounded text-sm text-destructive">
                        {system.error}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                      <div>
                        <p className="text-muted-foreground">Records Imported</p>
                        <p className="font-semibold">{system.recordsImported.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Last Sync</p>
                        <p className="font-semibold">
                          {system.lastSync ? formatDate(system.lastSync) : 'Never'}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1" disabled>
                        <Settings className="h-4 w-4 mr-1" />
                        Configure
                      </Button>
                      {system.status === 'connected' && (
                        <Button variant="outline" size="sm" className="flex-1" disabled>
                          <RefreshCw className="h-4 w-4 mr-1" />
                          Sync Now
                        </Button>
                      )}
                      {system.status === 'error' && (
                        <Button variant="outline" size="sm" className="flex-1" disabled>
                          <RefreshCw className="h-4 w-4 mr-1" />
                          Retry
                        </Button>
                      )}
                      {system.status === 'disconnected' && (
                        <Button size="sm" className="flex-1" disabled>
                          <Link2 className="h-4 w-4 mr-1" />
                          Connect
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sync History</CardTitle>
              <CardDescription>Recent data synchronization events</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>System</TableHead>
                    <TableHead>Records</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {syncHistory.map((sync, index) => (
                    <TableRow key={index}>
                      <TableCell className="text-muted-foreground">
                        {formatDate(sync.date)}
                      </TableCell>
                      <TableCell className="font-medium">{sync.system}</TableCell>
                      <TableCell>{sync.records}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            sync.status === 'success'
                              ? 'bg-success/15 text-success'
                              : 'bg-destructive/15 text-destructive'
                          }
                        >
                          {sync.status === 'success' ? (
                            <CheckCircle className="h-3 w-3 mr-1" />
                          ) : (
                            <XCircle className="h-3 w-3 mr-1" />
                          )}
                          {sync.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sync Settings</CardTitle>
              <CardDescription>Configure automatic synchronization</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Auto Sync</p>
                  <p className="text-sm text-muted-foreground">
                    Automatically sync records from connected systems
                  </p>
                </div>
                <Switch checked={autoSync} onCheckedChange={setAutoSync} />
              </div>

              <div className="space-y-2">
                <Label>Sync Interval</Label>
                <div className="flex gap-2">
                  <Input type="number" defaultValue="6" className="w-24" />
                  <span className="flex items-center text-muted-foreground">hours</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Resource Types to Sync</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {['Patient', 'Observation', 'Condition', 'Procedure', 'Medication', 'Immunization'].map(
                    (resource) => (
                      <label
                        key={resource}
                        className="flex items-center gap-2 p-2 border rounded cursor-pointer hover:bg-muted/50"
                      >
                        <input type="checkbox" defaultChecked className="rounded" />
                        <span className="text-sm">{resource}</span>
                      </label>
                    )
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>API Configuration</CardTitle>
              <CardDescription>FHIR server settings for this hospital</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>FHIR Server URL</Label>
                <Input value="https://api.carebrew.com/fhir/r4" readOnly />
              </div>
              <div className="space-y-2">
                <Label>Client ID</Label>
                <Input value="hospital-admin-client-id" readOnly />
              </div>
              <div className="space-y-2">
                <Label>API Key</Label>
                <Input type="password" value="************************" readOnly />
              </div>
              <Button variant="outline">Regenerate API Key</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
