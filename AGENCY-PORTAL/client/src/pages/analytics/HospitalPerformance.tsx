import { useState } from 'react'
import { useHospitalPerformance } from "@/hooks/useAnalytics";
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
  Building2,
  TrendingUp,
  TrendingDown,
  Clock,
  Star,
  Users,
  CheckCircle2,
  Filter,
  Award,
  Timer,
  ThumbsUp,
  Activity,
} from 'lucide-react'

// Types
interface HospitalMetrics {
  id: string
  name: string
  location: string
  responseTime: number // in hours
  acceptanceRate: number // percentage
  satisfactionScore: number // out of 5
  casesHandled: number
  revenue: number
  specialties: string[]
  status: 'excellent' | 'good' | 'average' | 'needs-improvement'
}

interface TopPerformer {
  id: string
  name: string
  metric: string
  value: string
  rank: number
  change: number
}

interface ResponseTimeTrend {
  month: string
  avgTime: number
  target: number
}

// Mock data
const hospitalMetrics: HospitalMetrics[] = [
  {
    id: '1',
    name: 'Apollo Hospitals',
    location: 'Chennai, India',
    responseTime: 2.4,
    acceptanceRate: 94,
    satisfactionScore: 4.8,
    casesHandled: 187,
    revenue: 2340000,
    specialties: ['Cardiac', 'Oncology', 'Orthopedic'],
    status: 'excellent',
  },
  {
    id: '2',
    name: 'Fortis Healthcare',
    location: 'Delhi, India',
    responseTime: 3.1,
    acceptanceRate: 91,
    satisfactionScore: 4.6,
    casesHandled: 156,
    revenue: 1890000,
    specialties: ['Cardiac', 'Neurology', 'Transplant'],
    status: 'excellent',
  },
  {
    id: '3',
    name: 'Max Super Specialty',
    location: 'Delhi, India',
    responseTime: 3.8,
    acceptanceRate: 88,
    satisfactionScore: 4.5,
    casesHandled: 134,
    revenue: 1560000,
    specialties: ['Orthopedic', 'Oncology', 'Fertility'],
    status: 'good',
  },
  {
    id: '4',
    name: 'Medanta Hospital',
    location: 'Gurugram, India',
    responseTime: 4.2,
    acceptanceRate: 86,
    satisfactionScore: 4.4,
    casesHandled: 112,
    revenue: 1340000,
    specialties: ['Cardiac', 'Liver Transplant', 'Oncology'],
    status: 'good',
  },
  {
    id: '5',
    name: 'Kokilaben Hospital',
    location: 'Mumbai, India',
    responseTime: 4.5,
    acceptanceRate: 84,
    satisfactionScore: 4.3,
    casesHandled: 98,
    revenue: 1180000,
    specialties: ['Oncology', 'Neurology', 'Cosmetic'],
    status: 'good',
  },
  {
    id: '6',
    name: 'Manipal Hospitals',
    location: 'Bangalore, India',
    responseTime: 5.1,
    acceptanceRate: 82,
    satisfactionScore: 4.2,
    casesHandled: 87,
    revenue: 980000,
    specialties: ['Orthopedic', 'Eye Care', 'Fertility'],
    status: 'average',
  },
  {
    id: '7',
    name: 'Narayana Health',
    location: 'Bangalore, India',
    responseTime: 5.8,
    acceptanceRate: 79,
    satisfactionScore: 4.1,
    casesHandled: 76,
    revenue: 890000,
    specialties: ['Cardiac', 'Pediatric', 'Transplant'],
    status: 'average',
  },
  {
    id: '8',
    name: 'Aster Hospitals',
    location: 'Kerala, India',
    responseTime: 6.2,
    acceptanceRate: 76,
    satisfactionScore: 4.0,
    casesHandled: 64,
    revenue: 720000,
    specialties: ['Fertility', 'Dental', 'Eye Care'],
    status: 'needs-improvement',
  },
]

const topPerformers: TopPerformer[] = [
  { id: '1', name: 'Apollo Hospitals', metric: 'Fastest Response', value: '2.4 hrs', rank: 1, change: 12 },
  { id: '2', name: 'Fortis Healthcare', metric: 'Highest Acceptance', value: '94%', rank: 1, change: 3 },
  { id: '1', name: 'Apollo Hospitals', metric: 'Best Satisfaction', value: '4.8/5', rank: 1, change: 5 },
  { id: '1', name: 'Apollo Hospitals', metric: 'Most Cases', value: '187', rank: 1, change: 18 },
]

