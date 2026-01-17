import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  AlertTriangle,
  DollarSign,
  Clock,
  ArrowRight,
  Shield
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatCurrency } from '@/lib/utils'

interface Alert {
  id: string
  type: 'high-value' | 'fraud' | 'urgent' | 'duplicate'
  claimId: string
  title: string
  description: string
  amount?: number
  timestamp: string
  priority: 'high' | 'medium' | 'low'
}

interface AlertsPanelProps {
  alerts: Alert[]
}

const alertTypeConfig = {
  'high-value': {
    icon: DollarSign,
    color: 'text-warning',
    bg: 'bg-warning/10',
    label: 'High Value',
  },
  'fraud': {
    icon: AlertTriangle,
    color: 'text-destructive',
    bg: 'bg-destructive/10',
    label: 'Fraud Alert',
  },
  'urgent': {
    icon: Clock,
    color: 'text-info',
    bg: 'bg-info/10',
    label: 'Urgent',
  },
  'duplicate': {
    icon: Shield,
    color: 'text-primary',
    bg: 'bg-primary/10',
    label: 'Duplicate',
  },
}

const priorityColors = {
  high: 'destructive',
  medium: 'warning',
  low: 'info',
} as const

export function AlertsPanel({ alerts }: AlertsPanelProps) {
  return (
    <Card className="card-dashboard">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          Active Alerts
        </CardTitle>
        <Badge variant="destructive" className="text-xs">
          {alerts.length} Active
        </Badge>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[320px] pr-4">
          <div className="space-y-3">
            {alerts.map((alert) => {
              const config = alertTypeConfig[alert.type]
              return (
                <div
                  key={alert.id}
                  className="p-4 rounded-xl border border-border/50 hover:border-primary/30 transition-colors bg-card"
                >
                  <div className="flex items-start gap-3">
                    <div className={cn('p-2 rounded-lg', config.bg)}>
                      <config.icon className={cn('h-4 w-4', config.color)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium text-sm">{alert.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {alert.claimId}
                          </p>
                        </div>
                        <Badge
                          variant={priorityColors[alert.priority]}
                          className="text-[10px] uppercase"
                        >
                          {alert.priority}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                        {alert.description}
                      </p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-3">
                          {alert.amount && (
                            <span className="text-sm font-semibold text-foreground">
                              {formatCurrency(alert.amount)}
                            </span>
                          )}
                          <span className="text-[10px] text-muted-foreground">
                            {alert.timestamp}
                          </span>
                        </div>
                        <Button variant="ghost" size="sm" className="h-7 text-xs">
                          Review
                          <ArrowRight className="h-3 w-3 ml-1" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
