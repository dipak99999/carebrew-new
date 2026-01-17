import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Users,
  UserPlus,
  Activity,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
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
} from 'recharts'

const acquisitionData = [
  { month: 'Jan', newUsers: 8500, activeUsers: 65000 },
  { month: 'Feb', newUsers: 9200, activeUsers: 72000 },
  { month: 'Mar', newUsers: 11000, activeUsers: 78000 },
  { month: 'Apr', newUsers: 10500, activeUsers: 85000 },
  { month: 'May', newUsers: 12000, activeUsers: 92000 },
  { month: 'Jun', newUsers: 13500, activeUsers: 98000 },
]

const retentionData = [
  { cohort: 'Week 1', retention: 85 },
  { cohort: 'Week 2', retention: 72 },
  { cohort: 'Week 4', retention: 58 },
  { cohort: 'Month 2', retention: 45 },
  { cohort: 'Month 3', retention: 38 },
  { cohort: 'Month 6', retention: 32 },
]

const stats = {
  totalUsers: '124.5K',
  newUsersMonth: '13.5K',
  activeUsers: '98K',
  retentionRate: '78%',
}

export default function UserAnalytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">User Analytics</h1>
        <p className="text-muted-foreground">User acquisition, engagement, and retention metrics</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total Users', value: stats.totalUsers, change: '+12.5%', trend: 'up', icon: Users },
          { label: 'New This Month', value: stats.newUsersMonth, change: '+18.2%', trend: 'up', icon: UserPlus },
          { label: 'Active Users', value: stats.activeUsers, change: '+8.5%', trend: 'up', icon: Activity },
          { label: 'Retention Rate', value: stats.retentionRate, change: '-2.1%', trend: 'down', icon: TrendingUp },
        ].map((stat) => (
          <Card key={stat.label} className="card-stats">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
                <Badge variant={stat.trend === 'up' ? 'success' : 'destructive'} className="flex items-center gap-1">
                  {stat.trend === 'up' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {stat.change}
                </Badge>
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>User Acquisition</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={acquisitionData}>
                  <defs>
                    <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3d9970" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3d9970" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="newUsers" stroke="#3d9970" fillOpacity={1} fill="url(#colorNew)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>User Retention</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={retentionData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="cohort" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="retention" fill="#3d9970" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
