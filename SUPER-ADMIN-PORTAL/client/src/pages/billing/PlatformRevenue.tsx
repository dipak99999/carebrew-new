import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  ArrowUpRight,
  Building2,
  Users,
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

const revenueData = [
  { month: 'Jan', revenue: 1800000, transactions: 32000 },
  { month: 'Feb', revenue: 1950000, transactions: 35000 },
  { month: 'Mar', revenue: 2100000, transactions: 38000 },
  { month: 'Apr', revenue: 2200000, transactions: 40000 },
  { month: 'May', revenue: 2350000, transactions: 42000 },
  { month: 'Jun', revenue: 2400000, transactions: 45892 },
]

const revenueByStream = [
  { name: 'Transaction Fees', value: 1200000, color: '#3d9970' },
  { name: 'Hospital SaaS', value: 800000, color: '#4ade80' },
  { name: 'Agency Subscriptions', value: 300000, color: '#86efac' },
  { name: 'API Access', value: 100000, color: '#bbf7d0' },
]

const stats = {
  totalRevenue: '$2.4M',
  monthlyGrowth: '+15.3%',
  avgTransactionValue: '$52.30',
  activeSubscriptions: 2847,
}

export default function PlatformRevenue() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Platform Revenue</h1>
        <p className="text-muted-foreground">Overview of platform revenue streams</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <Badge variant="success" className="flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {stats.monthlyGrowth}
              </Badge>
            </div>
            <div className="mt-4">
              <p className="text-2xl font-bold">{stats.totalRevenue}</p>
              <p className="text-sm text-muted-foreground">Monthly Revenue</p>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success/10 mb-4">
              <CreditCard className="h-6 w-6 text-success" />
            </div>
            <p className="text-2xl font-bold">{stats.avgTransactionValue}</p>
            <p className="text-sm text-muted-foreground">Avg Transaction</p>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-info/10 mb-4">
              <Building2 className="h-6 w-6 text-info" />
            </div>
            <p className="text-2xl font-bold">{stats.activeSubscriptions}</p>
            <p className="text-sm text-muted-foreground">Active Subscriptions</p>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-warning/10 mb-4">
              <Users className="h-6 w-6 text-warning" />
            </div>
            <p className="text-2xl font-bold">45,892</p>
            <p className="text-sm text-muted-foreground">Monthly Transactions</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3d9970" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3d9970" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `$${(value / 1000000).toFixed(1)}M`} />
                  <Tooltip formatter={(value: number) => [`$${(value / 1000000).toFixed(2)}M`, 'Revenue']} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3d9970"
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue by Stream</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={revenueByStream}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {revenueByStream.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`$${(value / 1000).toFixed(0)}K`]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {revenueByStream.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm">{item.name}</span>
                  </div>
                  <span className="text-sm font-medium">${(item.value / 1000).toFixed(0)}K</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
