import {
  Users,
  Globe,
  TrendingUp,
  Calendar,
  BarChart3,
  PieChart,
  ArrowUp,
  ArrowDown,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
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
import { formatNumber } from '@/lib/utils'

// Mock analytics data
const patientsByCountry = [
  { country: 'United States', patients: 45, percentage: 30, flag: '🇺🇸', trend: 12 },
  { country: 'United Arab Emirates', patients: 28, percentage: 19, flag: '🇦🇪', trend: 8 },
  { country: 'United Kingdom', patients: 22, percentage: 15, flag: '🇬🇧', trend: -3 },
  { country: 'Germany', patients: 18, percentage: 12, flag: '🇩🇪', trend: 5 },
  { country: 'India', patients: 15, percentage: 10, flag: '🇮🇳', trend: 15 },
  { country: 'Others', patients: 22, percentage: 14, flag: '🌍', trend: 2 },
]

const patientsByTreatment = [
  { treatment: 'Cardiac Surgery', patients: 35, percentage: 23 },
  { treatment: 'Orthopedics', patients: 42, percentage: 28 },
  { treatment: 'Neurology', patients: 25, percentage: 17 },
  { treatment: 'Oncology', patients: 20, percentage: 13 },
  { treatment: 'General Surgery', patients: 28, percentage: 19 },
]

const patientsByAgeGroup = [
  { group: '18-30', patients: 15, percentage: 10 },
  { group: '31-45', patients: 35, percentage: 23 },
  { group: '46-60', patients: 55, percentage: 37 },
  { group: '61-75', patients: 35, percentage: 23 },
  { group: '75+', patients: 10, percentage: 7 },
]

const patientsBySource = [
  { source: 'Direct Website', patients: 45, percentage: 30 },
  { source: 'Referral', patients: 38, percentage: 25 },
  { source: 'Medical Tourism Agency', patients: 32, percentage: 21 },
  { source: 'Insurance Partner', patients: 20, percentage: 13 },
  { source: 'Social Media', patients: 15, percentage: 10 },
]

const monthlyTrend = [
  { month: 'Aug', patients: 95 },
  { month: 'Sep', patients: 110 },
  { month: 'Oct', patients: 125 },
  { month: 'Nov', patients: 115 },
  { month: 'Dec', patients: 135 },
  { month: 'Jan', patients: 150 },
]

export default function PatientAnalytics() {
  const totalPatients = patientsByCountry.reduce((sum, c) => sum + c.patients, 0)
  const previousTotal = 135
  const growthRate = ((totalPatients - previousTotal) / previousTotal) * 100

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Patient Analytics</h1>
          <p className="text-muted-foreground">Analyze patient demographics and trends</p>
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
                <p className="text-sm text-muted-foreground">Total Patients</p>
                <p className="text-2xl font-bold">{totalPatients}</p>
                <div className="flex items-center gap-1 mt-1">
                  <ArrowUp className="h-4 w-4 text-success" />
                  <span className="text-success text-sm">{growthRate.toFixed(1)}%</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <Users className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Countries</p>
                <p className="text-2xl font-bold">{patientsByCountry.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <Globe className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Monthly</p>
                <p className="text-2xl font-bold">{Math.round(totalPatients / 6)}</p>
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
                <p className="text-sm text-muted-foreground">This Month</p>
                <p className="text-2xl font-bold">{monthlyTrend[monthlyTrend.length - 1].patients}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Calendar className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Patient Trend</CardTitle>
            <CardDescription>Patient admissions over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-muted/50 rounded-lg flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                <p>Monthly Trend Chart</p>
                <p className="text-sm">(Recharts integration)</p>
              </div>
            </div>
            {/* Simple visual representation */}
            <div className="flex items-end justify-between gap-2 mt-4 h-20">
              {monthlyTrend.map((data, index) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full bg-primary rounded-t"
                    style={{ height: `${(data.patients / 150) * 100}%` }}
                  />
                  <span className="text-xs text-muted-foreground">{data.month}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* By Treatment */}
        <Card>
          <CardHeader>
            <CardTitle>Patients by Treatment</CardTitle>
            <CardDescription>Distribution across treatment types</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {patientsByTreatment.map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{item.treatment}</span>
                    <span className="font-medium">{item.patients} ({item.percentage}%)</span>
                  </div>
                  <Progress value={item.percentage} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Demographics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Country */}
        <Card>
          <CardHeader>
            <CardTitle>Patients by Country</CardTitle>
            <CardDescription>Geographic distribution</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Country</TableHead>
                  <TableHead className="text-right">Patients</TableHead>
                  <TableHead className="text-right">Share</TableHead>
                  <TableHead className="text-right">Trend</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patientsByCountry.map((item) => (
                  <TableRow key={item.country}>
                    <TableCell>
                      <span className="mr-2">{item.flag}</span>
                      {item.country}
                    </TableCell>
                    <TableCell className="text-right font-medium">{item.patients}</TableCell>
                    <TableCell className="text-right">{item.percentage}%</TableCell>
                    <TableCell className="text-right">
                      <div className={`flex items-center justify-end gap-1 ${item.trend > 0 ? 'text-success' : 'text-destructive'}`}>
                        {item.trend > 0 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                        {Math.abs(item.trend)}%
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* By Age Group */}
        <Card>
          <CardHeader>
            <CardTitle>Patients by Age Group</CardTitle>
            <CardDescription>Age distribution of patients</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {patientsByAgeGroup.map((item, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-16 text-sm font-medium">{item.group}</div>
                  <div className="flex-1">
                    <Progress value={item.percentage} className="h-4" />
                  </div>
                  <div className="w-20 text-right text-sm">
                    <span className="font-medium">{item.patients}</span>
                    <span className="text-muted-foreground"> ({item.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Acquisition Sources */}
      <Card>
        <CardHeader>
          <CardTitle>Patient Acquisition Sources</CardTitle>
          <CardDescription>How patients find the hospital</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {patientsBySource.map((item, index) => (
              <Card key={index}>
                <CardContent className="pt-6 text-center">
                  <p className="text-3xl font-bold text-primary">{item.patients}</p>
                  <p className="text-sm font-medium mt-1">{item.source}</p>
                  <Badge variant="outline" className="mt-2">{item.percentage}%</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
