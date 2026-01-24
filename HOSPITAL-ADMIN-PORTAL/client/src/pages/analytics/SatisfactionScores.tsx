import { useState } from 'react'
import {
  Star,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  TrendingUp,
  Users,
  Award,
  Heart,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
import { cn, formatDate, getInitials } from '@/lib/utils'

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

// Mock satisfaction data
const overallScores = {
  nps: 72,
  satisfaction: 4.6,
  responseRate: 78,
  totalResponses: 124,
}

const satisfactionByCategory = [
  { category: 'Medical Care Quality', score: 4.8, responses: 120, trend: 5 },
  { category: 'Staff Friendliness', score: 4.7, responses: 118, trend: 3 },
  { category: 'Facility Cleanliness', score: 4.6, responses: 115, trend: 2 },
  { category: 'Communication', score: 4.5, responses: 112, trend: -1 },
  { category: 'Wait Times', score: 4.2, responses: 108, trend: -3 },
  { category: 'Value for Money', score: 4.4, responses: 105, trend: 4 },
]

const satisfactionByDoctor = [
  { doctor: 'Dr. Sarah Chen', specialty: 'Cardiology', score: 4.9, reviews: 24 },
  { doctor: 'Dr. James Wilson', specialty: 'Neurology', score: 4.8, reviews: 12 },
  { doctor: 'Dr. Emily Watson', specialty: 'Orthopedics', score: 4.7, reviews: 15 },
  { doctor: 'Dr. Michael Patel', specialty: 'Orthopedics', score: 4.7, reviews: 18 },
  { doctor: 'Dr. Amanda Foster', specialty: 'Oncology', score: 4.6, reviews: 9 },
]

const recentReviews = [
  {
    id: 1,
    patient: 'John S.',
    treatment: 'Cardiac Surgery',
    rating: 5,
    comment: 'Exceptional care from start to finish. Dr. Chen and her team were incredibly professional and caring.',
    date: '2024-01-22',
    sentiment: 'positive',
  },
  {
    id: 2,
    patient: 'Maria G.',
    treatment: 'Knee Replacement',
    rating: 4,
    comment: 'Great experience overall. The facility is modern and clean. Minor issue with wait times for follow-up.',
    date: '2024-01-20',
    sentiment: 'positive',
  },
  {
    id: 3,
    patient: 'Ahmed H.',
    treatment: 'Hip Replacement',
    rating: 5,
    comment: 'World-class treatment at a fraction of the cost back home. Highly recommend!',
    date: '2024-01-18',
    sentiment: 'positive',
  },
  {
    id: 4,
    patient: 'Sophie M.',
    treatment: 'Spinal Surgery',
    rating: 3,
    comment: 'Good medical care but communication could be improved. Had difficulty getting updates.',
    date: '2024-01-15',
    sentiment: 'neutral',
  },
]

const npsBreakdown = {
  promoters: 65,
  passives: 25,
  detractors: 10,
}

export default function SatisfactionScores() {
  const [dateRange, setDateRange] = useState('6months')
  const filters = getDateRange(dateRange)

  // TODO: Implement useSatisfactionScores hook in useAnalytics.ts
  // const { data: satisfactionData, isLoading, error } = useSatisfactionScores(filters)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Satisfaction Scores</h1>
          <p className="text-muted-foreground">Patient feedback and satisfaction metrics</p>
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

      {/* API Integration Notice */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>API Integration Pending</AlertTitle>
        <AlertDescription>
          The satisfaction scores API endpoint is not yet implemented. Please add a useSatisfactionScores hook
          to the useAnalytics.ts file and create the corresponding backend endpoint at /analytics/satisfaction.
          The data shown below is mock data for demonstration purposes.
        </AlertDescription>
      </Alert>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">NPS Score</p>
                <p className="text-2xl font-bold">{overallScores.nps}</p>
                <p className="text-xs text-success">Excellent</p>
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
                <p className="text-sm text-muted-foreground">Avg. Rating</p>
                <p className="text-2xl font-bold flex items-center gap-1">
                  {overallScores.satisfaction}
                  <Star className="h-5 w-5 text-warning fill-warning" />
                </p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <Star className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Response Rate</p>
                <p className="text-2xl font-bold">{overallScores.responseRate}%</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <MessageSquare className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Reviews</p>
                <p className="text-2xl font-bold">{overallScores.totalResponses}</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <Users className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* NPS Breakdown & Category Scores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* NPS Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Net Promoter Score Breakdown</CardTitle>
            <CardDescription>Promoters - Detractors = NPS</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-center">
              <div className="relative w-40 h-40">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-primary">{overallScores.nps}</p>
                    <p className="text-sm text-muted-foreground">NPS Score</p>
                  </div>
                </div>
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    className="text-muted"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="12"
                    strokeDasharray={`${(overallScores.nps + 100) / 2 * 4.4} 440`}
                    className="text-primary"
                  />
                </svg>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ThumbsUp className="h-4 w-4 text-success" />
                  <span>Promoters (9-10)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{npsBreakdown.promoters}%</span>
                  <div className="w-24">
                    <Progress value={npsBreakdown.promoters} className="h-2 bg-muted [&>div]:bg-success" />
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-warning" />
                  <span>Passives (7-8)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{npsBreakdown.passives}%</span>
                  <div className="w-24">
                    <Progress value={npsBreakdown.passives} className="h-2 bg-muted [&>div]:bg-warning" />
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ThumbsDown className="h-4 w-4 text-destructive" />
                  <span>Detractors (0-6)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{npsBreakdown.detractors}%</span>
                  <div className="w-24">
                    <Progress value={npsBreakdown.detractors} className="h-2 bg-muted [&>div]:bg-destructive" />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Category Scores */}
        <Card>
          <CardHeader>
            <CardTitle>Satisfaction by Category</CardTitle>
            <CardDescription>Scores across different aspects of care</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {satisfactionByCategory.map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">{item.category}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{item.score}</span>
                      <Star className="h-4 w-4 text-warning fill-warning" />
                      <Badge
                        className={cn(
                          'text-xs',
                          item.trend > 0
                            ? 'bg-success/15 text-success'
                            : item.trend < 0
                            ? 'bg-destructive/15 text-destructive'
                            : 'bg-muted text-muted-foreground'
                        )}
                      >
                        {item.trend > 0 ? '+' : ''}{item.trend}%
                      </Badge>
                    </div>
                  </div>
                  <Progress value={item.score * 20} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Doctor Ratings & Recent Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Doctor Ratings */}
        <Card>
          <CardHeader>
            <CardTitle>Doctor Ratings</CardTitle>
            <CardDescription>Satisfaction scores by physician</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Specialty</TableHead>
                  <TableHead className="text-right">Rating</TableHead>
                  <TableHead className="text-right">Reviews</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {satisfactionByDoctor.map((item) => (
                  <TableRow key={item.doctor}>
                    <TableCell className="font-medium">{item.doctor}</TableCell>
                    <TableCell className="text-muted-foreground">{item.specialty}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <span className="font-semibold">{item.score}</span>
                        <Star className="h-4 w-4 text-warning fill-warning" />
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{item.reviews}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Recent Reviews */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Reviews</CardTitle>
            <CardDescription>Latest patient feedback</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentReviews.map((review) => (
                <div key={review.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs">{getInitials(review.patient)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{review.patient}</p>
                        <p className="text-xs text-muted-foreground">{review.treatment}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={cn(
                            'h-4 w-4',
                            i < review.rating ? 'text-warning fill-warning' : 'text-muted'
                          )}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{review.comment}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-muted-foreground">{formatDate(review.date)}</span>
                    <Badge
                      className={cn(
                        review.sentiment === 'positive'
                          ? 'bg-success/15 text-success'
                          : review.sentiment === 'negative'
                          ? 'bg-destructive/15 text-destructive'
                          : 'bg-warning/15 text-warning'
                      )}
                    >
                      {review.sentiment}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
