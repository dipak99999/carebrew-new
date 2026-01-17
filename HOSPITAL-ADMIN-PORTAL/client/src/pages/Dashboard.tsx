import {
  Users,
  UserCheck,
  DollarSign,
  ClipboardCheck,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  CheckCircle,
  ArrowRight,
  Activity,
  Calendar,
  FileText,
  UserPlus,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn, formatCurrency, formatDate, getRelativeTime } from '@/lib/utils'

// Mock data for KPIs
const kpiData = [
  {
    title: 'Total Patients',
    value: '1,234',
    change: '+12.5%',
    trend: 'up',
    icon: Users,
    description: 'vs last month',
  },
  {
    title: 'Active Cases',
    value: '89',
    change: '+5.2%',
    trend: 'up',
    icon: UserCheck,
    description: 'currently admitted',
  },
  {
    title: 'Monthly Revenue',
    value: '$485,200',
    change: '+18.3%',
    trend: 'up',
    icon: DollarSign,
    description: 'vs last month',
  },
  {
    title: 'Pending Tasks',
    value: '24',
    change: '-8.1%',
    trend: 'down',
    icon: ClipboardCheck,
    description: 'to be completed',
  },
]

// Mock data for performance metrics
const performanceMetrics = [
  { label: 'Conversion Rate', value: 68, target: 75 },
  { label: 'Avg Treatment Value', value: 82, target: 85 },
  { label: 'Patient Satisfaction', value: 94, target: 90 },
  { label: 'On-time Discharges', value: 78, target: 85 },
]

// Mock alerts
const alerts = [
  {
    id: 1,
    type: 'warning',
    title: 'Credential Expiry',
    message: "Dr. Patel's medical license expires in 30 days",
    time: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: 2,
    type: 'error',
    title: 'Compliance Issue',
    message: 'HIPAA training overdue for 3 staff members',
    time: new Date(Date.now() - 4 * 60 * 60 * 1000),
  },
  {
    id: 3,
    type: 'info',
    title: 'Pending Approval',
    message: '5 treatment proposals awaiting approval',
    time: new Date(Date.now() - 6 * 60 * 60 * 1000),
  },
  {
    id: 4,
    type: 'warning',
    title: 'Insurance Claim',
    message: 'Claim #CLM-2024-0892 requires additional documents',
    time: new Date(Date.now() - 24 * 60 * 60 * 1000),
  },
]

// Mock recent activities
const recentActivities = [
  {
    id: 1,
    type: 'patient',
    title: 'New patient inquiry',
    description: 'John Smith requested cardiac consultation',
    time: new Date(Date.now() - 15 * 60 * 1000),
  },
  {
    id: 2,
    type: 'treatment',
    title: 'Treatment proposal sent',
    description: 'Proposal #TRT-2024-0156 sent to Maria Garcia',
    time: new Date(Date.now() - 45 * 60 * 1000),
  },
  {
    id: 3,
    type: 'payment',
    title: 'Payment received',
    description: '$12,500 received for Invoice #INV-2024-0542',
    time: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: 4,
    type: 'doctor',
    title: 'Doctor onboarded',
    description: 'Dr. Emily Watson joined Cardiology department',
    time: new Date(Date.now() - 5 * 60 * 60 * 1000),
  },
  {
    id: 5,
    type: 'admission',
    title: 'Patient admitted',
    description: 'Robert Chen admitted for knee replacement',
    time: new Date(Date.now() - 8 * 60 * 60 * 1000),
  },
]

// Mock upcoming tasks
const upcomingTasks = [
  { id: 1, title: 'Review treatment proposals', count: 5, priority: 'high' },
  { id: 2, title: 'Approve doctor credentials', count: 2, priority: 'high' },
  { id: 3, title: 'Process insurance claims', count: 8, priority: 'medium' },
  { id: 4, title: 'Update hospital profile', count: 1, priority: 'low' },
]

