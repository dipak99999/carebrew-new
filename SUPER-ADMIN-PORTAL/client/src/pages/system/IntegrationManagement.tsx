import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Plug, CheckCircle2, AlertTriangle, RefreshCw, Settings } from 'lucide-react'

const integrations = [
  { name: 'Stripe', category: 'Payment', status: 'Connected', health: 100, apiCalls: '125K', lastSync: '2 mins ago' },
  { name: 'PayPal', category: 'Payment', status: 'Connected', health: 98, apiCalls: '45K', lastSync: '5 mins ago' },
  { name: 'Twilio', category: 'Communication', status: 'Connected', health: 100, apiCalls: '89K', lastSync: '1 min ago' },
  { name: 'SendGrid', category: 'Email', status: 'Connected', health: 99, apiCalls: '234K', lastSync: '3 mins ago' },
  { name: 'AWS S3', category: 'Storage', status: 'Connected', health: 100, apiCalls: '567K', lastSync: '1 min ago' },
  { name: 'Google Maps', category: 'Location', status: 'Degraded', health: 85, apiCalls: '78K', lastSync: '10 mins ago' },
]

const stats = {
  total: 12,
  connected: 11,
  degraded: 1,
  offline: 0,
}

export default function IntegrationManagement() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Integration Management</h1>
          <p className="text-muted-foreground">External API connections and status</p>
        </div>
        <Button>
          <Plug className="h-4 w-4 mr-2" />
          Add Integration
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Plug className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total</p>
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
                <p className="text-xl font-bold">{stats.connected}</p>
                <p className="text-xs text-muted-foreground">Connected</p>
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
                <p className="text-xl font-bold">{stats.degraded}</p>
                <p className="text-xs text-muted-foreground">Degraded</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.offline}</p>
                <p className="text-xs text-muted-foreground">Offline</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {integrations.map((integration) => (
          <Card key={integration.name} className={integration.status === 'Degraded' ? 'border-warning' : ''}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold">{integration.name}</h3>
                  <Badge variant="outline" className="text-xs">{integration.category}</Badge>
                </div>
                <Badge variant={integration.status === 'Connected' ? 'success' : 'warning'}>
                  {integration.status}
                </Badge>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Health</span>
                    <span>{integration.health}%</span>
                  </div>
                  <Progress value={integration.health} className="h-2" />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">API Calls (30d)</span>
                  <span>{integration.apiCalls}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Last Sync</span>
                  <span className="text-success">{integration.lastSync}</span>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm" className="flex-1">
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Sync
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  <Settings className="h-4 w-4 mr-1" />
                  Config
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
