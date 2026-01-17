import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Server,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Cpu,
  HardDrive,
  Wifi,
  Globe,
} from 'lucide-react'

const nodes = [
  {
    id: '1',
    name: 'Node-US-East-1',
    region: 'US East (Virginia)',
    status: 'Online',
    cpu: 45,
    memory: 62,
    storage: 38,
    peers: 24,
    latency: 12,
    blockHeight: 18234567,
  },
  {
    id: '2',
    name: 'Node-EU-West-1',
    region: 'EU (Ireland)',
    status: 'Online',
    cpu: 38,
    memory: 55,
    storage: 42,
    peers: 22,
    latency: 28,
    blockHeight: 18234567,
  },
  {
    id: '3',
    name: 'Node-AP-South-1',
    region: 'Asia Pacific (Mumbai)',
    status: 'Online',
    cpu: 52,
    memory: 68,
    storage: 45,
    peers: 20,
    latency: 45,
    blockHeight: 18234567,
  },
  {
    id: '4',
    name: 'Node-ME-South-1',
    region: 'Middle East (UAE)',
    status: 'Degraded',
    cpu: 78,
    memory: 82,
    storage: 71,
    peers: 15,
    latency: 85,
    blockHeight: 18234565,
  },
]

const stats = {
  totalNodes: 12,
  onlineNodes: 11,
  degradedNodes: 1,
  avgLatency: '35ms',
}

export default function NodeHealth() {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Online':
        return <Badge variant="success">Online</Badge>
      case 'Degraded':
        return <Badge variant="warning">Degraded</Badge>
      case 'Offline':
        return <Badge variant="destructive">Offline</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getHealthColor = (value: number) => {
    if (value < 60) return 'text-success'
    if (value < 80) return 'text-warning'
    return 'text-destructive'
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Node Health</h1>
        <p className="text-muted-foreground">Blockchain node monitoring and status</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Server className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.totalNodes}</p>
                <p className="text-xs text-muted-foreground">Total Nodes</p>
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
                <p className="text-2xl font-bold">{stats.onlineNodes}</p>
                <p className="text-xs text-muted-foreground">Online</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                <AlertTriangle className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.degradedNodes}</p>
                <p className="text-xs text-muted-foreground">Degraded</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10">
                <Activity className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.avgLatency}</p>
                <p className="text-xs text-muted-foreground">Avg Latency</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {nodes.map((node) => (
          <Card key={node.id} className={node.status === 'Degraded' ? 'border-warning' : ''}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Server className="h-5 w-5 text-primary" />
                  <div>
                    <CardTitle className="text-lg">{node.name}</CardTitle>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Globe className="h-3 w-3" />
                      {node.region}
                    </p>
                  </div>
                </div>
                {getStatusBadge(node.status)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Cpu className="h-3 w-3" /> CPU
                    </span>
                    <span className={getHealthColor(node.cpu)}>{node.cpu}%</span>
                  </div>
                  <Progress value={node.cpu} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Activity className="h-3 w-3" /> Memory
                    </span>
                    <span className={getHealthColor(node.memory)}>{node.memory}%</span>
                  </div>
                  <Progress value={node.memory} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <HardDrive className="h-3 w-3" /> Storage
                    </span>
                    <span className={getHealthColor(node.storage)}>{node.storage}%</span>
                  </div>
                  <Progress value={node.storage} className="h-2" />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Wifi className="h-3 w-3" /> Latency
                  </span>
                  <span>{node.latency}ms</span>
                </div>
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t text-sm">
                <span className="text-muted-foreground">Block Height</span>
                <span className="font-mono">{node.blockHeight.toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
