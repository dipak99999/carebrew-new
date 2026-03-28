import { useState } from 'react'
import {
  Users,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Star,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  UserPlus,
  FileText,
  Target,
  Filter,
  Calendar,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { cn } from '@/lib/utils'

// Mock data for demonstration
const patientAnalyticsData = {
  totalPatients: 1250,
  newPatients: 89,
  activePatients: 456,
  returningPatients: 705,
  byAge: [
    { ageGroup: '0-18', count: 125, percentage: 10 },
    { ageGroup: '19-35', count: 375, percentage: 30 },
    { ageGroup: '36-50', count: 437, percentage: 35 },
    { ageGroup: '51-65', count: 213, percentage: 17 },
    { ageGroup: '65+', count: 100, percentage: 8 },
  ],
  byGender: [
    { gender: 'Male', count: 625, percentage: 50 },
    { gender: 'Female', count: 575, percentage: 46 },
    { gender: 'Other', count: 50, percentage: 4 },
  ],
  bySource: [
    { source: 'Referral', count: 450, percentage: 36 },
    { source: 'Online Search', count: 325, percentage: 26 },
    { source: 'Walk-in', count: 275, percentage: 22 },
    { source: 'Social Media', count: 125, percentage: 10 },
    { source: 'Other', count: 75, percentage: 6 },
  ],
}

const conversionFunnelData = [
  { stage: 'Website Visitors', count: 5000, percentage: 100, conversionRate: 100 },
  { stage: 'Inquiry Submitted', count: 1500, percentage: 30, conversionRate: 30 },
  { stage: 'Treatment Proposal Sent', count: 800, percentage: 16, conversionRate: 53 },
  { stage: 'Proposal Accepted', count: 450, percentage: 9, conversionRate: 56 },
  { stage: 'Treatment Started', count: 400, percentage: 8, conversionRate: 89 },
  { stage: 'Treatment Completed', count: 350, percentage: 7, conversionRate: 88 },
]

const revenueAnalyticsData = {
  totalRevenue: 2450000,
  monthlyGrowth: 12.5,
  averageTransactionValue: 5440,
  topProcedures: [
    { procedure: 'Cardiac Bypass', revenue: 450000, count: 10, avgValue: 45000 },
    { procedure: 'Hip Replacement', revenue: 384000, count: 12, avgValue: 32000 },
    { procedure: 'Spinal Fusion', revenue: 342000, count: 9, avgValue: 38000 },
    { procedure: 'Knee Surgery', revenue: 270000, count: 15, avgValue: 18000 },
  ],
  revenueByMonth: [
    { month: 'Jan', revenue: 180000 },
    { month: 'Feb', revenue: 195000 },
    { month: 'Mar', revenue: 225000 },
  ],
}

const satisfactionScoresData = {
  overallScore: 4.6,
  responseRate: 78,
  totalResponses: 456,
  categoryScores: [
    { category: 'Doctor Quality', score: 4.8, responses: 456, trend: 'up' },
    { category: 'Hospital Facilities', score: 4.5, responses: 456, trend: 'up' },
    { category: 'Communication', score: 4.4, responses: 456, trend: 'down' },
    { category: 'Treatment Outcome', score: 4.7, responses: 456, trend: 'up' },
    { category: 'Value for Money', score: 4.3, responses: 456, trend: 'neutral' },
  ],
  recentFeedback: [
    { patientName: 'Sarah Johnson', rating: 5, comment: 'Excellent care and professional staff', date: '2024-03-20' },
    { patientName: 'James Smith', rating: 4, comment: 'Good treatment but long wait times', date: '2024-03-19' },
    { patientName: 'Emily Davis', rating: 5, comment: 'Outstanding experience from start to finish', date: '2024-03-18' },
  ],
}

export default function PatientAnalytics() {
  const [dateRange, setDateRange] = useState('3months')

  const stats = [
    {
      title: 'Total Patients',
      value: patientAnalyticsData.totalPatients.toLocaleString(),
      change: '+12%',
      trend: 'up',
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Conversion Rate',
      value: '7%',
      change: '+2%',
      trend: 'up',
      icon: TrendingUp,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
    },
    {
      title: 'Total Revenue',
      value: `$${(revenueAnalyticsData.totalRevenue / 1000000).toFixed(2)}M`,
      change: `+${revenueAnalyticsData.monthlyGrowth}%`,
      trend: 'up',
      icon: DollarSign,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Satisfaction Score',
      value: satisfactionScoresData.overallScore.toFixed(1),
      change: '+0.3',
      trend: 'up',
      icon: Star,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
    },
  ]

  return (
    <div className="space-y-6 p-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Patient analytics, conversion funnel, revenue, and satisfaction metrics
          </p>
        </div>
        <div className="flex gap-2">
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
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                  <div className="flex items-center gap-1 text-xs">
                    {stat.trend === 'up' ? (
                      <ArrowUpRight className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3 text-red-500" />
                    )}
                    <span className={stat.trend === 'up' ? 'text-emerald-500' : 'text-red-500'}>
                      {stat.change}
                    </span>
                    <span className="text-muted-foreground">vs last period</span>
                  </div>
                </div>
                <div className={cn('p-3 rounded-xl', stat.bgColor)}>
                  <stat.icon className={cn('h-6 w-6', stat.color)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Patient Analytics Section */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-xl">Patient Analytics</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Patient demographics and acquisition sources
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Age Distribution */}
            <div className="space-y-4">
              <h3 className="font-semibold">Age Distribution</h3>
              {patientAnalyticsData.byAge.map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{item.ageGroup} years</span>
                    <span className="font-medium">{item.count} ({item.percentage}%)</span>
                  </div>
                  <Progress value={item.percentage} className="h-2" />
                </div>
              ))}
            </div>

            {/* Gender Distribution */}
            <div className="space-y-4">
              <h3 className="font-semibold">Gender Distribution</h3>
              {patientAnalyticsData.byGender.map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{item.gender}</span>
                    <span className="font-medium">{item.count} ({item.percentage}%)</span>
                  </div>
                  <Progress value={item.percentage} className="h-2" />
                </div>
              ))}
            </div>

            {/* Acquisition Sources */}
            <div className="space-y-4">
              <h3 className="font-semibold">Acquisition Sources</h3>
              {patientAnalyticsData.bySource.map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{item.source}</span>
                    <span className="font-medium">{item.count} ({item.percentage}%)</span>
                  </div>
                  <Progress value={item.percentage} className="h-2" />
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Conversion Funnel Section */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-xl">Conversion Funnel</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Patient journey from inquiry to treatment completion
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {conversionFunnelData.map((stage, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold',
                      idx === 0 ? 'bg-blue-500 text-white' :
                      idx === conversionFunnelData.length - 1 ? 'bg-emerald-500 text-white' :
                      'bg-orange-500 text-white'
                    )}>
                      {idx + 1}
                    </div>
                    <div>
                      <div className="font-medium">{stage.stage}</div>
                      <div className="text-xs text-muted-foreground">
                        {stage.count.toLocaleString()} patients • {stage.percentage}% of total
                      </div>
                    </div>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                    {stage.conversionRate}% conversion
                  </Badge>
                </div>
                <Progress value={stage.percentage} className="h-3" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Revenue Analytics Section */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-xl">Revenue Analytics</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Revenue breakdown by procedure and monthly trends
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-border/50">
                <CardContent className="pt-6">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                    <p className="text-2xl font-bold">${revenueAnalyticsData.totalRevenue.toLocaleString()}</p>
                    <div className="flex items-center gap-1 text-xs text-emerald-500">
                      <TrendingUp className="h-3 w-3" />
                      <span>+{revenueAnalyticsData.monthlyGrowth}% this month</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-border/50">
                <CardContent className="pt-6">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Avg Transaction</p>
                    <p className="text-2xl font-bold">${revenueAnalyticsData.averageTransactionValue.toLocaleString()}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Activity className="h-3 w-3" />
                      <span>Per patient treatment</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-border/50">
                <CardContent className="pt-6">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Monthly Trend</p>
                    <p className="text-2xl font-bold text-emerald-500">+{revenueAnalyticsData.monthlyGrowth}%</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span>Last 3 months avg</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Procedures Table */}
            <div>
              <h3 className="font-semibold mb-4">Top Revenue Procedures</h3>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Procedure</TableHead>
                      <TableHead>Total Revenue</TableHead>
                      <TableHead>Count</TableHead>
                      <TableHead>Avg Value</TableHead>
                      <TableHead className="text-right">% of Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {revenueAnalyticsData.topProcedures.map((proc, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">{proc.procedure}</TableCell>
                        <TableCell className="font-semibold text-emerald-600">
                          ${proc.revenue.toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{proc.count} treatments</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          ${proc.avgValue.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right">
                          {((proc.revenue / revenueAnalyticsData.totalRevenue) * 100).toFixed(1)}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Satisfaction Scores Section */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-xl">Patient Satisfaction Scores</CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Feedback ratings and patient satisfaction metrics
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Overall Score */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-border/50 col-span-1">
                <CardContent className="pt-6 text-center">
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-yellow-500/10 mb-3">
                    <Star className="h-12 w-12 text-yellow-500 fill-yellow-500" />
                  </div>
                  <p className="text-4xl font-bold">{satisfactionScoresData.overallScore}</p>
                  <p className="text-sm text-muted-foreground mt-1">Overall Score</p>
                  <div className="flex items-center justify-center gap-2 mt-3">
                    <Badge variant="outline">{satisfactionScoresData.totalResponses} responses</Badge>
                    <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                      {satisfactionScoresData.responseRate}% rate
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Category Scores */}
              <Card className="border-border/50 col-span-2">
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-4">Category Scores</h3>
                  <div className="space-y-3">
                    {satisfactionScoresData.categoryScores.map((cat, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium">{cat.category}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold">{cat.score}</span>
                              {cat.trend === 'up' && <TrendingUp className="h-3 w-3 text-emerald-500" />}
                              {cat.trend === 'down' && <TrendingDown className="h-3 w-3 text-red-500" />}
                            </div>
                          </div>
                          <Progress value={(cat.score / 5) * 100} className="h-2" />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Feedback */}
            <div>
              <h3 className="font-semibold mb-4">Recent Patient Feedback</h3>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Feedback</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {satisfactionScoresData.recentFeedback.map((feedback, idx) => (
                      <TableRow key={idx}>
                        <TableCell className="font-medium">{feedback.patientName}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            <span className="font-semibold">{feedback.rating}</span>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-md">
                          <p className="text-sm text-muted-foreground">{feedback.comment}</p>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">{feedback.date}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
