import { useState } from 'react'
import { useRevenueAnalytics, useTreatmentAnalytics } from "@/hooks/useAnalytics";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
import { Progress } from '@/components/ui/progress'
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Building2,
  Activity,
  PiggyBank,
  Percent,
  ArrowUpRight,
  BarChart3,
  Wallet,
  Receipt,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

// Types
interface MonthlyRevenue {
  month: string
  revenue: number
  commission: number
  cases: number
}

interface HospitalRevenue {
  id: string
  name: string
  revenue: number
  cases: number
  avgCaseValue: number
  commission: number
  growth: number
  share: number
}

interface ProcedureRevenue {
  name: string
  revenue: number
  cases: number
  avgValue: number
  share: number
  color: string
  growth: number
}

// Mock data
const monthlyRevenueData: MonthlyRevenue[] = [
  { month: 'Jan', revenue: 856000, commission: 128400, cases: 87 },
  { month: 'Feb', revenue: 782000, commission: 117300, cases: 82 },
  { month: 'Mar', revenue: 934000, commission: 140100, cases: 102 },
  { month: 'Apr', revenue: 1045000, commission: 156750, cases: 118 },
  { month: 'May', revenue: 1123000, commission: 168450, cases: 134 },
  { month: 'Jun', revenue: 1198000, commission: 179700, cases: 147 },
  { month: 'Jul', revenue: 1267000, commission: 190050, cases: 156 },
  { month: 'Aug', revenue: 1345000, commission: 201750, cases: 168 },
  { month: 'Sep', revenue: 1289000, commission: 193350, cases: 162 },
  { month: 'Oct', revenue: 1423000, commission: 213450, cases: 182 },
  { month: 'Nov', revenue: 1512000, commission: 226800, cases: 194 },
  { month: 'Dec', revenue: 1634000, commission: 245100, cases: 212 },
]

const hospitalRevenueData: HospitalRevenue[] = [
  { id: '1', name: 'Apollo Hospitals', revenue: 2340000, cases: 187, avgCaseValue: 12513, commission: 351000, growth: 18.5, share: 18.8 },
  { id: '2', name: 'Fortis Healthcare', revenue: 1890000, cases: 156, avgCaseValue: 12115, commission: 283500, growth: 14.2, share: 15.2 },
  { id: '3', name: 'Max Super Specialty', revenue: 1560000, cases: 134, avgCaseValue: 11642, commission: 234000, growth: 11.8, share: 12.5 },
  { id: '4', name: 'Medanta Hospital', revenue: 1340000, cases: 112, avgCaseValue: 11964, commission: 201000, growth: 9.3, share: 10.8 },
  { id: '5', name: 'Kokilaben Hospital', revenue: 1180000, cases: 98, avgCaseValue: 12041, commission: 177000, growth: 7.6, share: 9.5 },
  { id: '6', name: 'Manipal Hospitals', revenue: 980000, cases: 87, avgCaseValue: 11264, commission: 147000, growth: 5.4, share: 7.9 },
  { id: '7', name: 'Narayana Health', revenue: 890000, cases: 76, avgCaseValue: 11711, commission: 133500, growth: 4.2, share: 7.2 },
  { id: '8', name: 'Other Hospitals', revenue: 2228000, cases: 194, avgCaseValue: 11485, commission: 334200, growth: 8.1, share: 17.9 },
]

const procedureRevenueData: ProcedureRevenue[] = [
  { name: 'Oncology Treatment', revenue: 2860000, cases: 298, avgValue: 9597, share: 23.0, color: 'bg-purple-500', growth: 22.4 },
  { name: 'Cardiac Surgery', revenue: 2450000, cases: 342, avgValue: 7164, share: 19.7, color: 'bg-red-500', growth: 18.6 },
  { name: 'Orthopedic Surgery', revenue: 1780000, cases: 487, avgValue: 3655, share: 14.3, color: 'bg-blue-500', growth: 12.3 },
  { name: 'Fertility Treatment', revenue: 1540000, cases: 423, avgValue: 3641, share: 12.4, color: 'bg-amber-500', growth: 15.8 },
  { name: 'Cosmetic Surgery', revenue: 1320000, cases: 534, avgValue: 2472, share: 10.6, color: 'bg-pink-500', growth: 8.9 },
  { name: 'Dental Procedures', revenue: 890000, cases: 312, avgValue: 2853, share: 7.2, color: 'bg-cyan-500', growth: 6.4 },
  { name: 'Eye Surgery', revenue: 720000, cases: 245, avgValue: 2939, share: 5.8, color: 'bg-emerald-500', growth: 4.2 },
  { name: 'Other Procedures', revenue: 848000, cases: 206, avgValue: 4117, share: 6.8, color: 'bg-gray-500', growth: 3.8 },
]

