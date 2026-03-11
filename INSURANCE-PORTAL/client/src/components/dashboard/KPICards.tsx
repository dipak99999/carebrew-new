import { Card, CardContent } from '@/components/ui/card'
import {
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  FileText,
  DollarSign,
  Users
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface KPIData {
  pendingClaims: number
  approvedThisMonth: number
  rejectedThisMonth: number
  fraudAlerts: number
  avgProcessingTime: string
  approvalRate: number
  disputeRate: number
  totalClaimValue: number
}

interface KPICardsProps {
  data: KPIData
}

export function KPICards({ data }: KPICardsProps) {
  // Provide default values if data is undefined
  const safeData = data || {
    pendingClaims: 0,
    approvedThisMonth: 0,
    rejectedThisMonth: 0,
    fraudAlerts: 0,
    avgProcessingTime: '0h',
    approvalRate: 0,
    disputeRate: 0,
    totalClaimValue: 0,
  };

  const kpis = [
    {
      title: 'Pending Claims',
      value: (safeData.pendingClaims || 0).toLocaleString(),
      icon: FileText,
      iconBg: 'bg-warning/10',
      iconColor: 'text-warning',
      trend: null,
    },
    {
      title: 'Approved This Month',
      value: (safeData.approvedThisMonth || 0).toLocaleString(),
      icon: CheckCircle,
      iconBg: 'bg-success/10',
      iconColor: 'text-success',
      trend: { value: '+12%', up: true },
    },
    {
      title: 'Fraud Alerts',
      value: (safeData.fraudAlerts || 0).toLocaleString(),
      icon: AlertTriangle,
      iconBg: 'bg-destructive/10',
      iconColor: 'text-destructive',
      trend: { value: '-8%', up: false },
    },
    {
      title: 'Avg Processing Time',
      value: safeData.avgProcessingTime || '0h',
      icon: Clock,
      iconBg: 'bg-info/10',
      iconColor: 'text-info',
      trend: { value: '-2h', up: false },
    },
    {
      title: 'Approval Rate',
      value: `${safeData.approvalRate || 0}%`,
      icon: TrendingUp,
      iconBg: 'bg-success/10',
      iconColor: 'text-success',
      trend: { value: '+3%', up: true },
    },
    {
      title: 'Dispute Rate',
      value: `${safeData.disputeRate || 0}%`,
      icon: Users,
      iconBg: 'bg-primary/10',
      iconColor: 'text-primary',
      trend: { value: '-1%', up: false },
    },
    {
      title: 'Claims Value (MTD)',
      value: `$${((safeData.totalClaimValue || 0) / 1000000).toFixed(1)}M`,
      icon: DollarSign,
      iconBg: 'bg-primary/10',
      iconColor: 'text-primary',
      trend: { value: '+18%', up: true },
    },
    {
      title: 'Rejected This Month',
      value: (safeData.rejectedThisMonth || 0).toLocaleString(),
      icon: FileText,
      iconBg: 'bg-destructive/10',
      iconColor: 'text-destructive',
      trend: null,
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi, index) => (
        <Card key={kpi.title} className="card-stats animate-fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                <p className="text-2xl font-bold">{kpi.value}</p>
                {kpi.trend && (
                  <div className={cn(
                    'flex items-center gap-1 text-xs font-medium',
                    kpi.trend.up ? 'text-success' : 'text-destructive'
                  )}>
                    {kpi.trend.up ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    <span>{kpi.trend.value} vs last month</span>
                  </div>
                )}
              </div>
              <div className={cn('p-3 rounded-xl', kpi.iconBg)}>
                <kpi.icon className={cn('h-5 w-5', kpi.iconColor)} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