// Quick actions
const quickActions = [
  { icon: UserPlus, label: 'Add Patient', path: '/patients/inquiries' },
  { icon: FileText, label: 'New Proposal', path: '/treatments/create' },
  { icon: Calendar, label: 'Schedule', path: '/treatments/pipeline' },
  { icon: Activity, label: 'Analytics', path: '/analytics' },
]

export default function Dashboard() {
  const getAlertStyles = (type: string) => {
    switch (type) {
      case 'error':
        return 'alert-card alert-card-error'
      case 'warning':
        return 'alert-card alert-card-warning'
      case 'success':
        return 'alert-card alert-card-success'
      default:
        return 'alert-card alert-card-info'
    }
  }

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <AlertTriangle className="h-5 w-5 text-destructive" />
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-warning" />
      case 'success':
        return <CheckCircle className="h-5 w-5 text-success" />
      default:
        return <Clock className="h-5 w-5 text-info" />
    }
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'patient':
        return <Users className="h-4 w-4" />
      case 'treatment':
        return <FileText className="h-4 w-4" />
      case 'payment':
        return <DollarSign className="h-4 w-4" />
      case 'doctor':
        return <UserPlus className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's what's happening at your hospital.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Download Report</Button>
          <Button>View All Analytics</Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi, index) => (
          <Card key={index} className="kpi-card">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                  <p className="text-3xl font-bold mt-2">{kpi.value}</p>
                  <div className="flex items-center gap-1 mt-2">
                    {kpi.trend === 'up' ? (
                      <TrendingUp className="h-4 w-4 text-success" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-destructive" />
                    )}
                    <span
                      className={cn(
                        'text-sm font-medium',
                        kpi.trend === 'up' ? 'text-success' : 'text-destructive'
                      )}
                    >
                      {kpi.change}
                    </span>
                    <span className="text-xs text-muted-foreground">{kpi.description}</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-primary/10">
                  <kpi.icon className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Alerts & Performance */}
        <div className="lg:col-span-2 space-y-6">
          {/* Alerts */}
          <Card className="card-dashboard">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Active Alerts</CardTitle>
              <Button variant="ghost" size="sm" className="text-primary">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {alerts.map((alert) => (
                <div key={alert.id} className={getAlertStyles(alert.type)}>
                  <div className="flex items-start gap-3">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1">
                      <p className="font-medium text-sm">{alert.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{alert.message}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {getRelativeTime(alert.time)}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Performance Metrics */}
          <Card className="card-dashboard">
            <CardHeader>
              <CardTitle className="text-lg">Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {performanceMetrics.map((metric, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{metric.label}</span>
                    <span className="text-sm text-muted-foreground">
                      {metric.value}% / {metric.target}%
                    </span>
                  </div>
                  <Progress value={metric.value} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="card-dashboard">
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {quickActions.map((action, index) => (
                  <button key={index} className="quick-action-btn">
                    <action.icon className="h-6 w-6 text-primary mb-2" />
                    <span className="text-sm font-medium">{action.label}</span>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Activity & Tasks */}
        <div className="space-y-6">
          {/* Recent Activity */}
          <Card className="card-dashboard">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Recent Activity</CardTitle>
              <Button variant="ghost" size="sm" className="text-primary">
                View All
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-muted">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{activity.title}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {activity.description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {getRelativeTime(activity.time)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Tasks */}
          <Card className="card-dashboard">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Pending Tasks</CardTitle>
              <Badge variant="secondary">{upcomingTasks.reduce((a, b) => a + b.count, 0)}</Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:border-primary/30 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'w-2 h-2 rounded-full',
                          task.priority === 'high' && 'bg-destructive',
                          task.priority === 'medium' && 'bg-warning',
                          task.priority === 'low' && 'bg-success'
                        )}
                      />
                      <span className="text-sm font-medium">{task.title}</span>
                    </div>
                    <Badge variant="outline">{task.count}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
