import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Users,
  Building2,
  CreditCard,
  TrendingUp,
  TrendingDown,
  Activity,
  Server,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Link2,
  Globe,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

// Mock data for platform overview
const platformStats = [
  {
    title: 'Total Users',
    value: '124,582',
    change: '+12.5%',
    trend: 'up',
    icon: Users,
    description: 'Active platform users',
  },
  {
    title: 'Total Hospitals',
    value: '2,847',
    change: '+8.2%',
    trend: 'up',
    icon: Building2,
    description: 'Onboarded hospitals',
  },
  {
    title: 'Monthly Revenue',
    value: '$2.4M',
    change: '+15.3%',
    trend: 'up',
    icon: CreditCard,
    description: 'Platform revenue',
  },
  {
    title: 'Transactions',
    value: '45,892',
    change: '+22.1%',
    trend: 'up',
    icon: Link2,
    description: 'This month',
  },
]

// Health metrics
const healthMetrics = {
  uptime: 99.98,
  apiLatency: 45,
  errorRate: 0.02,
  activeNodes: 12,
}

// Growth data for chart
const growthData = [
  { month: 'Jan', users: 85000, revenue: 1800000, transactions: 32000 },
  { month: 'Feb', users: 92000, revenue: 1950000, transactions: 35000 },
  { month: 'Mar', users: 98000, revenue: 2100000, transactions: 38000 },
  { month: 'Apr', users: 105000, revenue: 2200000, transactions: 40000 },
  { month: 'May', users: 115000, revenue: 2350000, transactions: 42000 },
  { month: 'Jun', users: 124582, revenue: 2400000, transactions: 45892 },
]

// User distribution data
const userDistribution = [
  { name: 'Patients', value: 95000, color: '#3d9970' },
  { name: 'Doctors', value: 15000, color: '#4ade80' },
  { name: 'Hospitals', value: 2847, color: '#86efac' },
  { name: 'Agencies', value: 8500, color: '#bbf7d0' },
  { name: 'Insurers', value: 3235, color: '#dcfce7' },
]

// Recent activities
const recentActivities = [
  {
    id: 1,
    action: 'Hospital Approved',
    description: 'Apollo Hospital Chennai verified and approved',
    time: '5 mins ago',
    status: 'success',
  },
  {
    id: 2,
    action: 'Security Alert',
    description: 'Multiple failed login attempts detected',
    time: '15 mins ago',
    status: 'warning',
  },
  {
    id: 3,
    action: 'Blockchain Sync',
    description: 'Record anchoring completed successfully',
    time: '30 mins ago',
    status: 'success',
  },
  {
    id: 4,
    action: 'New Registration',
    description: '150 new patient registrations today',
    time: '1 hour ago',
    status: 'info',
  },
  {
    id: 5,
    action: 'Payment Processed',
    description: 'Hospital subscription payment received',
    time: '2 hours ago',
    status: 'success',
  },
]

// Pending items
const pendingItems = {
  verifications: 23,
  hospitalOnboarding: 8,
  securityAlerts: 3,
  dataExports: 5,
}

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Platform Overview</h1>
        <p className="text-muted-foreground">
          MediBridge Operations Dashboard - Real-time platform metrics
        </p>
      </div>

      {/* Platform Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {platformStats.map((stat) => (
          <Card key={stat.title} className="card-stats">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <stat.icon className="h-6 w-6 text-primary" />
                </div>
                <Badge
                  variant={stat.trend === 'up' ? 'success' : 'destructive'}
                  className="flex items-center gap-1"
                >
                  {stat.trend === 'up' ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (
                    <TrendingDown className="h-3 w-3" />
                  )}
                  {stat.change}
                </Badge>
              </div>
              <div className="mt-4">
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Health Metrics & Pending Actions */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* System Health */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">System Uptime</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{healthMetrics.uptime}%</span>
                <Badge variant="success">Healthy</Badge>
              </div>
            </div>
            <Progress value={healthMetrics.uptime} className="h-2" />

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">API Latency</span>
              </div>
              <span className="text-sm font-medium">{healthMetrics.apiLatency}ms</span>
            </div>
            <Progress value={(100 - healthMetrics.apiLatency / 2)} className="h-2" />

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Error Rate</span>
              </div>
              <span className="text-sm font-medium">{healthMetrics.errorRate}%</span>
            </div>
            <Progress value={100 - healthMetrics.errorRate * 10} className="h-2" />

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                <Link2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Blockchain Nodes</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{healthMetrics.activeNodes}/12</span>
                <Badge variant="success">Online</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pending Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Pending Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                  <Users className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <p className="font-medium text-sm">Verification Queue</p>
                  <p className="text-xs text-muted-foreground">User credentials pending</p>
                </div>
              </div>
              <Badge variant="warning">{pendingItems.verifications}</Badge>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10">
                  <Building2 className="h-5 w-5 text-info" />
                </div>
                <div>
                  <p className="font-medium text-sm">Hospital Onboarding</p>
                  <p className="text-xs text-muted-foreground">Applications in progress</p>
                </div>
              </div>
              <Badge variant="info">{pendingItems.hospitalOnboarding}</Badge>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-destructive/10">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <p className="font-medium text-sm">Security Alerts</p>
                  <p className="text-xs text-muted-foreground">Require attention</p>
                </div>
              </div>
              <Badge variant="destructive">{pendingItems.securityAlerts}</Badge>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Globe className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">Data Export Requests</p>
                  <p className="text-xs text-muted-foreground">GDPR compliance</p>
                </div>
              </div>
              <Badge>{pendingItems.dataExports}</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Growth Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* User Growth Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Platform Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthData}>
                  <defs>
                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3d9970" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3d9970" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--popover))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="users"
                    stroke="#3d9970"
                    fillOpacity={1}
                    fill="url(#colorUsers)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* User Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>User Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={userDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {userDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--popover))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {userDistribution.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs text-muted-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      activity.status === 'success'
                        ? 'bg-success/10'
                        : activity.status === 'warning'
                        ? 'bg-warning/10'
                        : 'bg-info/10'
                    }`}
                  >
                    {activity.status === 'success' ? (
                      <CheckCircle2 className="h-5 w-5 text-success" />
                    ) : activity.status === 'warning' ? (
                      <AlertTriangle className="h-5 w-5 text-warning" />
                    ) : (
                      <Activity className="h-5 w-5 text-info" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.description}</p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
