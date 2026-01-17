import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { DollarSign, TrendingUp, Building2, Users, CreditCard } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'

const revenueData = [
  { month: 'Jan', hospitals: 680000, agencies: 35000, transactions: 85000 },
  { month: 'Feb', hospitals: 720000, agencies: 38000, transactions: 92000 },
  { month: 'Mar', hospitals: 780000, agencies: 40000, transactions: 98000 },
  { month: 'Apr', hospitals: 820000, agencies: 42000, transactions: 105000 },
  { month: 'May', hospitals: 850000, agencies: 44000, transactions: 112000 },
  { month: 'Jun', hospitals: 800000, agencies: 45000, transactions: 120000 },
]

const customerRevenue = [
  { name: 'Apollo Hospital Group', revenue: '$125K', growth: '+15%' },
  { name: 'Bumrungrad International', revenue: '$98K', growth: '+12%' },
  { name: 'Fortis Healthcare', revenue: '$87K', growth: '+8%' },
  { name: 'Max Healthcare', revenue: '$76K', growth: '+22%' },
  { name: 'Gleneagles Hospital', revenue: '$65K', growth: '+18%' },
]

const stats = {
  totalRevenue: '$2.4M',
  hospitalRevenue: '$800K',
  agencyRevenue: '$45K',
  transactionRevenue: '$120K',
}

export default function RevenueAnalytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Revenue Analytics</h1>
        <p className="text-muted-foreground">Revenue breakdown by stream and customer</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <Badge variant="success">+15.3%</Badge>
            </div>
            <p className="text-2xl font-bold">{stats.totalRevenue}</p>
            <p className="text-sm text-muted-foreground">Total Revenue</p>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10 mb-4">
              <Building2 className="h-5 w-5 text-success" />
            </div>
            <p className="text-2xl font-bold">{stats.hospitalRevenue}</p>
            <p className="text-sm text-muted-foreground">Hospital SaaS</p>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10 mb-4">
              <Users className="h-5 w-5 text-info" />
            </div>
            <p className="text-2xl font-bold">{stats.agencyRevenue}</p>
            <p className="text-sm text-muted-foreground">Agency Subs</p>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10 mb-4">
              <CreditCard className="h-5 w-5 text-warning" />
            </div>
            <p className="text-2xl font-bold">{stats.transactionRevenue}</p>
            <p className="text-sm text-muted-foreground">Transaction Fees</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Revenue by Stream</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `$${value / 1000}K`} />
                  <Tooltip formatter={(value: number) => [`$${(value / 1000).toFixed(0)}K`]} />
                  <Area type="monotone" dataKey="hospitals" stackId="1" stroke="#3d9970" fill="#3d9970" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="agencies" stackId="1" stroke="#4ade80" fill="#4ade80" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="transactions" stackId="1" stroke="#86efac" fill="#86efac" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {customerRevenue.map((customer, index) => (
                <div key={customer.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded text-xs font-bold bg-primary/10 text-primary">
                      {index + 1}
                    </span>
                    <span className="text-sm font-medium">{customer.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{customer.revenue}</p>
                    <Badge variant="success" className="text-xs">{customer.growth}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