const responseTimeTrends: ResponseTimeTrend[] = [
  { month: 'Jan', avgTime: 6.2, target: 4.0 },
  { month: 'Feb', avgTime: 5.8, target: 4.0 },
  { month: 'Mar', avgTime: 5.4, target: 4.0 },
  { month: 'Apr', avgTime: 5.1, target: 4.0 },
  { month: 'May', avgTime: 4.8, target: 4.0 },
  { month: 'Jun', avgTime: 4.5, target: 4.0 },
  { month: 'Jul', avgTime: 4.3, target: 4.0 },
  { month: 'Aug', avgTime: 4.2, target: 4.0 },
  { month: 'Sep', avgTime: 4.0, target: 4.0 },
  { month: 'Oct', avgTime: 3.8, target: 4.0 },
  { month: 'Nov', avgTime: 3.6, target: 4.0 },
  { month: 'Dec', avgTime: 3.4, target: 4.0 },
]

const summaryMetrics = [
  { label: 'Active Hospitals', value: '48', icon: Building2, change: 4, trend: 'up' as const },
  { label: 'Avg. Response Time', value: '4.2 hrs', icon: Clock, change: -18, trend: 'up' as const },
  { label: 'Avg. Acceptance Rate', value: '85.6%', icon: CheckCircle2, change: 3.2, trend: 'up' as const },
  { label: 'Avg. Satisfaction', value: '4.4/5', icon: Star, change: 0.2, trend: 'up' as const },
]

