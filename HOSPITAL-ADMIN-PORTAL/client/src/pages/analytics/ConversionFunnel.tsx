import {
  TrendingUp,
  Users,
  MessageSquare,
  FileText,
  CheckCircle,
  Calendar,
  ArrowRight,
  ArrowDown,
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

// Mock funnel data
const funnelStages = [
  {
    stage: 'Inquiries',
    count: 500,
    icon: MessageSquare,
    color: 'bg-info',
    description: 'Initial patient inquiries',
  },
  {
    stage: 'Consultations',
    count: 350,
    icon: Users,
    color: 'bg-primary',
    description: 'Virtual or in-person consultations',
  },
  {
    stage: 'Proposals Sent',
    count: 280,
    icon: FileText,
    color: 'bg-warning',
    description: 'Treatment proposals generated',
  },
  {
    stage: 'Proposals Accepted',
    count: 180,
    icon: CheckCircle,
    color: 'bg-success',
    description: 'Proposals approved by patients',
  },
  {
    stage: 'Treatments Completed',
    count: 150,
    icon: Calendar,
    color: 'bg-primary',
    description: 'Successfully completed treatments',
  },
]

const conversionBySource = [
  { source: 'Direct Website', inquiries: 150, conversions: 48, rate: 32 },
  { source: 'Medical Tourism Agency', inquiries: 120, conversions: 42, rate: 35 },
  { source: 'Referral', inquiries: 100, conversions: 30, rate: 30 },
  { source: 'Insurance Partner', inquiries: 80, conversions: 20, rate: 25 },
  { source: 'Social Media', inquiries: 50, conversions: 10, rate: 20 },
]

const conversionByTreatment = [
  { treatment: 'Cardiac Surgery', inquiries: 80, conversions: 32, rate: 40 },
  { treatment: 'Orthopedics', inquiries: 120, conversions: 42, rate: 35 },
  { treatment: 'Oncology', inquiries: 60, conversions: 18, rate: 30 },
  { treatment: 'Neurology', inquiries: 70, conversions: 21, rate: 30 },
  { treatment: 'General Surgery', inquiries: 90, conversions: 27, rate: 30 },
]

const dropoffReasons = [
  { reason: 'Cost concerns', count: 85, percentage: 34 },
  { reason: 'Travel restrictions', count: 55, percentage: 22 },
  { reason: 'Chose local treatment', count: 45, percentage: 18 },
  { reason: 'Wait time too long', count: 35, percentage: 14 },
  { reason: 'Other', count: 30, percentage: 12 },
]

export default function ConversionFunnel() {
  const overallConversionRate = Math.round((funnelStages[funnelStages.length - 1].count / funnelStages[0].count) * 100)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Conversion Funnel</h1>
          <p className="text-muted-foreground">Analyze patient journey from inquiry to treatment</p>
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

      {/* Overall Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Inquiries</p>
                <p className="text-2xl font-bold">{funnelStages[0].count}</p>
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
                <p className="text-2xl font-bold">{funnelStages[funnelStages.length - 1].count}</p>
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
                <p className="text-sm text-muted-foreground">Avg. Days to Convert</p>
                <p className="text-2xl font-bold">18</p>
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
              const Icon = stage.icon
              const widthPercent = (stage.count / funnelStages[0].count) * 100
              const dropoff = index > 0 ? funnelStages[index - 1].count - stage.count : 0
              const dropoffPercent = index > 0 ? Math.round((dropoff / funnelStages[index - 1].count) * 100) : 0

              return (
                <div key={stage.stage}>
                  <div className="flex items-center gap-4 mb-2">
                    <div className="w-48 flex items-center gap-2">
                      <div className={`p-2 rounded-lg ${stage.color}/10`}>
                        <Icon className={`h-5 w-5 ${stage.color.replace('bg-', 'text-')}`} />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{stage.stage}</p>
                        <p className="text-xs text-muted-foreground">{stage.description}</p>
                      </div>
                    </div>
                    <div className="flex-1">
                      <div
                        className={`h-12 ${stage.color} rounded-lg flex items-center justify-end pr-4 transition-all`}
                        style={{ width: `${widthPercent}%` }}
                      >
                        <span className="text-white font-bold">{stage.count}</span>
                      </div>
                    </div>
                    <div className="w-24 text-right">
                      <p className="font-semibold">{Math.round(widthPercent)}%</p>
                      {index > 0 && (
                        <p className="text-xs text-destructive">-{dropoffPercent}% dropoff</p>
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

      {/* Conversion by Source & Treatment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Conversion by Source</CardTitle>
            <CardDescription>Performance of acquisition channels</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Source</TableHead>
                  <TableHead className="text-right">Inquiries</TableHead>
                  <TableHead className="text-right">Conversions</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {conversionBySource.map((item) => (
                  <TableRow key={item.source}>
                    <TableCell className="font-medium">{item.source}</TableCell>
                    <TableCell className="text-right">{item.inquiries}</TableCell>
                    <TableCell className="text-right">{item.conversions}</TableCell>
                    <TableCell className="text-right">
                      <Badge
                        className={
                          item.rate >= 30
                            ? 'bg-success/15 text-success'
                            : item.rate >= 25
                            ? 'bg-warning/15 text-warning'
                            : 'bg-destructive/15 text-destructive'
                        }
                      >
                        {item.rate}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Conversion by Treatment</CardTitle>
            <CardDescription>Performance by treatment type</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Treatment</TableHead>
                  <TableHead className="text-right">Inquiries</TableHead>
                  <TableHead className="text-right">Conversions</TableHead>
                  <TableHead className="text-right">Rate</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {conversionByTreatment.map((item) => (
                  <TableRow key={item.treatment}>
                    <TableCell className="font-medium">{item.treatment}</TableCell>
                    <TableCell className="text-right">{item.inquiries}</TableCell>
                    <TableCell className="text-right">{item.conversions}</TableCell>
                    <TableCell className="text-right">
                      <Badge
                        className={
                          item.rate >= 35
                            ? 'bg-success/15 text-success'
                            : item.rate >= 30
                            ? 'bg-warning/15 text-warning'
                            : 'bg-destructive/15 text-destructive'
                        }
                      >
                        {item.rate}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Dropoff Reasons */}
      <Card>
        <CardHeader>
          <CardTitle>Dropoff Analysis</CardTitle>
          <CardDescription>Why patients don't complete the journey</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {dropoffReasons.map((item, index) => (
              <Card key={index}>
                <CardContent className="pt-6 text-center">
                  <p className="text-3xl font-bold text-destructive">{item.count}</p>
                  <p className="text-sm font-medium mt-1">{item.reason}</p>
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
