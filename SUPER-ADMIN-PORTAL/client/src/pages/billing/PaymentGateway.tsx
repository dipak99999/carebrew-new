import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Globe,
  TrendingUp,
} from 'lucide-react'

const gateways = [
  { name: 'Stripe', status: 'Active', uptime: 99.99, volume: '$1.2M', transactions: 12500 },
  { name: 'PayPal', status: 'Active', uptime: 99.95, volume: '$450K', transactions: 5200 },
  { name: 'Razorpay', status: 'Active', uptime: 99.98, volume: '$380K', transactions: 8900 },
  { name: 'Adyen', status: 'Degraded', uptime: 98.50, volume: '$220K', transactions: 2100 },
]

const stats = {
  totalVolume: '$2.25M',
  successRate: '99.2%',
  avgProcessingTime: '1.2s',
  failedTransactions: 45,
}

export default function PaymentGateway() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Payment Gateway</h1>
        <p className="text-muted-foreground">Monitor payment processing status</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.totalVolume}</p>
                <p className="text-xs text-muted-foreground">Monthly Volume</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                <TrendingUp className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.successRate}</p>
                <p className="text-xs text-muted-foreground">Success Rate</p>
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
                <p className="text-xl font-bold">{stats.avgProcessingTime}</p>
                <p className="text-xs text-muted-foreground">Avg Processing</p>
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
                <p className="text-xl font-bold">{stats.failedTransactions}</p>
                <p className="text-xs text-muted-foreground">Failed (24h)</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {gateways.map((gateway) => (
          <Card key={gateway.name} className={gateway.status === 'Degraded' ? 'border-warning' : ''}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-primary" />
                  <CardTitle>{gateway.name}</CardTitle>
                </div>
                <Badge variant={gateway.status === 'Active' ? 'success' : 'warning'}>
                  {gateway.status === 'Active' && <CheckCircle2 className="h-3 w-3 mr-1" />}
                  {gateway.status === 'Degraded' && <AlertTriangle className="h-3 w-3 mr-1" />}
                  {gateway.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Uptime</span>
                    <span className={gateway.uptime >= 99.9 ? 'text-success' : 'text-warning'}>
                      {gateway.uptime}%
                    </span>
                  </div>
                  <Progress value={gateway.uptime} className="h-2" />
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Volume</span>
                    <p className="font-medium">{gateway.volume}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Transactions</span>
                    <p className="font-medium">{gateway.transactions.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
