import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Flag, Settings2, Users, Globe, Beaker } from 'lucide-react'

const featureFlags = [
  { id: '1', name: 'New Treatment Booking Flow', description: 'Enhanced multi-step treatment booking', environment: 'Production', enabled: true, rollout: 100 },
  { id: '2', name: 'AI Chat Support', description: 'AI-powered patient support chat', environment: 'Beta', enabled: true, rollout: 25 },
  { id: '3', name: 'Video Consultation v2', description: 'Updated video call interface', environment: 'Staging', enabled: false, rollout: 0 },
  { id: '4', name: 'Blockchain Verification Badge', description: 'Show verification status on records', environment: 'Production', enabled: true, rollout: 100 },
  { id: '5', name: 'Multi-language Support', description: 'Support for 10+ languages', environment: 'Beta', enabled: true, rollout: 50 },
  { id: '6', name: 'Insurance Pre-approval', description: 'Automated insurance pre-approval', environment: 'Development', enabled: false, rollout: 0 },
]

export default function FeatureFlags() {
  const getEnvBadge = (env: string) => {
    switch (env) {
      case 'Production':
        return <Badge variant="success">Production</Badge>
      case 'Beta':
        return <Badge variant="warning">Beta</Badge>
      case 'Staging':
        return <Badge variant="info">Staging</Badge>
      case 'Development':
        return <Badge variant="outline">Development</Badge>
      default:
        return <Badge>{env}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Feature Flags</h1>
          <p className="text-muted-foreground">Enable or disable platform features</p>
        </div>
        <Button>
          <Flag className="h-4 w-4 mr-2" />
          Create Flag
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Flag className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold">{featureFlags.length}</p>
                <p className="text-xs text-muted-foreground">Total Flags</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                <Settings2 className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-xl font-bold">{featureFlags.filter(f => f.enabled).length}</p>
                <p className="text-xs text-muted-foreground">Enabled</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10">
                <Beaker className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-xl font-bold">{featureFlags.filter(f => f.environment === 'Beta').length}</p>
                <p className="text-xs text-muted-foreground">In Beta</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                <Globe className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-xl font-bold">{featureFlags.filter(f => f.environment === 'Production' && f.enabled).length}</p>
                <p className="text-xs text-muted-foreground">Live</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {featureFlags.map((flag) => (
              <div key={flag.id} className="flex items-center justify-between p-4 hover:bg-muted/50">
                <div className="flex items-center gap-4">
                  <Switch checked={flag.enabled} />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{flag.name}</h3>
                      {getEnvBadge(flag.environment)}
                    </div>
                    <p className="text-sm text-muted-foreground">{flag.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-medium">{flag.rollout}%</p>
                    <p className="text-xs text-muted-foreground">Rollout</p>
                  </div>
                  <Button variant="outline" size="sm">Configure</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
