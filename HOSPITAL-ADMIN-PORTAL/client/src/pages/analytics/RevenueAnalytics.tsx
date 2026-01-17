import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  BarChart3,
  PieChart,
  ArrowUp,
  ArrowDown,
  Globe,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatCurrency } from '@/lib/utils'

// Mock revenue analytics data
const monthlyRevenue = [
  { month: 'Aug', revenue: 380000, target: 400000 },
  { month: 'Sep', revenue: 420000, target: 400000 },
  { month: 'Oct', revenue: 450000, target: 450000 },
  { month: 'Nov', revenue: 480000, target: 450000 },
  { month: 'Dec', revenue: 520000, target: 500000 },
  { month: 'Jan', revenue: 485000, target: 500000 },
]

const revenueByTreatment = [
  { treatment: 'Cardiac Surgery', revenue: 850000, procedures: 19, margin: 42 },
  { treatment: 'Orthopedics', revenue: 620000, procedures: 28, margin: 38 },
  { treatment: 'Neurology', revenue: 480000, procedures: 12, margin: 45 },
  { treatment: 'Oncology', revenue: 350000, procedures: 15, margin: 35 },
  { treatment: 'General Surgery', revenue: 280000, procedures: 22, margin: 32 },
]

const revenueByDoctor = [
  { doctor: 'Dr. Sarah Chen', specialty: 'Cardiology', revenue: 520000, patients: 24, avgRevenue: 21667 },
  { doctor: 'Dr. James Wilson', specialty: 'Neurology', revenue: 380000, patients: 12, avgRevenue: 31667 },
  { doctor: 'Dr. Michael Patel', specialty: 'Orthopedics', revenue: 340000, patients: 18, avgRevenue: 18889 },
  { doctor: 'Dr. Emily Watson', specialty: 'Orthopedics', revenue: 280000, patients: 15, avgRevenue: 18667 },
  { doctor: 'Dr. Amanda Foster', specialty: 'Oncology', revenue: 180000, patients: 9, avgRevenue: 20000 },
]

const revenueByCountry = [
  { country: 'United States', revenue: 680000, patients: 42, flag: '🇺🇸' },
  { country: 'United Arab Emirates', revenue: 480000, patients: 28, flag: '🇦🇪' },
  { country: 'United Kingdom', revenue: 320000, patients: 22, flag: '🇬🇧' },
  { country: 'Germany', revenue: 260000, patients: 18, flag: '🇩🇪' },
  { country: 'India', revenue: 180000, patients: 15, flag: '🇮🇳' },
  { country: 'Others', revenue: 360000, patients: 25, flag: '🌍' },
]

const paymentMethods = [
  { method: 'Wire Transfer', amount: 1200000, percentage: 52 },
  { method: 'Credit Card', amount: 600000, percentage: 26 },
  { method: 'Insurance', amount: 380000, percentage: 16 },
  { method: 'Cash', amount: 100000, percentage: 4 },
  { method: 'Other', amount: 50000, percentage: 2 },
]

export default function RevenueAnalytics() {
  const totalRevenue = monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0)
  const currentRevenue = monthlyRevenue[monthlyRevenue.length - 1].revenue
  const previousRevenue = monthlyRevenue[monthlyRevenue.length - 2].revenue
  const revenueChange = ((currentRevenue - previousRevenue) / previousRevenue) * 100
  const avgRevenue = Math.round(totalRevenue / monthlyRevenue.length)
  const totalPatients = revenueByDoctor.reduce((sum, d) => sum + d.patients, 0)
  const avgRevenuePerPatient = Math.round(totalRevenue / totalPatients)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Revenue Analytics</h1>
          <p className="text-muted-foreground">Financial performance and revenue insights</p>
        </div>
        <Select defaultValue="6months">
          <SelectTrigger className="w-[150px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="30days">Last 30 Days</SelectItem>
            <SelectItem value="3months">Last 3 Months</SelectItem>
            <SelectItem value="6months">Last 6 Months</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">{formatCurrency(totalRevenue)}</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">This Month</p>
                <p className="text-2xl font-bold">{formatCurrency(currentRevenue)}</p>
                <div className="flex items-center gap-1 mt-1">
                  {revenueChange > 0 ? (
                    <TrendingUp className="h-4 w-4 text-success" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-destructive" />
                  )}
                  <span className={revenueChange > 0 ? 'text-success text-sm' : 'text-destructive text-sm'}>
                    {revenueChange > 0 ? '+' : ''}{revenueChange.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <TrendingUp className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Monthly</p>
                <p className="text-2xl font-bold">{formatCurrency(avgRevenue)}</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <BarChart3 className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Per Patient</p>
                <p className="text-2xl font-bold">{formatCurrency(avgRevenuePerPatient)}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Users className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trend & By Treatment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue vs Target</CardTitle>
            <CardDescription>Performance against monthly targets</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {monthlyRevenue.map((data, index) => {
                const achievement = Math.round((data.revenue / data.target) * 100)
                return (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{data.month}</span>
                      <span>
                        {formatCurrency(data.revenue)} / {formatCurrency(data.target)}
                        <Badge
                          className={`ml-2 ${
                            achievement >= 100
                              ? 'bg-success/15 text-success'
                              : 'bg-warning/15 text-warning'
                          }`}
                        >
                          {achievement}%
                        </Badge>
                      </span>
                    </div>
                    <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className="absolute h-full bg-primary/30 rounded-full"
                        style={{ width: '100%' }}
                      />
                      <div
                        className="absolute h-full bg-primary rounded-full transition-all"
                        style={{ width: `${Math.min(achievement, 100)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue by Treatment</CardTitle>
            <CardDescription>Top performing treatment categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {revenueByTreatment.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{item.treatment}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.procedures} procedures • {item.margin}% margin
                    </p>
                  </div>
                  <p className="text-lg font-bold">{formatCurrency(item.revenue)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Tables */}
      <Tabs defaultValue="doctor" className="space-y-4">
        <TabsList>
          <TabsTrigger value="doctor">By Doctor</TabsTrigger>
          <TabsTrigger value="country">By Country</TabsTrigger>
          <TabsTrigger value="payment">By Payment Method</TabsTrigger>
        </TabsList>

        <TabsContent value="doctor">
          <Card>
            <CardHeader>
              <CardTitle>Revenue by Doctor</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Specialty</TableHead>
                    <TableHead className="text-right">Patients</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Avg/Patient</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {revenueByDoctor.map((item) => (
                    <TableRow key={item.doctor}>
                      <TableCell className="font-medium">{item.doctor}</TableCell>
                      <TableCell className="text-muted-foreground">{item.specialty}</TableCell>
                      <TableCell className="text-right">{item.patients}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(item.revenue)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.avgRevenue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="country">
          <Card>
            <CardHeader>
              <CardTitle>Revenue by Country</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Country</TableHead>
                    <TableHead className="text-right">Patients</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Avg/Patient</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {revenueByCountry.map((item) => (
                    <TableRow key={item.country}>
                      <TableCell className="font-medium">
                        <span className="mr-2">{item.flag}</span>
                        {item.country}
                      </TableCell>
                      <TableCell className="text-right">{item.patients}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(item.revenue)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(Math.round(item.revenue / item.patients))}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle>Revenue by Payment Method</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentMethods.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium">{item.method}</span>
                      <span>
                        {formatCurrency(item.amount)}
                        <Badge variant="outline" className="ml-2">{item.percentage}%</Badge>
                      </span>
                    </div>
                    <Progress value={item.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
