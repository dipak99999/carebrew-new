import { useState } from 'react'
import { usePatientAnalytics, useCountryDistribution } from "@/hooks/useAnalytics";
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
import {
  Users,
  TrendingUp,
  TrendingDown,
  Globe,
  Activity,
  Calendar,
  ArrowUpRight,
  Filter,
} from 'lucide-react'

// Types
interface PatientSourceCountry {
  country: string
  code: string
  patients: number
  percentage: number
  trend: 'up' | 'down' | 'stable'
  trendValue: number
}

interface ProcedureDistribution {
  name: string
  count: number
  percentage: number
  color: string
  avgValue: number
}

interface MonthlyPatientData {
  month: string
  inquiries: number
  consultations: number
  treatments: number
  conversions: number
}

interface ConversionMetric {
  stage: string
  count: number
  rate: number
  color: string
}

// Mock data
const patientSourceCountries: PatientSourceCountry[] = [
  { country: 'United States', code: 'US', patients: 487, percentage: 17.1, trend: 'up', trendValue: 12.3 },
  { country: 'United Kingdom', code: 'GB', patients: 423, percentage: 14.9, trend: 'up', trendValue: 8.7 },
  { country: 'Germany', code: 'DE', patients: 356, percentage: 12.5, trend: 'stable', trendValue: 0.2 },
  { country: 'Canada', code: 'CA', patients: 298, percentage: 10.5, trend: 'up', trendValue: 5.4 },
  { country: 'Australia', code: 'AU', patients: 267, percentage: 9.4, trend: 'down', trendValue: -3.2 },
  { country: 'France', code: 'FR', patients: 234, percentage: 8.2, trend: 'up', trendValue: 15.6 },
  { country: 'Netherlands', code: 'NL', patients: 189, percentage: 6.6, trend: 'up', trendValue: 7.8 },
  { country: 'Sweden', code: 'SE', patients: 156, percentage: 5.5, trend: 'stable', trendValue: 1.1 },
  { country: 'Ireland', code: 'IE', patients: 134, percentage: 4.7, trend: 'up', trendValue: 22.4 },
  { country: 'Others', code: 'OT', patients: 303, percentage: 10.6, trend: 'up', trendValue: 4.5 },
]

const procedureDistributions: ProcedureDistribution[] = [
  { name: 'Cardiac Surgery', count: 342, percentage: 12.0, color: 'bg-red-500', avgValue: 45000 },
  { name: 'Orthopedic Surgery', count: 487, percentage: 17.1, color: 'bg-blue-500', avgValue: 28000 },
  { name: 'Cosmetic Surgery', count: 534, percentage: 18.8, color: 'bg-pink-500', avgValue: 12000 },
  { name: 'Oncology Treatment', count: 298, percentage: 10.5, color: 'bg-purple-500', avgValue: 65000 },
  { name: 'Fertility Treatment', count: 423, percentage: 14.9, color: 'bg-amber-500', avgValue: 18000 },
  { name: 'Dental Procedures', count: 312, percentage: 11.0, color: 'bg-cyan-500', avgValue: 8500 },
  { name: 'Eye Surgery', count: 245, percentage: 8.6, color: 'bg-emerald-500', avgValue: 6500 },
  { name: 'Other Procedures', count: 206, percentage: 7.2, color: 'bg-gray-500', avgValue: 15000 },
]

const monthlyPatientData: MonthlyPatientData[] = [
  { month: 'Jan', inquiries: 312, consultations: 198, treatments: 87, conversions: 27.9 },
  { month: 'Feb', inquiries: 287, consultations: 176, treatments: 82, conversions: 28.6 },
  { month: 'Mar', inquiries: 345, consultations: 223, treatments: 102, conversions: 29.6 },
  { month: 'Apr', inquiries: 398, consultations: 267, treatments: 118, conversions: 29.6 },
  { month: 'May', inquiries: 423, consultations: 289, treatments: 134, conversions: 31.7 },
  { month: 'Jun', inquiries: 456, consultations: 312, treatments: 147, conversions: 32.2 },
  { month: 'Jul', inquiries: 478, consultations: 334, treatments: 156, conversions: 32.6 },
  { month: 'Aug', inquiries: 512, consultations: 356, treatments: 168, conversions: 32.8 },
  { month: 'Sep', inquiries: 489, consultations: 345, treatments: 162, conversions: 33.1 },
  { month: 'Oct', inquiries: 534, consultations: 378, treatments: 182, conversions: 34.1 },
  { month: 'Nov', inquiries: 567, consultations: 398, treatments: 194, conversions: 34.2 },
  { month: 'Dec', inquiries: 598, consultations: 423, treatments: 212, conversions: 35.5 },
]

const conversionFunnel: ConversionMetric[] = [
  { stage: 'Inquiries', count: 5399, rate: 100, color: 'bg-blue-500' },
  { stage: 'Consultations Scheduled', count: 3699, rate: 68.5, color: 'bg-indigo-500' },
  { stage: 'Consultations Completed', count: 2834, rate: 52.5, color: 'bg-violet-500' },
  { stage: 'Treatment Approved', count: 1944, rate: 36.0, color: 'bg-purple-500' },
  { stage: 'Treatment Completed', count: 1744, rate: 32.3, color: 'bg-emerald-500' },
]

