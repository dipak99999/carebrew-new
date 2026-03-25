import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Link } from 'react-router-dom'
import {
  Activity,
  Heart,
  Droplets,
  Brain,
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronRight,
  Shield,
  Zap,
  Target
} from 'lucide-react'

interface HealthScoreProps {
  score: number
  previousScore?: number
  breakdown: {
    vitals: number
    labs: number
    imaging: number
    lifestyle: number
  }
  previousBreakdown?: {
    vitals: number
    labs: number
    imaging: number
    lifestyle: number
  }
  recommendation?: string
  lastUpdated?: string
}

export function HealthScore({
  score,
  previousScore,
  breakdown,
  previousBreakdown,
  recommendation,
  lastUpdated
}: HealthScoreProps) {
  const getScoreColor = (value: number) => {
    if (value >= 80) return 'text-success'
    if (value >= 60) return 'text-primary'
    if (value >= 40) return 'text-warning'
    return 'text-destructive'
  }

  const getScoreBgColor = (value: number) => {
    if (value >= 80) return 'bg-success'
    if (value >= 60) return 'bg-primary'
    if (value >= 40) return 'bg-warning'
    return 'bg-destructive'
  }

  const getScoreLabel = (value: number) => {
    if (value >= 80) return 'Excellent'
    if (value >= 60) return 'Good'
    if (value >= 40) return 'Fair'
    return 'Needs Attention'
  }

  const getScoreDescription = (value: number) => {
    if (value >= 80) return 'Keep up the great work!'
    if (value >= 60) return 'You\'re on the right track'
    if (value >= 40) return 'Some areas need attention'
    return 'Schedule a checkup soon'
  }

  // Calculate trend
  const scoreDiff = previousScore ? score - previousScore : 0
  const TrendIcon = scoreDiff > 0 ? TrendingUp : scoreDiff < 0 ? TrendingDown : Minus
  const trendColor = scoreDiff > 0 ? 'text-success' : scoreDiff < 0 ? 'text-destructive' : 'text-muted-foreground'

  const categories = [
    {
      label: 'Vitals',
      key: 'vitals' as const,
      value: breakdown.vitals,
      icon: Heart,
      color: 'text-rose-500',
      bgColor: 'bg-rose-500',
      lightBg: 'bg-rose-50 dark:bg-rose-950/30',
      description: 'Blood pressure, heart rate'
    },
    {
      label: 'Lab Results',
      key: 'labs' as const,
      value: breakdown.labs,
      icon: Droplets,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500',
      lightBg: 'bg-blue-50 dark:bg-blue-950/30',
      description: 'Blood tests, urine tests'
    },
    {
      label: 'Imaging',
      key: 'imaging' as const,
      value: breakdown.imaging,
      icon: Brain,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500',
      lightBg: 'bg-purple-50 dark:bg-purple-950/30',
      description: 'X-rays, MRI, CT scans'
    },
    {
      label: 'Lifestyle',
      key: 'lifestyle' as const,
      value: breakdown.lifestyle,
      icon: Activity,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500',
      lightBg: 'bg-emerald-50 dark:bg-emerald-950/30',
      description: 'Diet, exercise, sleep'
    },
  ]

  // Calculate stroke dasharray for the SVG circle
  const circumference = 2 * Math.PI * 52 // radius = 52
  const strokeDasharray = (score / 100) * circumference

  return (
    <div className="card-dashboard p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/10">
            <Shield className="h-4 w-4 text-primary" />
          </div>
          <h2 className="text-lg font-semibold">Health Score</h2>
        </div>
        {lastUpdated && (
          <span className="text-xs text-muted-foreground">Updated {lastUpdated}</span>
        )}
      </div>

      {/* Main Score Display */}
      <div className="flex flex-col items-center mb-6">
        <div className="relative mb-4">
          {/* Background glow effect */}
          <div className={cn(
            'absolute inset-0 rounded-full blur-xl opacity-20',
            getScoreBgColor(score)
          )} />

          <svg className="w-36 h-36 transform -rotate-90 relative">
            {/* Background circle */}
            <circle
              cx="72"
              cy="72"
              r="52"
              stroke="currentColor"
              strokeWidth="10"
              fill="none"
              className="text-muted/30"
            />
            {/* Animated progress circle */}
            <circle
              cx="72"
              cy="72"
              r="52"
              stroke="url(#scoreGradient)"
              strokeWidth="10"
              fill="none"
              strokeDasharray={`${strokeDasharray} ${circumference}`}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
              style={{
                filter: 'drop-shadow(0 0 6px hsl(var(--primary) / 0.4))'
              }}
            />
            {/* Gradient definition */}
            <defs>
              <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="hsl(var(--primary))" />
                <stop offset="50%" stopColor="hsl(var(--secondary))" />
                <stop offset="100%" stopColor="hsl(var(--accent))" />
              </linearGradient>
            </defs>
          </svg>

          {/* Score number in center */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={cn('text-4xl font-bold tracking-tight', getScoreColor(score))}>
              {score}
            </span>
            <span className="text-xs text-muted-foreground font-medium">out of 100</span>
          </div>
        </div>

        {/* Score label and trend */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className={cn('text-lg font-semibold', getScoreColor(score))}>
              {getScoreLabel(score)}
            </span>
            {previousScore !== undefined && scoreDiff !== 0 && (
              <span className={cn('flex items-center text-sm font-medium', trendColor)}>
                <TrendIcon className="h-4 w-4" />
                {Math.abs(scoreDiff)}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {getScoreDescription(score)}
          </p>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="space-y-3 mb-5">
        {categories.map((category) => {
          const prevValue = previousBreakdown?.[category.key]
          const diff = prevValue ? category.value - prevValue : 0
          const CategoryTrendIcon = diff > 0 ? TrendingUp : diff < 0 ? TrendingDown : null

          return (
            <div key={category.label} className={cn('p-3 rounded-xl', category.lightBg)}>
              <div className="flex items-center gap-3">
                <div className={cn('p-2 rounded-lg', category.color.replace('text-', 'bg-').replace('500', '100'))}>
                  <category.icon className={cn('h-4 w-4', category.color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{category.label}</span>
                    <div className="flex items-center gap-1.5">
                      <span className={cn('text-sm font-bold', category.color)}>
                        {category.value}%
                      </span>
                      {CategoryTrendIcon && (
                        <CategoryTrendIcon
                          className={cn(
                            'h-3 w-3',
                            diff > 0 ? 'text-success' : 'text-destructive'
                          )}
                        />
                      )}
                    </div>
                  </div>
                  <div className="relative h-1.5 rounded-full bg-muted/50 overflow-hidden">
                    <div
                      className={cn(
                        'absolute inset-y-0 left-0 rounded-full transition-all duration-700 ease-out',
                        category.bgColor
                      )}
                      style={{ width: `${category.value}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{category.description}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* AI Recommendation */}
      {recommendation && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-primary/5 via-secondary/5 to-accent/5 border border-primary/10">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 p-2 rounded-lg bg-gradient-primary">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">
                AI Health Insight
              </p>
              <p className="text-sm text-foreground leading-relaxed">
                {recommendation}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Action Button */}
      <div className="mt-4">
        <Button variant="outline" size="sm" className="w-full group" asChild>
          <Link to="/health-wallet">
            <Target className="h-4 w-4 mr-2" />
            View Detailed Analysis
            <ChevronRight className="h-4 w-4 ml-auto group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </Button>
      </div>
    </div>
  )
}