export default function HospitalPerformance() {
  const [dateRange, setDateRange] = useState('12months')
  const [hospitalFilter, setHospitalFilter] = useState('all')
  const [sortBy, setSortBy] = useState('casesHandled')

  const maxTime = Math.max(...responseTimeTrends.map((t) => t.avgTime))

  const sortedHospitals = [...hospitalMetrics].sort((a, b) => {
    switch (sortBy) {
      case 'responseTime':
        return a.responseTime - b.responseTime
      case 'acceptanceRate':
        return b.acceptanceRate - a.acceptanceRate
      case 'satisfactionScore':
        return b.satisfactionScore - a.satisfactionScore
      case 'casesHandled':
      default:
        return b.casesHandled - a.casesHandled
    }
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'excellent':
        return <Badge variant="success">Excellent</Badge>
      case 'good':
        return <Badge variant="secondary">Good</Badge>
      case 'average':
        return <Badge variant="warning">Average</Badge>
      case 'needs-improvement':
        return <Badge variant="destructive">Needs Improvement</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hospital Performance</h1>
          <p className="text-muted-foreground mt-1">
            Compare hospital metrics and track response times
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Select value={hospitalFilter} onValueChange={setHospitalFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="All Hospitals" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Hospitals</SelectItem>
              <SelectItem value="excellent">Excellent Only</SelectItem>
              <SelectItem value="good">Good & Above</SelectItem>
              <SelectItem value="needs-attention">Needs Attention</SelectItem>
            </SelectContent>
          </Select>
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
              <div className="flex items-center gap-1 mt-1">
                {metric.trend === 'up' ? (
                  <TrendingUp className="h-4 w-4 text-emerald-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
                <span className="text-sm font-medium text-emerald-500">
                  {metric.change > 0 ? '+' : ''}
                  {metric.change}%
                </span>
                <span className="text-sm text-muted-foreground">vs last period</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Top Performers */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" />
            <CardTitle>Top Performers</CardTitle>
          </div>
          <CardDescription>
            Leading hospitals across key performance metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {topPerformers.map((performer, index) => (
              <div
                key={`${performer.id}-${performer.metric}`}
                className="flex items-center gap-4 p-4 rounded-lg bg-muted/50"
              >
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-amber-500/20 text-amber-600">
                  <span className="font-bold">#{performer.rank}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{performer.name}</p>
                  <p className="text-xs text-muted-foreground">{performer.metric}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-lg font-bold">{performer.value}</span>
                    <Badge variant="success" className="text-xs">
                      +{performer.change}%
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Hospital Comparison Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                Hospital Comparison
              </CardTitle>
              <CardDescription>
                Detailed performance metrics for all partner hospitals
              </CardDescription>
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="casesHandled">Cases Handled</SelectItem>
                <SelectItem value="responseTime">Response Time</SelectItem>
                <SelectItem value="acceptanceRate">Acceptance Rate</SelectItem>
                <SelectItem value="satisfactionScore">Satisfaction Score</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[250px]">Hospital</TableHead>
                <TableHead className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <Timer className="h-4 w-4" />
                    Response Time
                  </div>
                </TableHead>
                <TableHead className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <CheckCircle2 className="h-4 w-4" />
                    Acceptance Rate
                  </div>
                </TableHead>
                <TableHead className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <ThumbsUp className="h-4 w-4" />
                    Satisfaction
                  </div>
                </TableHead>
                <TableHead className="text-center">
                  <div className="flex items-center justify-center gap-1">
                    <Users className="h-4 w-4" />
                    Cases
                  </div>
                </TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedHospitals.map((hospital, index) => (
                <TableRow key={hospital.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-medium text-sm">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{hospital.name}</p>
                        <p className="text-xs text-muted-foreground">{hospital.location}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-center gap-1">
                      <span className="font-medium">{hospital.responseTime} hrs</span>
                      <Progress
                        value={100 - (hospital.responseTime / 8) * 100}
                        className="h-1.5 w-20"
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-center gap-1">
                      <span className="font-medium">{hospital.acceptanceRate}%</span>
                      <Progress value={hospital.acceptanceRate} className="h-1.5 w-20" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                      <span className="font-medium">{hospital.satisfactionScore}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center font-medium">
                    {hospital.casesHandled}
                  </TableCell>
                  <TableCell className="text-center">
                    {getStatusBadge(hospital.status)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Response Time Trends */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-muted-foreground" />
                Response Time Trends
              </CardTitle>
              <CardDescription>
                Average response time over the past 12 months vs target (4 hrs)
              </CardDescription>
            </div>
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-primary" />
                <span className="text-muted-foreground">Actual</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-red-500" />
                <span className="text-muted-foreground">Target (4 hrs)</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Chart */}
            <div className="flex items-end justify-between gap-2 h-48 relative">
              {/* Target line */}
              <div
                className="absolute left-0 right-0 border-t-2 border-dashed border-red-500/50"
                style={{ bottom: `${(4 / maxTime) * 100}%` }}
              />
              {responseTimeTrends.map((item) => (
                <div
                  key={item.month}
                  className="flex-1 flex flex-col items-center gap-2"
                >
                  <div className="w-full flex items-end justify-center h-40">
                    <div
                      className={`w-8 rounded-t-sm transition-all ${
                        item.avgTime <= item.target
                          ? 'bg-emerald-500 hover:bg-emerald-600'
                          : 'bg-primary/80 hover:bg-primary'
                      }`}
                      style={{ height: `${(item.avgTime / maxTime) * 100}%` }}
                      title={`${item.avgTime} hrs`}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{item.month}</span>
                </div>
              ))}
            </div>
            {/* Summary */}
            <div className="flex items-center justify-between pt-4 border-t">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Current Average</p>
                <p className="text-2xl font-bold">3.4 hrs</p>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-sm text-muted-foreground">Improvement</p>
                <div className="flex items-center gap-2 justify-end">
                  <TrendingDown className="h-5 w-5 text-emerald-500" />
                  <p className="text-2xl font-bold text-emerald-500">-45%</p>
                </div>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-sm text-muted-foreground">Target Status</p>
                <Badge variant="success" className="text-base px-3 py-1">
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Met
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Specialty Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-muted-foreground" />
            Performance by Specialty
          </CardTitle>
          <CardDescription>
            Hospital performance metrics grouped by medical specialty
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { specialty: 'Cardiac Surgery', hospitals: 5, avgSatisfaction: 4.6, cases: 342 },
              { specialty: 'Orthopedic', hospitals: 6, avgSatisfaction: 4.4, cases: 287 },
              { specialty: 'Oncology', hospitals: 4, avgSatisfaction: 4.5, cases: 198 },
              { specialty: 'Fertility', hospitals: 4, avgSatisfaction: 4.3, cases: 156 },
              { specialty: 'Cosmetic', hospitals: 3, avgSatisfaction: 4.2, cases: 134 },
              { specialty: 'Transplant', hospitals: 3, avgSatisfaction: 4.7, cases: 89 },
            ].map((item) => (
              <div
                key={item.specialty}
                className="p-4 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium">{item.specialty}</h4>
                  <Badge variant="outline">{item.hospitals} hospitals</Badge>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Avg. Satisfaction</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                      <span className="font-bold">{item.avgSatisfaction}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Cases</p>
                    <p className="font-bold mt-1">{item.cases}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