const summaryMetrics = [
  { label: 'Total Patients', value: '2,847', change: 12.5, trend: 'up' as const },
  { label: 'New This Month', value: '312', change: 8.3, trend: 'up' as const },
  { label: 'Avg. Conversion Rate', value: '34.2%', change: 2.1, trend: 'up' as const },
  { label: 'Repeat Patients', value: '18.7%', change: -1.2, trend: 'down' as const },
]

export default function PatientAnalytics() {
  const [dateRange, setDateRange] = useState('12months')

  const maxPatients = Math.max(...monthlyPatientData.map((m) => m.inquiries))

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Patient Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Track patient volumes, sources, and procedure distributions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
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
              <SelectItem value="custom">Custom range</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {summaryMetrics.map((metric) => (
          <Card key={metric.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {metric.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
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
                  {metric.change > 0 ? '+' : ''}
                  {metric.change}%
                </span>
                <span className="text-sm text-muted-foreground">vs last period</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Patient Volume Trends */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-muted-foreground" />
                Patient Volume Trends
              </CardTitle>
              <CardDescription>
                Monthly breakdown of inquiries, consultations, and treatments
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-blue-500" />
                <span className="text-muted-foreground">Inquiries</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-violet-500" />
                <span className="text-muted-foreground">Consultations</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-emerald-500" />
                <span className="text-muted-foreground">Treatments</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between gap-2 h-64">
            {monthlyPatientData.map((item) => (
              <div
                key={item.month}
                className="flex-1 flex flex-col items-center gap-2"
              >
                <div className="w-full flex gap-0.5 items-end h-52">
                  <div
                    className="flex-1 bg-blue-500/80 rounded-t-sm transition-all hover:bg-blue-500"
                    style={{ height: `${(item.inquiries / maxPatients) * 100}%` }}
                    title={`${item.inquiries} inquiries`}
                  />
                  <div
                    className="flex-1 bg-violet-500/80 rounded-t-sm transition-all hover:bg-violet-500"
                    style={{ height: `${(item.consultations / maxPatients) * 100}%` }}
                    title={`${item.consultations} consultations`}
                  />
                  <div
                    className="flex-1 bg-emerald-500/80 rounded-t-sm transition-all hover:bg-emerald-500"
                    style={{ height: `${(item.treatments / maxPatients) * 100}%` }}
                    title={`${item.treatments} treatments`}
                  />
                </div>
                <span className="text-xs text-muted-foreground">{item.month}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Patient Source Countries */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5 text-muted-foreground" />
                  Patient Source Countries
                </CardTitle>
                <CardDescription>
                  Geographic distribution of patients
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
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
                {patientSourceCountries.map((country) => (
                  <TableRow key={country.code}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{getFlagEmoji(country.code)}</span>
                        {country.country}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{country.patients.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{ width: `${country.percentage}%` }}
                          />
                        </div>
                        <span className="text-sm w-12">{country.percentage}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {country.trend === 'up' ? (
                          <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                        ) : country.trend === 'down' ? (
                          <TrendingDown className="h-4 w-4 text-red-500" />
                        ) : (
                          <span className="h-4 w-4 text-gray-400">-</span>
                        )}
                        <span
                          className={`text-sm ${
                            country.trend === 'up'
                              ? 'text-emerald-500'
                              : country.trend === 'down'
                              ? 'text-red-500'
                              : 'text-muted-foreground'
                          }`}
                        >
                          {country.trendValue > 0 ? '+' : ''}
                          {country.trendValue}%
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Procedures Distribution */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-muted-foreground" />
                Procedures Distribution
              </CardTitle>
              <CardDescription>
                Breakdown of procedures by type
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {procedureDistributions.map((procedure) => (
                <div key={procedure.name} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className={`h-3 w-3 rounded-full ${procedure.color}`} />
                      <span className="font-medium">{procedure.name}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-muted-foreground">{procedure.count}</span>
                      <Badge variant="secondary" className="font-mono">
                        {procedure.percentage}%
                      </Badge>
                    </div>
                  </div>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full ${procedure.color} rounded-full transition-all`}
                      style={{ width: `${procedure.percentage}%` }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Avg. case value: ${procedure.avgValue.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Conversion Funnel */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              Conversion Funnel
            </CardTitle>
            <CardDescription>
              Patient journey from inquiry to treatment completion
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {conversionFunnel.map((stage, index) => (
              <div key={stage.stage} className="flex items-center gap-4">
                <div className="w-48 text-sm font-medium">{stage.stage}</div>
                <div className="flex-1">
                  <div className="h-10 bg-muted rounded-lg overflow-hidden relative">
                    <div
                      className={`h-full ${stage.color} rounded-lg transition-all flex items-center justify-end pr-4`}
                      style={{ width: `${stage.rate}%` }}
                    >
                      <span className="text-white text-sm font-medium">
                        {stage.count.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="w-20 text-right">
                  <span className="text-lg font-bold">{stage.rate}%</span>
                </div>
                {index > 0 && (
                  <div className="w-24 text-right">
                    <Badge variant={index === conversionFunnel.length - 1 ? 'success' : 'secondary'}>
                      {Math.round((stage.count / conversionFunnel[index - 1].count) * 100)}% of prev
                    </Badge>
                  </div>
                )}
                {index === 0 && <div className="w-24" />}
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Overall Conversion Rate (Inquiry to Treatment)</span>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">32.3%</span>
                <Badge variant="success">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +2.1% vs last period
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Helper function to get flag emoji from country code
function getFlagEmoji(countryCode: string): string {
  if (countryCode === 'OT') return '🌍'
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0))
  return String.fromCodePoint(...codePoints)
}
