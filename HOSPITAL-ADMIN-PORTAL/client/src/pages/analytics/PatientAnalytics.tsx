import { useState } from 'react'
import {
  Users,
  Globe,
  TrendingUp,
  Calendar,
  BarChart3,
  PieChart,
  ArrowUp,
  ArrowDown,
  Loader2,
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
import { usePatientAnalytics } from '@/hooks/useAnalytics'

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

export default function PatientAnalytics() {
  const [dateRange, setDateRange] = useState('6months')
  const filters = getDateRange(dateRange)

  const { data: analytics, isLoading, error } = usePatientAnalytics(filters)

  // Calculate metrics from API data
  const totalPatients = analytics?.totalPatients || 0
  const previousTotal = 135 // TODO: Get from historical data
  const growthRate = previousTotal > 0 ? ((totalPatients - previousTotal) / previousTotal) * 100 : 0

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
          <p className="text-lg font-semibold text-destructive">Failed to load analytics</p>
          <p className="text-sm text-muted-foreground mt-2">Please try again later</p>
        </div>
      </div>
    )
  }

  // Empty state
  if (!analytics) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-lg font-semibold">No patient data available</p>
          <p className="text-sm text-muted-foreground mt-2">Start adding patients to see analytics</p>
        </div>
      </div>
    )
  }

  // Extract data from analytics
  const genderData = analytics.demographics?.byGender || []
  const ageData = analytics.demographics?.byAge || []
  const sourceData = analytics.bySource || []
  const stageData = analytics.byStage || []
  const priorityData = analytics.byPriority || []

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Patient Analytics</h1>
          <p className="text-muted-foreground">Analyze patient demographics and trends</p>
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
                <p className="text-sm text-muted-foreground">Total Patients</p>
                <p className="text-2xl font-bold">{totalPatients}</p>
                <div className="flex items-center gap-1 mt-1">
                  {growthRate >= 0 ? (
                    <ArrowUp className="h-4 w-4 text-success" />
                  ) : (
                    <ArrowDown className="h-4 w-4 text-destructive" />
                  )}
                  <span className={growthRate >= 0 ? 'text-success text-sm' : 'text-destructive text-sm'}>
                    {growthRate >= 0 ? '+' : ''}{growthRate.toFixed(1)}%
                  </span>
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
                <p className="text-sm text-muted-foreground">Sources</p>
                <p className="text-2xl font-bold">{sourceData.length}</p>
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
                <p className="text-sm text-muted-foreground">By Gender</p>
                <p className="text-2xl font-bold">{genderData.length}</p>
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
                <p className="text-sm text-muted-foreground">Age Groups</p>
                <p className="text-2xl font-bold">{ageData.length}</p>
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
        {/* By Stage */}
        <Card>
          <CardHeader>
            <CardTitle>Patients by Stage</CardTitle>
            <CardDescription>Distribution across patient stages</CardDescription>
          </CardHeader>
          <CardContent>
            {stageData.length > 0 ? (
              <div className="space-y-4">
                {stageData.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{item.stage}</span>
                      <span className="font-medium">{item.count} ({item.percentage}%)</span>
                    </div>
                    <Progress value={item.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-2" />
                  <p>No stage data available</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* By Priority */}
        <Card>
          <CardHeader>
            <CardTitle>Patients by Priority</CardTitle>
            <CardDescription>Distribution by priority level</CardDescription>
          </CardHeader>
          <CardContent>
            {priorityData.length > 0 ? (
              <div className="space-y-4">
                {priorityData.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>{item.priority}</span>
                      <span className="font-medium">{item.count} ({item.percentage}%)</span>
                    </div>
                    <Progress value={item.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <PieChart className="h-12 w-12 mx-auto mb-2" />
                  <p>No priority data available</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Demographics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Gender */}
        <Card>
          <CardHeader>
            <CardTitle>Patients by Gender</CardTitle>
            <CardDescription>Gender distribution</CardDescription>
          </CardHeader>
          <CardContent>
            {genderData.length > 0 ? (
              <div className="space-y-4">
                {genderData.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="capitalize">{item.gender}</span>
                      <span className="font-medium">{item.count} ({item.percentage.toFixed(1)}%)</span>
                    </div>
                    <Progress value={item.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-40 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Users className="h-8 w-8 mx-auto mb-2" />
                  <p className="text-sm">No gender data available</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* By Age Group */}
        <Card>
          <CardHeader>
            <CardTitle>Patients by Age Group</CardTitle>
            <CardDescription>Age distribution of patients</CardDescription>
          </CardHeader>
          <CardContent>
            {ageData.length > 0 ? (
              <div className="space-y-4">
                {ageData.map((item, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-16 text-sm font-medium">{item.ageGroup}</div>
                    <div className="flex-1">
                      <Progress value={item.percentage} className="h-4" />
                    </div>
                    <div className="w-20 text-right text-sm">
                      <span className="font-medium">{item.count}</span>
                      <span className="text-muted-foreground"> ({item.percentage.toFixed(1)}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-40 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Calendar className="h-8 w-8 mx-auto mb-2" />
                  <p className="text-sm">No age data available</p>
                </div>
              </div>
            )}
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
          {sourceData.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {sourceData.map((item, index) => (
                <Card key={index}>
                  <CardContent className="pt-6 text-center">
                    <p className="text-3xl font-bold text-primary">{item.count}</p>
                    <p className="text-sm font-medium mt-1">{item.source}</p>
                    <Badge variant="outline" className="mt-2">{item.percentage.toFixed(1)}%</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Globe className="h-12 w-12 mx-auto mb-2" />
                <p>No source data available</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
