import { useState } from 'react'
import {
  TrendingUp,
  Users,
  MessageSquare,
  FileText,
  CheckCircle,
  Calendar,
  ArrowRight,
  ArrowDown,
  Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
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
import { useConversionFunnel } from '@/hooks/useAnalytics'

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

// Stage icon mapping
const stageIcons: Record<string, any> = {
  'Inquiries': MessageSquare,
  'Consultations': Users,
  'Proposals Sent': FileText,
  'Proposals Accepted': CheckCircle,
  'Treatments Completed': Calendar,
}

// Stage color mapping
const stageColors: Record<string, string> = {
  'Inquiries': 'bg-info',
  'Consultations': 'bg-primary',
  'Proposals Sent': 'bg-warning',
  'Proposals Accepted': 'bg-success',
  'Treatments Completed': 'bg-primary',
}

export default function ConversionFunnel() {
  const [dateRange, setDateRange] = useState('6months')
  const filters = getDateRange(dateRange)

  const { data: funnelData, isLoading, error } = useConversionFunnel(filters)

  const overallConversionRate = funnelData?.overallConversionRate || '0'
  const funnelStages = funnelData?.stages || []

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
          <p className="text-lg font-semibold text-destructive">Failed to load funnel data</p>
          <p className="text-sm text-muted-foreground mt-2">Please try again later</p>
        </div>
      </div>
    )
  }

  // Empty state
  if (!funnelData || funnelStages.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-lg font-semibold">No funnel data available</p>
          <p className="text-sm text-muted-foreground mt-2">Start tracking patient journey to see conversion data</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Conversion Funnel</h1>
          <p className="text-muted-foreground">Analyze patient journey from inquiry to treatment</p>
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

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Inquiries</p>
                <p className="text-2xl font-bold">{funnelStages.length > 0 ? funnelStages[0].count : 0}</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <MessageSquare className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Treatments Completed</p>
                <p className="text-2xl font-bold">{funnelStages.length > 0 ? funnelStages[funnelStages.length - 1].count : 0}</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overall Conversion</p>
                <p className="text-2xl font-bold">{overallConversionRate}%</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Funnel Stages</p>
                <p className="text-2xl font-bold">{funnelStages.length}</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Calendar className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Funnel Visualization */}
      <Card>
        <CardHeader>
          <CardTitle>Conversion Funnel</CardTitle>
          <CardDescription>Patient journey through each stage</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {funnelStages.map((stage, index) => {
              const Icon = stageIcons[stage.stage] || MessageSquare
              const stageColor = stageColors[stage.stage] || 'bg-primary'
              const widthPercent = funnelStages[0].count > 0 ? (stage.count / funnelStages[0].count) * 100 : 0
              const dropoffRate = stage.dropoffRate ? parseFloat(stage.dropoffRate) : 0

              return (
                <div key={stage.stage}>
                  <div className="flex items-center gap-4 mb-2">
                    <div className="w-48 flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${stageColor}/10`}>
                        <Icon className={`h-5 w-5 ${stageColor.replace('bg-', 'text-')}`} />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{stage.stage}</p>
                        <p className="text-xs text-muted-foreground">{stage.percentage}</p>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div
                        className={`h-12 ${stageColor} rounded-lg flex items-center justify-end pr-4 transition-all`}
                        style={{ width: `${widthPercent}%` }}
                      >
                        <span className="text-white font-bold">{stage.count}</span>
                      </div>
                    </div>
                    <div className="w-24 text-right">
                      <p className="font-semibold">{stage.percentage}</p>
                      {dropoffRate > 0 && (
                        <p className="text-xs text-destructive">-{stage.dropoffRate} dropoff</p>
                      )}
                    </div>
                  </div>
                  {index < funnelStages.length - 1 && (
                    <div className="flex items-center justify-center py-2">
                      <ArrowDown className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Additional Info */}
      <Card>
        <CardHeader>
          <CardTitle>Funnel Insights</CardTitle>
          <CardDescription>Key metrics about the conversion funnel</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Overall Conversion Rate</p>
                <p className="text-sm text-muted-foreground">From inquiry to completion</p>
              </div>
              <Badge className="text-lg px-4 py-2 bg-primary/15 text-primary">
                {overallConversionRate}%
              </Badge>
            </div>
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <p className="font-medium">Total Stages</p>
                <p className="text-sm text-muted-foreground">Number of funnel stages tracked</p>
              </div>
              <Badge className="text-lg px-4 py-2 bg-info/15 text-info">
                {funnelStages.length}
              </Badge>
            </div>
            {funnelStages.length > 0 && (
              <>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Top of Funnel</p>
                    <p className="text-sm text-muted-foreground">{funnelStages[0].stage}</p>
                  </div>
                  <Badge className="text-lg px-4 py-2 bg-success/15 text-success">
                    {funnelStages[0].count}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">Bottom of Funnel</p>
                    <p className="text-sm text-muted-foreground">{funnelStages[funnelStages.length - 1].stage}</p>
                  </div>
                  <Badge className="text-lg px-4 py-2 bg-success/15 text-success">
                    {funnelStages[funnelStages.length - 1].count}
                  </Badge>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
