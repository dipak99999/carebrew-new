import { useState } from 'react'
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
  Loader2,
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
import { useRevenueAnalytics } from '@/hooks/useAnalytics'

// Helper function to get date range based on selection
const getDateRange = (period: string) => {
  const now = new Date()
  const ranges: Record<string, { startDate: string; endDate: string }> = {
    '30days': {
      startDate: new Date(now.setDate(now.getDate() - 30)).toISOString(),
      endDate: new Date().toISOString(),
    },
    '3months': {
      startDate: new Date(now.setMonth(now.getMonth() - 3)).toISOString(),
      endDate: new Date().toISOString(),
    },
    '6months': {
      startDate: new Date(now.setMonth(now.getMonth() - 6)).toISOString(),
      endDate: new Date().toISOString(),
    },
    'year': {
      startDate: new Date(now.setFullYear(now.getFullYear() - 1)).toISOString(),
      endDate: new Date().toISOString(),
    },
  }
  return ranges[period]
}

export default function RevenueAnalytics() {
  const [dateRange, setDateRange] = useState('6months')
  const filters = getDateRange(dateRange)

  const { data: revenueData, isLoading, error } = useRevenueAnalytics(filters)

  // Calculate metrics from API data
  const totalRevenue = revenueData?.totalRevenue || 0
  const paidRevenue = revenueData?.paidRevenue || 0
  const pendingRevenue = revenueData?.pendingRevenue || 0
  const overdueRevenue = revenueData?.overdueRevenue || 0
  const revenueByMonth = revenueData?.revenueByMonth || []
  const revenueByTreatment = revenueData?.revenueByTreatment || []
  const paymentMethods = revenueData?.paymentMethodBreakdown || []

  const currentRevenue = revenueByMonth.length > 0 ? revenueByMonth[revenueByMonth.length - 1].revenue : 0
  const previousRevenue = revenueByMonth.length > 1 ? revenueByMonth[revenueByMonth.length - 2].revenue : 0
  const revenueChange = previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : 0
  const avgRevenue = revenueByMonth.length > 0 ? Math.round(totalRevenue / revenueByMonth.length) : 0

  // Loading state
  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-semibold text-destructive">Failed to load revenue data</p>
          <p className="text-sm text-muted-foreground mt-2">Please try again later</p>
        </div>
      </div>
    )
  }

  // Empty state
  if (!revenueData) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <DollarSign className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-lg font-semibold">No revenue data available</p>
          <p className="text-sm text-muted-foreground mt-2">Start tracking revenue to see analytics</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Revenue Analytics</h1>
          <p className="text-muted-foreground">Financial performance and revenue insights</p>
        </div>
        <Select value={dateRange} onValueChange={setDateRange}>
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
                <p className="text-sm text-muted-foreground">Paid Revenue</p>
                <p className="text-2xl font-bold">{formatCurrency(paidRevenue)}</p>
                <div className="flex items-center gap-1 mt-1">
                  {revenueChange >= 0 ? (
                    <TrendingUp className="h-4 w-4 text-success" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-destructive" />
                  )}
                  <span className={revenueChange >= 0 ? 'text-success text-sm' : 'text-destructive text-sm'}>
                    {revenueChange >= 0 ? '+' : ''}{revenueChange.toFixed(1)}%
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
                <p className="text-sm text-muted-foreground">Pending Revenue</p>
                <p className="text-2xl font-bold">{formatCurrency(pendingRevenue)}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <BarChart3 className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overdue Revenue</p>
                <p className="text-2xl font-bold">{formatCurrency(overdueRevenue)}</p>
              </div>
              <div className="p-3 rounded-xl bg-destructive/10">
                <Users className="h-5 w-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trend & By Treatment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue Trend</CardTitle>
            <CardDescription>Revenue and invoices over time</CardDescription>
          </CardHeader>
          <CardContent>
            {revenueByMonth.length > 0 ? (
              <div className="space-y-4">
                {revenueByMonth.map((data, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{data.month}</span>
                      <span>
                        {formatCurrency(data.revenue)}
                        <Badge variant="outline" className="ml-2">
                          {data.invoices} invoices
                        </Badge>
                      </span>
                    </div>
                    <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                      <div
                        className="absolute h-full bg-primary rounded-full transition-all"
                        style={{ width: `${Math.min((data.revenue / totalRevenue) * 100 * revenueByMonth.length, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-40 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                  <p className="text-sm">No monthly data available</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Revenue by Treatment</CardTitle>
            <CardDescription>Top performing treatment categories</CardDescription>
          </CardHeader>
          <CardContent>
            {revenueByTreatment.length > 0 ? (
              <div className="space-y-4">
                {revenueByTreatment.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{item.treatmentName}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.count} treatments
                      </p>
                    </div>
                    <p className="text-lg font-bold">{formatCurrency(item.revenue)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-40 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <PieChart className="h-8 w-8 mx-auto mb-2" />
                  <p className="text-sm">No treatment data available</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Payment Methods */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue by Payment Method</CardTitle>
          <CardDescription>Distribution across payment methods</CardDescription>
        </CardHeader>
        <CardContent>
          {paymentMethods.length > 0 ? (
            <div className="space-y-4">
              {paymentMethods.map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">{item.method}</span>
                    <span>
                      {formatCurrency(item.amount)}
                      <Badge variant="outline" className="ml-2">{item.percentage.toFixed(1)}%</Badge>
                    </span>
                  </div>
                  <Progress value={item.percentage} className="h-2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <DollarSign className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm">No payment method data available</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
