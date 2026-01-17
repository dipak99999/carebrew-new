import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BarChart3 } from 'lucide-react'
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

const monthlyData = [
  { month: 'Jan', approved: 145, rejected: 32, pending: 28 },
  { month: 'Feb', approved: 162, rejected: 28, pending: 35 },
  { month: 'Mar', approved: 178, rejected: 35, pending: 22 },
  { month: 'Apr', approved: 156, rejected: 42, pending: 31 },
  { month: 'May', approved: 189, rejected: 38, pending: 27 },
  { month: 'Jun', approved: 195, rejected: 31, pending: 24 },
  { month: 'Jul', approved: 210, rejected: 29, pending: 33 },
]

const weeklyData = [
  { day: 'Mon', claims: 42 },
  { day: 'Tue', claims: 38 },
  { day: 'Wed', claims: 55 },
  { day: 'Thu', claims: 48 },
  { day: 'Fri', claims: 62 },
  { day: 'Sat', claims: 25 },
  { day: 'Sun', claims: 18 },
]

export function ClaimsChart() {
  return (
    <Card className="card-dashboard">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          Claims Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="monthly" className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
          </TabsList>
          <TabsContent value="monthly" className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorApproved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(152, 55%, 38%)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(152, 55%, 38%)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRejected" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <YAxis
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="approved"
                  stroke="hsl(152, 55%, 38%)"
                  fillOpacity={1}
                  fill="url(#colorApproved)"
                  strokeWidth={2}
                  name="Approved"
                />
                <Area
                  type="monotone"
                  dataKey="rejected"
                  stroke="hsl(0, 84%, 60%)"
                  fillOpacity={1}
                  fill="url(#colorRejected)"
                  strokeWidth={2}
                  name="Rejected"
                />
              </AreaChart>
            </ResponsiveContainer>
          </TabsContent>
          <TabsContent value="weekly" className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <YAxis
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="claims"
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                  name="Claims"
                />
              </BarChart>
            </ResponsiveContainer>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
