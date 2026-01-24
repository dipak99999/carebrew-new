import { useState } from 'react'
import {
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  BarChart3,
  PieChart,
  Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
import { useRevenueReports } from '@/hooks/useBilling'

// Mock revenue data
const revenueByMonth = [
  { month: 'Jan 2024', revenue: 450000, patients: 45, avgPerPatient: 10000 },
  { month: 'Dec 2023', revenue: 520000, patients: 52, avgPerPatient: 10000 },
  { month: 'Nov 2023', revenue: 480000, patients: 48, avgPerPatient: 10000 },
  { month: 'Oct 2023', revenue: 510000, patients: 51, avgPerPatient: 10000 },
  { month: 'Sep 2023', revenue: 465000, patients: 47, avgPerPatient: 9894 },
  { month: 'Aug 2023', revenue: 430000, patients: 43, avgPerPatient: 10000 },
]

const revenueByTreatment = [
  { treatment: 'Cardiac Bypass Surgery', revenue: 180000, count: 4, percentage: 40 },
  { treatment: 'Total Knee Replacement', revenue: 84000, count: 3, percentage: 19 },
  { treatment: 'Hip Replacement', revenue: 64000, count: 2, percentage: 14 },
  { treatment: 'Spinal Fusion', revenue: 55000, count: 1, percentage: 12 },
  { treatment: 'Cardiac Stenting', revenue: 36000, count: 2, percentage: 8 },
  { treatment: 'Other', revenue: 31000, count: 5, percentage: 7 },
]

const revenueByDoctor = [
  { doctor: 'Dr. Sarah Chen', specialty: 'Cardiology', revenue: 216000, patients: 12 },
  { doctor: 'Dr. Michael Patel', specialty: 'Orthopedics', revenue: 168000, patients: 9 },
  { doctor: 'Dr. Emily Watson', specialty: 'Orthopedics', revenue: 128000, patients: 7 },
  { doctor: 'Dr. James Wilson', specialty: 'Neurology', revenue: 110000, patients: 5 },
  { doctor: 'Dr. Amanda Foster', specialty: 'Oncology', revenue: 78000, patients: 4 },
]

const revenueByCountry = [
  { country: 'United States', revenue: 180000, patients: 18, flag: '🇺🇸' },
  { country: 'United Arab Emirates', revenue: 128000, patients: 10, flag: '🇦🇪' },
  { country: 'United Kingdom', revenue: 96000, patients: 8, flag: '🇬🇧' },
  { country: 'Germany', revenue: 64000, patients: 5, flag: '🇩🇪' },
  { country: 'India', revenue: 54000, patients: 6, flag: '🇮🇳' },
  { country: 'Other', revenue: 78000, patients: 8, flag: '🌍' },
]

export default function RevenueReports() {
  const [period, setPeriod] = useState('month')

  // Calculate date range based on period
  const getDateRange = () => {
    const endDate = new Date()
    const startDate = new Date()

    switch (period) {
      case 'week':
        startDate.setDate(endDate.getDate() - 7)
        break
      case 'month':
        startDate.setMonth(endDate.getMonth() - 1)
        break
      case 'quarter':
        startDate.setMonth(endDate.getMonth() - 3)
        break
      case 'year':
        startDate.setFullYear(endDate.getFullYear() - 1)
        break
    }

    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    }
  }

  const { startDate, endDate } = getDateRange()

  // Fetch revenue reports from API
  const { data: revenueData, isLoading } = useRevenueReports({ startDate, endDate })

  // Use API data or fallback to mock data
  const currentRevenue = revenueData?.currentPeriod?.totalRevenue || revenueByMonth[0].revenue
  const previousRevenue = revenueData?.previousPeriod?.totalRevenue || revenueByMonth[1].revenue
  const revenueChange = ((currentRevenue - previousRevenue) / previousRevenue) * 100
  const totalRevenue = revenueData?.totalRevenue || revenueByMonth.reduce((sum, m) => sum + m.revenue, 0)
  const totalPatients = revenueData?.totalPatients || revenueByMonth.reduce((sum, m) => sum + m.patients, 0)

  // Use API data for breakdowns or fallback to mock
  const revenueByTreatmentData = revenueData?.byTreatment || revenueByTreatment
  const revenueByDoctorData = revenueData?.byDoctor || revenueByDoctor
  const revenueByCountryData = revenueData?.byCountry || revenueByCountry
  const revenueByMonthData = revenueData?.byMonth || revenueByMonth

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Revenue Reports</h1>
          <p className="text-muted-foreground">Financial analytics and revenue insights</p>
        </div>
        <div className="flex gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Current Period Revenue</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : formatCurrency(currentRevenue)}</p>
                {!isLoading && (
                  <div className="flex items-center gap-1 mt-1">
                    {revenueChange > 0 ? (
                      <TrendingUp className="h-4 w-4 text-success" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-destructive" />
                    )}
                    <span className={revenueChange > 0 ? 'text-success text-sm' : 'text-destructive text-sm'}>
                      {revenueChange > 0 ? '+' : ''}{revenueChange.toFixed(1)}%
                    </span>
                    <span className="text-muted-foreground text-sm">vs previous</span>
                  </div>
                )}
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
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : formatCurrency(totalRevenue)}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <BarChart3 className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Per Patient</p>
                <p className="text-2xl font-bold">
                  {isLoading ? '-' : formatCurrency(totalPatients > 0 ? totalRevenue / totalPatients : 0)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <PieChart className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Patients</p>
                <p className="text-2xl font-bold">{isLoading ? '-' : totalPatients}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Calendar className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Placeholder */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trend</CardTitle>
              <CardDescription>Revenue over time</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Chart placeholder - would use Recharts in production */}
              <div className="h-64 bg-muted/50 rounded-lg flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                  <p>Revenue Trend Chart</p>
                  <p className="text-sm">(Recharts integration)</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Revenue by Treatment</CardTitle>
              <CardDescription>Distribution across treatment types</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-muted/50 rounded-lg flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <PieChart className="h-12 w-12 mx-auto mb-2" />
                  <p>Treatment Distribution Chart</p>
                  <p className="text-sm">(Recharts integration)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Tables */}
      <Tabs defaultValue="treatment" className="space-y-4">
        <TabsList>
          <TabsTrigger value="treatment">By Treatment</TabsTrigger>
          <TabsTrigger value="doctor">By Doctor</TabsTrigger>
          <TabsTrigger value="country">By Country</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
        </TabsList>

        <TabsContent value="treatment">
          <Card>
            <CardHeader>
              <CardTitle>Revenue by Treatment Type</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Treatment</TableHead>
                    <TableHead className="text-right">Procedures</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">% of Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {revenueByTreatmentData.map((item: any) => (
                    <TableRow key={item.treatment}>
                      <TableCell className="font-medium">{item.treatment}</TableCell>
                      <TableCell className="text-right">{item.count}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(item.revenue)}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline">{item.percentage}%</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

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
                  {revenueByDoctorData.map((item: any) => (
                    <TableRow key={item.doctor}>
                      <TableCell className="font-medium">{item.doctor}</TableCell>
                      <TableCell className="text-muted-foreground">{item.specialty}</TableCell>
                      <TableCell className="text-right">{item.patients}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(item.revenue)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.revenue / item.patients)}</TableCell>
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
              <CardTitle>Revenue by Patient Country</CardTitle>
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
                  {revenueByCountryData.map((item: any) => (
                    <TableRow key={item.country}>
                      <TableCell className="font-medium">
                        {item.flag && <span className="mr-2">{item.flag}</span>}
                        {item.country}
                      </TableCell>
                      <TableCell className="text-right">{item.patients}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(item.revenue)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.revenue / item.patients)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monthly">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Revenue</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead className="text-right">Patients</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Avg/Patient</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {revenueByMonthData.map((item: any) => (
                    <TableRow key={item.month}>
                      <TableCell className="font-medium">{item.month}</TableCell>
                      <TableCell className="text-right">{item.patients}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(item.revenue)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.avgPerPatient)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
