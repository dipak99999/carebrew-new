import { Link } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Users,
  Building2,
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Activity,
  BarChart3,
  PieChart,
  LineChart,
} from 'lucide-react'

// Types
interface MetricCard {
  title: string
  value: string
  change: number
  changeLabel: string
  icon: React.ReactNode
  trend: 'up' | 'down'
}

interface QuickLink {
  title: string
  description: string
  href: string
  icon: React.ReactNode
  color: string
}

interface TrendItem {
  label: string
  value: number
  maxValue: number
  color: string
}

// Mock data
const metrics: MetricCard[] = [
  {
    title: 'Total Patients',
    value: '2,847',
    change: 12.5,
    changeLabel: 'vs last month',
    icon: <Users className="h-5 w-5" />,
    trend: 'up',
  },
  {
    title: 'Active Hospitals',
    value: '48',
    change: 4.2,
    changeLabel: 'vs last month',
    icon: <Building2 className="h-5 w-5" />,
    trend: 'up',
  },
  {
    title: 'Total Revenue',
    value: '$1.24M',
    change: 8.7,
    changeLabel: 'vs last month',
    icon: <DollarSign className="h-5 w-5" />,
    trend: 'up',
  },
  {
    title: 'Conversion Rate',
    value: '34.2%',
    change: -2.1,
    changeLabel: 'vs last month',
    icon: <Activity className="h-5 w-5" />,
    trend: 'down',
  },
]

const quickLinks: QuickLink[] = [
  {
    title: 'Patient Analytics',
    description: 'Track patient volumes, sources, and procedure distributions',
    href: '/analytics/patients',
    icon: <Users className="h-6 w-6" />,
    color: 'bg-blue-500/10 text-blue-600',
  },
  {
    title: 'Hospital Performance',
    description: 'Compare hospital metrics and response times',
    href: '/analytics/hospitals',
    icon: <Building2 className="h-6 w-6" />,
    color: 'bg-emerald-500/10 text-emerald-600',
  },
  {
    title: 'Revenue Analytics',
    description: 'Monitor revenue trends and commission earnings',
    href: '/analytics/revenue',
    icon: <DollarSign className="h-6 w-6" />,
    color: 'bg-violet-500/10 text-violet-600',
  },
]

const procedureTrends: TrendItem[] = [
  { label: 'Cardiac Procedures', value: 342, maxValue: 400, color: 'bg-red-500' },
  { label: 'Orthopedic Surgery', value: 287, maxValue: 400, color: 'bg-blue-500' },
  { label: 'Cosmetic Surgery', value: 234, maxValue: 400, color: 'bg-pink-500' },
  { label: 'Oncology', value: 198, maxValue: 400, color: 'bg-purple-500' },
  { label: 'Fertility Treatment', value: 156, maxValue: 400, color: 'bg-amber-500' },
]

const monthlyTrends = [
  { month: 'Jul', patients: 185, revenue: 82 },
  { month: 'Aug', patients: 203, revenue: 91 },
  { month: 'Sep', patients: 221, revenue: 98 },
  { month: 'Oct', patients: 248, revenue: 112 },
  { month: 'Nov', patients: 267, revenue: 118 },
  { month: 'Dec', patients: 289, revenue: 128 },
]

export default function AnalyticsOverview() {
  const maxPatients = Math.max(...monthlyTrends.map((m) => m.patients))
  const maxRevenue = Math.max(...monthlyTrends.map((m) => m.revenue))

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics Overview</h1>
        <p className="text-muted-foreground mt-1">
          Monitor key metrics and performance trends across your agency
        </p>
      </div>

      {/* Key Metrics Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <Card key={metric.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {metric.title}
              </CardTitle>
              <div className="rounded-lg bg-muted p-2">{metric.icon}</div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              <div className="flex items-center gap-1 mt-1">
                {metric.trend === 'up' ? (
                  <TrendingUp className="h-4 w-4 text-emerald-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
                <span
                  className={`text-sm font-medium ${
                    metric.trend === 'up' ? 'text-emerald-500' : 'text-red-500'
                  }`}
                >
                  {metric.change > 0 ? '+' : ''}
                  {metric.change}%
                </span>
                <span className="text-sm text-muted-foreground">
                  {metric.changeLabel}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Links to Detailed Analytics */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Detailed Analytics</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {quickLinks.map((link) => (
            <Card
              key={link.title}
              className="hover:border-primary/50 transition-colors cursor-pointer"
            >
              <Link to={link.href}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className={`rounded-lg p-2 ${link.color}`}>
                      {link.icon}
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <CardTitle className="mt-4">{link.title}</CardTitle>
                  <CardDescription>{link.description}</CardDescription>
                </CardHeader>
              </Link>
            </Card>
          ))}
        </div>
      </div>

      {/* Trends Overview */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly Trends Chart */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <LineChart className="h-5 w-5 text-muted-foreground" />
                  Monthly Trends
                </CardTitle>
                <CardDescription>
                  Patient volume and revenue over the last 6 months
                </CardDescription>
              </div>
              <div className="flex gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-primary" />
                  <span className="text-muted-foreground">Patients</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-emerald-500" />
                  <span className="text-muted-foreground">Revenue ($K)</span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Simple bar chart representation */}
              <div className="flex items-end justify-between gap-2 h-48">
                {monthlyTrends.map((item) => (
                  <div
                    key={item.month}
                    className="flex-1 flex flex-col items-center gap-2"
                  >
                    <div className="w-full flex gap-1 items-end h-40">
                      {/* Patients bar */}
                      <div
                        className="flex-1 bg-primary/80 rounded-t-sm transition-all hover:bg-primary"
                        style={{
                          height: `${(item.patients / maxPatients) * 100}%`,
                        }}
                        title={`${item.patients} patients`}
                      />
                      {/* Revenue bar */}
                      <div
                        className="flex-1 bg-emerald-500/80 rounded-t-sm transition-all hover:bg-emerald-500"
                        style={{
                          height: `${(item.revenue / maxRevenue) * 100}%`,
                        }}
                        title={`$${item.revenue}K revenue`}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {item.month}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Procedure Distribution */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5 text-muted-foreground" />
                  Procedure Distribution
                </CardTitle>
                <CardDescription>
                  Top procedures by patient volume this quarter
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/analytics/patients">View All</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {procedureTrends.map((item) => (
                <div key={item.label} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{item.label}</span>
                    <span className="text-muted-foreground">{item.value}</span>
                  </div>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all`}
                      style={{ width: `${(item.value / item.maxValue) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-muted-foreground" />
                Quick Stats
              </CardTitle>
              <CardDescription>
                Key performance indicators at a glance
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Avg. Response Time</p>
              <p className="text-2xl font-bold">4.2 hrs</p>
              <Badge variant="success">-18% from last month</Badge>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Patient Satisfaction</p>
              <p className="text-2xl font-bold">4.7/5.0</p>
              <Badge variant="success">+0.2 from last month</Badge>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Avg. Case Value</p>
              <p className="text-2xl font-bold">$8,450</p>
              <Badge variant="success">+5.3% from last month</Badge>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Commission Earned</p>
              <p className="text-2xl font-bold">$186,200</p>
              <Badge variant="success">+12.8% from last month</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
