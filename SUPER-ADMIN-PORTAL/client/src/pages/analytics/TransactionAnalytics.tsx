import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Activity, FileText, Stethoscope, CreditCard, TrendingUp } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const transactionData = [
  { month: 'Jan', treatments: 2800, claims: 1200, records: 5500 },
  { month: 'Feb', treatments: 3200, claims: 1400, records: 6200 },
  { month: 'Mar', treatments: 3800, claims: 1600, records: 7100 },
  { month: 'Apr', treatments: 4200, claims: 1800, records: 7800 },
  { month: 'May', treatments: 4800, claims: 2100, records: 8500 },
  { month: 'Jun', treatments: 5200, claims: 2400, records: 9200 },
]

const typeDistribution = [
  { name: 'Medical Records', value: 45, color: '#3d9970' },
  { name: 'Treatments', value: 30, color: '#4ade80' },
  { name: 'Insurance Claims', value: 15, color: '#86efac' },
  { name: 'Consents', value: 10, color: '#bbf7d0' },
]

const stats = {
  totalTransactions: '45.8K',
  treatments: '5.2K',
  claims: '2.4K',
  avgValue: '$52.30',
}

export default function TransactionAnalytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Transaction Analytics</h1>
        <p className="text-muted-foreground">Treatment volume, claim volume, and transaction metrics</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 mb-4">
              <Activity className="h-5 w-5 text-primary" />
            </div>
            <p className="text-2xl font-bold">{stats.totalTransactions}</p>
            <p className="text-sm text-muted-foreground">Total Transactions</p>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10 mb-4">
              <Stethoscope className="h-5 w-5 text-success" />
            </div>
            <p className="text-2xl font-bold">{stats.treatments}</p>
            <p className="text-sm text-muted-foreground">Treatments</p>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10 mb-4">
              <FileText className="h-5 w-5 text-info" />
            </div>
            <p className="text-2xl font-bold">{stats.claims}</p>
            <p className="text-sm text-muted-foreground">Insurance Claims</p>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10 mb-4">
              <CreditCard className="h-5 w-5 text-warning" />
            </div>
            <p className="text-2xl font-bold">{stats.avgValue}</p>
            <p className="text-sm text-muted-foreground">Avg Transaction</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Transaction Volume Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={transactionData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="treatments" stackId="1" stroke="#3d9970" fill="#3d9970" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="claims" stackId="1" stroke="#4ade80" fill="#4ade80" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="records" stackId="1" stroke="#86efac" fill="#86efac" fillOpacity={0.6} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Transaction Types</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={typeDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                    {typeDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {typeDistribution.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm">{item.name}</span>
                  </div>
                  <span className="text-sm font-medium">{item.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
