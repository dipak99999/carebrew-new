import {
  Link2,
  CheckCircle,
  XCircle,
  Settings,
  ExternalLink,
  RefreshCw,
  Plus,
  CreditCard,
  MessageSquare,
  Mail,
  Video,
  Database,
  Shield,
  AlertCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn, formatDate } from '@/lib/utils'

// NOTE: Using mock data - Integration API endpoints not yet implemented
// Mock integrations data
const integrations = {
  payment: [
    {
      id: 'stripe',
      name: 'Stripe',
      description: 'Credit card and payment processing',
      icon: CreditCard,
      status: 'connected',
      lastSync: '2024-01-22T10:00:00',
      enabled: true,
    },
    {
      id: 'paypal',
      name: 'PayPal',
      description: 'PayPal payment gateway',
      icon: CreditCard,
      status: 'disconnected',
      lastSync: null,
      enabled: false,
    },
  ],
  communication: [
    {
      id: 'twilio',
      name: 'Twilio',
      description: 'SMS and voice communications',
      icon: MessageSquare,
      status: 'connected',
      lastSync: '2024-01-22T09:30:00',
      enabled: true,
    },
    {
      id: 'sendgrid',
      name: 'SendGrid',
      description: 'Email delivery service',
      icon: Mail,
      status: 'connected',
      lastSync: '2024-01-22T08:00:00',
      enabled: true,
    },
    {
      id: 'zoom',
      name: 'Zoom',
      description: 'Video consultations',
      icon: Video,
      status: 'connected',
      lastSync: '2024-01-21T14:00:00',
      enabled: true,
    },
  ],
  healthcare: [
    {
      id: 'epic',
      name: 'Epic MyChart',
      description: 'EHR integration via FHIR',
      icon: Database,
      status: 'connected',
      lastSync: '2024-01-22T10:30:00',
      enabled: true,
    },
    {
      id: 'cerner',
      name: 'Cerner',
      description: 'Health information exchange',
      icon: Database,
      status: 'connected',
      lastSync: '2024-01-22T08:15:00',
      enabled: true,
    },
    {
      id: 'athena',
      name: 'Athena Health',
      description: 'Practice management integration',
      icon: Database,
      status: 'error',
      lastSync: '2024-01-20T14:00:00',
      enabled: true,
      error: 'Authentication token expired',
    },
  ],
  security: [
    {
      id: 'okta',
      name: 'Okta',
      description: 'Single sign-on (SSO)',
      icon: Shield,
      status: 'connected',
      lastSync: '2024-01-22T07:00:00',
      enabled: true,
    },
    {
      id: 'auth0',
      name: 'Auth0',
      description: 'Identity management',
      icon: Shield,
      status: 'disconnected',
      lastSync: null,
      enabled: false,
    },
  ],
}

const statusConfig = {
  connected: { label: 'Connected', className: 'bg-success/15 text-success', icon: CheckCircle },
  disconnected: { label: 'Not Connected', className: 'bg-muted text-muted-foreground', icon: XCircle },
  error: { label: 'Error', className: 'bg-destructive/15 text-destructive', icon: XCircle },
}

export default function IntegrationSettings() {
  const allIntegrations = [
    ...integrations.payment,
    ...integrations.communication,
    ...integrations.healthcare,
    ...integrations.security,
  ]

  const connectedCount = allIntegrations.filter((i) => i.status === 'connected').length
  const errorCount = allIntegrations.filter((i) => i.status === 'error').length

  const renderIntegrationCard = (integration: typeof allIntegrations[0]) => {
    const statusCfg = statusConfig[integration.status as keyof typeof statusConfig]
    const StatusIcon = statusCfg.icon
    const Icon = integration.icon

    return (
      <Card key={integration.id}>
        <CardContent className="pt-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Icon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">{integration.name}</h3>
                <p className="text-sm text-muted-foreground">{integration.description}</p>
              </div>
            </div>
            <Switch checked={integration.enabled} />
          </div>

          {integration.error && (
            <div className="mb-4 p-2 bg-destructive/10 rounded text-sm text-destructive">
              {integration.error}
            </div>
          )}

          <div className="flex items-center justify-between">
            <Badge className={cn('gap-1', statusCfg.className)}>
              <StatusIcon className="h-3 w-3" />
              {statusCfg.label}
            </Badge>
            {integration.lastSync && (
              <span className="text-xs text-muted-foreground">
                Last sync: {formatDate(integration.lastSync)}
              </span>
            )}
          </div>

          <div className="flex gap-2 mt-4 pt-4 border-t">
            <Button variant="outline" size="sm" className="flex-1">
              <Settings className="h-4 w-4 mr-1" />
              Configure
            </Button>
            {integration.status === 'connected' ? (
              <Button variant="outline" size="sm" className="flex-1">
                <RefreshCw className="h-4 w-4 mr-1" />
                Sync
              </Button>
            ) : (
              <Button size="sm" className="flex-1">
                <Link2 className="h-4 w-4 mr-1" />
                Connect
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Integration Settings</h1>
          <p className="text-muted-foreground">Connect and manage third-party services</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Integration
        </Button>
      </div>

      {/* API Notice */}
      <Card className="border-warning/50 bg-warning/5">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-warning mt-0.5" />
            <div>
              <p className="font-medium text-warning">Mock Data Notice</p>
              <p className="text-sm text-muted-foreground mt-1">
                Integration API endpoints are not yet implemented. This page currently displays mock data for demonstration purposes.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Integrations</p>
                <p className="text-2xl font-bold">{allIntegrations.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Link2 className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Connected</p>
                <p className="text-2xl font-bold">{connectedCount}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Errors</p>
                <p className="text-2xl font-bold">{errorCount}</p>
              </div>
              <div className="p-3 rounded-xl bg-destructive/10">
                <XCircle className="h-5 w-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Integration Categories */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All ({allIntegrations.length})</TabsTrigger>
          <TabsTrigger value="payment">Payment ({integrations.payment.length})</TabsTrigger>
          <TabsTrigger value="communication">Communication ({integrations.communication.length})</TabsTrigger>
          <TabsTrigger value="healthcare">Healthcare ({integrations.healthcare.length})</TabsTrigger>
          <TabsTrigger value="security">Security ({integrations.security.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {allIntegrations.map(renderIntegrationCard)}
          </div>
        </TabsContent>

        <TabsContent value="payment">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {integrations.payment.map(renderIntegrationCard)}
          </div>
        </TabsContent>

        <TabsContent value="communication">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {integrations.communication.map(renderIntegrationCard)}
          </div>
        </TabsContent>

        <TabsContent value="healthcare">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {integrations.healthcare.map(renderIntegrationCard)}
          </div>
        </TabsContent>

        <TabsContent value="security">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {integrations.security.map(renderIntegrationCard)}
          </div>
        </TabsContent>
      </Tabs>

      {/* API Keys */}
      <Card>
        <CardHeader>
          <CardTitle>API Configuration</CardTitle>
          <CardDescription>Manage API keys and webhook endpoints</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">API Key</h4>
              <code className="text-xs bg-muted px-2 py-1 rounded block truncate">
                sk_live_****************************abcd
              </code>
              <Button variant="link" className="p-0 h-auto mt-2 text-sm">
                Regenerate Key
              </Button>
            </div>
            <div className="p-4 border rounded-lg">
              <h4 className="font-medium mb-2">Webhook URL</h4>
              <code className="text-xs bg-muted px-2 py-1 rounded block truncate">
                https://api.carebrew.com/webhooks/v1
              </code>
              <Button variant="link" className="p-0 h-auto mt-2 text-sm">
                View Events
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