const summaryMetrics = [
  { label: 'Total Revenue', value: '$12.4M', change: 24.5, trend: 'up' as const, icon: DollarSign },
  { label: 'Commission Earned', value: '$1.86M', change: 24.5, trend: 'up' as const, icon: PiggyBank },
  { label: 'Avg. Case Value', value: '$8,450', change: 5.3, trend: 'up' as const, icon: Receipt },
  { label: 'Commission Rate', value: '15%', change: 0, trend: 'up' as const, icon: Percent },
]

const growthMetrics = [
  { period: 'This Month', revenue: 1634000, growth: 8.1 },
  { period: 'This Quarter', revenue: 4669000, growth: 15.4 },
  { period: 'This Year', revenue: 14408000, growth: 24.5 },
]

export default function RevenueAnalytics() {
  const [dateRange, setDateRange] = useState('12months')

  const maxRevenue = Math.max(...monthlyRevenueData.map((m) => m.revenue))
  const totalRevenue = monthlyRevenueData.reduce((sum, m) => sum + m.revenue, 0)
  const totalCommission = monthlyRevenueData.reduce((sum, m) => sum + m.commission, 0)

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Revenue Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Monitor revenue trends, hospital contributions, and commission earnings
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select date range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="3months">Last 3 months</SelectItem>
              <SelectItem value="6months">Last 6 months</SelectItem>
              <SelectItem value="12months">Last 12 months</SelectItem>
              <SelectItem value="ytd">Year to Date</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {summaryMetrics.map((metric) => (
          <Card key={metric.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {metric.label}
              </CardTitle>
              <metric.icon className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              {metric.change !== 0 && (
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
                    +{metric.change}%
                  </span>
                  <span className="text-sm text-muted-foreground">vs last year</span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Monthly Revenue Chart */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-muted-foreground" />
                Monthly Revenue
              </CardTitle>
              <CardDescription>
                Revenue and commission earned per month
              </CardDescription>
            </div>
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-primary" />
                <span className="text-muted-foreground">Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-emerald-500" />
                <span className="text-muted-foreground">Commission</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Chart */}
            <div className="flex items-end justify-between gap-2 h-64">
              {monthlyRevenueData.map((item) => (
                <div
                  key={item.month}
                  className="flex-1 flex flex-col items-center gap-2"
                >
                  <div className="w-full flex gap-1 items-end h-52">
                    {/* Revenue bar */}
                    <div
                      className="flex-1 bg-primary/80 rounded-t-sm transition-all hover:bg-primary relative group"
                      style={{ height: `${(item.revenue / maxRevenue) * 100}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-popover border rounded px-2 py-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {formatCurrency(item.revenue)}
                      </div>
                    </div>
                    {/* Commission bar */}
                    <div
                      className="flex-1 bg-emerald-500/80 rounded-t-sm transition-all hover:bg-emerald-500 relative group"
                      style={{
                        height: `${(item.commission / maxRevenue) * 100}%`,
                      }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-popover border rounded px-2 py-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {formatCurrency(item.commission)}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">{item.month}</span>
                </div>
              ))}
            </div>

            {/* Summary Row */}
            <div className="flex items-center justify-between pt-4 border-t">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue (12 months)</p>
                <p className="text-2xl font-bold">{formatCurrency(totalRevenue)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Total Commission Earned</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {formatCurrency(totalCommission)}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue by Hospital */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                Revenue by Hospital
              </CardTitle>
              <CardDescription>
                Hospital contribution to total revenue
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hospital</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Share</TableHead>
                  <TableHead className="text-right">Growth</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {hospitalRevenueData.map((hospital) => (
                  <TableRow key={hospital.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{hospital.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {hospital.cases} cases
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(hospital.revenue)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-12 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{ width: `${hospital.share}%` }}
                          />
                        </div>
                        <span className="text-sm w-12">{hospital.share}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                        <span className="text-sm text-emerald-500">
                          +{hospital.growth}%
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Revenue by Procedure */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-muted-foreground" />
                Revenue by Procedure Type
              </CardTitle>
              <CardDescription>
                Procedure contribution to total revenue
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {procedureRevenueData.map((procedure) => (
                <div key={procedure.name} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className={`h-3 w-3 rounded-full ${procedure.color}`} />
                      <span className="font-medium">{procedure.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-medium">
                        {formatCurrency(procedure.revenue)}
                      </span>
                      <Badge variant="secondary" className="font-mono">
                        {procedure.share}%
                      </Badge>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full ${procedure.color} rounded-full transition-all`}
                      style={{ width: `${procedure.share}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {procedure.cases} cases | Avg. {formatCurrency(procedure.avgValue)}
                    </span>
                    <div className="flex items-center gap-1 text-emerald-500">
                      <TrendingUp className="h-3 w-3" />
                      <span>+{procedure.growth}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Average Case Value & Growth Trends */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Average Case Value by Hospital */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-muted-foreground" />
                Average Case Value
              </CardTitle>
              <CardDescription>
                Average revenue per case by hospital
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {hospitalRevenueData
                .filter((h) => h.id !== '8')
                .sort((a, b) => b.avgCaseValue - a.avgCaseValue)
                .map((hospital, index) => (
                  <div key={hospital.id} className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-muted text-sm font-medium">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium">{hospital.name}</span>
                        <span className="font-bold">
                          {formatCurrency(hospital.avgCaseValue)}
                        </span>
                      </div>
                      <Progress
                        value={(hospital.avgCaseValue / 15000) * 100}
                        className="h-2"
                      />
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        {/* Growth Trends */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-muted-foreground" />
                Growth Trends
              </CardTitle>
              <CardDescription>
                Revenue growth across different periods
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {growthMetrics.map((metric) => (
                <div
                  key={metric.period}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/50"
                >
                  <div>
                    <p className="text-sm text-muted-foreground">{metric.period}</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(metric.revenue)}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant="success"
                      className="text-lg px-3 py-1"
                    >
                      <TrendingUp className="h-4 w-4 mr-1" />
                      +{metric.growth}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            {/* Commission Summary */}
            <div className="mt-6 pt-6 border-t">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-full bg-emerald-500/10">
                    <Wallet className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Total Commission Earned (YTD)
                    </p>
                    <p className="text-2xl font-bold text-emerald-600">
                      {formatCurrency(totalCommission)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Commission Rate</p>
                  <p className="text-2xl font-bold">15%</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Commission Breakdown */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <PiggyBank className="h-5 w-5 text-muted-foreground" />
              Commission Breakdown by Hospital
            </CardTitle>
            <CardDescription>
              Detailed commission earnings from each partner hospital
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Hospital</TableHead>
                <TableHead className="text-right">Total Revenue</TableHead>
                <TableHead className="text-right">Cases</TableHead>
                <TableHead className="text-right">Avg. Case Value</TableHead>
                <TableHead className="text-right">Commission (15%)</TableHead>
                <TableHead className="text-right">Growth</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {hospitalRevenueData.map((hospital) => (
                <TableRow key={hospital.id}>
                  <TableCell className="font-medium">{hospital.name}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(hospital.revenue)}
                  </TableCell>
                  <TableCell className="text-right">{hospital.cases}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(hospital.avgCaseValue)}
                  </TableCell>
                  <TableCell className="text-right font-medium text-emerald-600">
                    {formatCurrency(hospital.commission)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <TrendingUp className="h-4 w-4 text-emerald-500" />
                      <span className="text-emerald-500">+{hospital.growth}%</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              <TableRow className="bg-muted/50 font-bold">
                <TableCell>Total</TableCell>
                <TableCell className="text-right">
                  {formatCurrency(
                    hospitalRevenueData.reduce((sum, h) => sum + h.revenue, 0)
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {hospitalRevenueData.reduce((sum, h) => sum + h.cases, 0)}
                </TableCell>
                <TableCell className="text-right">
                  {formatCurrency(
                    Math.round(
                      hospitalRevenueData.reduce((sum, h) => sum + h.revenue, 0) /
                        hospitalRevenueData.reduce((sum, h) => sum + h.cases, 0)
                    )
                  )}
                </TableCell>
                <TableCell className="text-right text-emerald-600">
                  {formatCurrency(
                    hospitalRevenueData.reduce((sum, h) => sum + h.commission, 0)
                  )}
                </TableCell>
                <TableCell className="text-right text-emerald-500">
                  +24.5%
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
