import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  AlertTriangle,
  Clock,
  CheckCircle,
  Building2,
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
  LineChart,
  Line,
} from 'recharts'
import { formatCurrency } from '@/lib/utils'

// Mock data
const claimsData = [
  { month: 'Jan', claims: 245, approved: 198, rejected: 32, value: 2450000 },
  { month: 'Feb', claims: 262, approved: 215, rejected: 28, value: 2820000 },
  { month: 'Mar', claims: 278, approved: 235, rejected: 35, value: 3150000 },
  { month: 'Apr', claims: 256, approved: 198, rejected: 42, value: 2680000 },
  { month: 'May', claims: 289, approved: 238, rejected: 38, value: 3420000 },
  { month: 'Jun', claims: 295, approved: 264, rejected: 31, value: 3650000 },
]

const procedureData = [
  { name: 'Cardiac', value: 35, color: '#3b82f6' },
  { name: 'Orthopedic', value: 25, color: '#22c55e' },
  { name: 'Dental', value: 18, color: '#f59e0b' },
  { name: 'Oncology', value: 12, color: '#ef4444' },
  { name: 'Other', value: 10, color: '#8b5cf6' },
]

const countryData = [
  { country: 'India', claims: 450, value: 4500000 },
  { country: 'Thailand', claims: 320, value: 3800000 },
  { country: 'Singapore', claims: 280, value: 4200000 },
  { country: 'Malaysia', claims: 180, value: 1800000 },
  { country: 'Turkey', claims: 120, value: 1200000 },
]

const fraudTrends = [
  { month: 'Jan', flagged: 12, confirmed: 8 },
  { month: 'Feb', flagged: 15, confirmed: 10 },
  { month: 'Mar', flagged: 18, confirmed: 12 },
  { month: 'Apr', flagged: 14, confirmed: 9 },
  { month: 'May', flagged: 10, confirmed: 6 },
  { month: 'Jun', flagged: 8, confirmed: 5 },
]

const processingMetrics = [
  { month: 'Jan', avgTime: 52 },
  { month: 'Feb', avgTime: 48 },
  { month: 'Mar', avgTime: 45 },
  { month: 'Apr', avgTime: 42 },
  { month: 'May', avgTime: 38 },
  { month: 'Jun', avgTime: 35 },
]

export default function Analytics() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-primary" />
          Analytics Dashboard
        </h1>
        <p className="text-muted-foreground">
          Claims, fraud, and processing analytics
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Claims (MTD)</p>
                <p className="text-2xl font-bold">1,625</p>
                <div className="flex items-center gap-1 text-success text-sm">
                  <TrendingUp className="h-3 w-3" />
                  <span>+12% vs last month</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <FileText className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Claims Value (MTD)</p>
                <p className="text-2xl font-bold">{formatCurrency(18520000)}</p>
                <div className="flex items-center gap-1 text-success text-sm">
                  <TrendingUp className="h-3 w-3" />
                  <span>+8% vs last month</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <DollarSign className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Approval Rate</p>
                <p className="text-2xl font-bold">87.2%</p>
                <div className="flex items-center gap-1 text-success text-sm">
                  <TrendingUp className="h-3 w-3" />
                  <span>+2.1% vs last month</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Processing Time</p>
                <p className="text-2xl font-bold">35h</p>
                <div className="flex items-center gap-1 text-success text-sm">
                  <TrendingDown className="h-3 w-3" />
                  <span>-8% vs last month</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <Clock className="h-6 w-6 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="claims" className="space-y-6">
        <TabsList>
          <TabsTrigger value="claims">Claims Analytics</TabsTrigger>
          <TabsTrigger value="fraud">Fraud Analytics</TabsTrigger>
          <TabsTrigger value="processing">Processing Metrics</TabsTrigger>
          <TabsTrigger value="cost">Cost Analytics</TabsTrigger>
        </TabsList>

        {/* Claims Analytics */}
        <TabsContent value="claims" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Claims Trend</CardTitle>
                <CardDescription>Monthly claims volume and outcomes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={claimsData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                      <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                      <Area type="monotone" dataKey="claims" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.2)" name="Total Claims" />
                      <Area type="monotone" dataKey="approved" stroke="hsl(152, 55%, 38%)" fill="hsl(152, 55%, 38% / 0.2)" name="Approved" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Claims by Procedure</CardTitle>
                <CardDescription>Distribution of claims by procedure type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={procedureData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {procedureData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-4 mt-4">
                  {procedureData.map((item) => (
                    <div key={item.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm">{item.name} ({item.value}%)</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Globe className="h-5 w-5 text-primary" />
                  Claims by Country
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={countryData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                      <XAxis type="number" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                      <YAxis dataKey="country" type="category" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} width={80} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                      <Bar dataKey="claims" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Fraud Analytics */}
        <TabsContent value="fraud" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-destructive/50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-destructive/10">
                    <AlertTriangle className="h-6 w-6 text-destructive" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Fraud Rate (MTD)</p>
                    <p className="text-2xl font-bold text-destructive">2.4%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-warning/10">
                    <AlertTriangle className="h-6 w-6 text-warning" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Flagged Claims</p>
                    <p className="text-2xl font-bold">8</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <DollarSign className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Fraud Prevented</p>
                    <p className="text-2xl font-bold">{formatCurrency(450000)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Fraud Detection Trend</CardTitle>
              <CardDescription>Monthly flagged vs confirmed fraud cases</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={fraudTrends}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                    <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                    <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                    <Line type="monotone" dataKey="flagged" stroke="hsl(38, 92%, 50%)" strokeWidth={2} name="Flagged" />
                    <Line type="monotone" dataKey="confirmed" stroke="hsl(0, 84%, 60%)" strokeWidth={2} name="Confirmed Fraud" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Processing Metrics */}
        <TabsContent value="processing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Processing Time Trend</CardTitle>
              <CardDescription>Average claim processing time in hours</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={processingMetrics}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                    <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                    <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                    <Area type="monotone" dataKey="avgTime" stroke="hsl(var(--info))" fill="hsl(var(--info) / 0.2)" name="Avg Time (hours)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Cost Analytics */}
        <TabsContent value="cost" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Claims Value Trend</CardTitle>
              <CardDescription>Monthly claims value in USD</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={claimsData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
                    <XAxis dataKey="month" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} />
                    <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} tickFormatter={(v) => `$${v / 1000000}M`} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} formatter={(v: number) => formatCurrency(v)} />
                    <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Claim Value" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
