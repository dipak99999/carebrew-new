import { cn } from '@/lib/utils'
import { Progress } from '@/components/ui/progress'
import { Activity, Heart, Droplets, Brain, Lightbulb } from 'lucide-react'

interface HealthScoreProps {
  score: number
  breakdown: {
    vitals: number
    labs: number
    imaging: number
    lifestyle: number
  }
  recommendation?: string
}

export function HealthScore({ score, breakdown, recommendation }: HealthScoreProps) {
  const getScoreColor = (value: number) => {
    if (value >= 80) return 'text-success'
    if (value >= 60) return 'text-primary'
    if (value >= 40) return 'text-warning'
    return 'text-destructive'
  }

  const getScoreLabel = (value: number) => {
    if (value >= 80) return 'Excellent'
    if (value >= 60) return 'Good'
    if (value >= 40) return 'Fair'
    return 'Needs Attention'
  }

  const categories = [
    { label: 'Vitals', value: breakdown.vitals, icon: Heart },
    { label: 'Labs', value: breakdown.labs, icon: Droplets },
    { label: 'Imaging', value: breakdown.imaging, icon: Brain },
    { label: 'Lifestyle', value: breakdown.lifestyle, icon: Activity },
  ]

  return (
    <div className="card-dashboard p-6">
      <h2 className="text-lg font-semibold mb-4">Health Score</h2>

      {/* Main Score Circle */}
      <div className="flex items-center justify-center mb-6">
        <div className="relative">
          <svg className="w-32 h-32 transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-muted"
            />
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${(score / 100) * 352} 352`}
              strokeLinecap="round"
              className={getScoreColor(score)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={cn('text-3xl font-bold', getScoreColor(score))}>
              {score}
            </span>
            <span className="text-xs text-muted-foreground">/100</span>
          </div>
        </div>
      </div>

      <p className={cn('text-center font-medium mb-4', getScoreColor(score))}>
        {getScoreLabel(score)}
      </p>

      {/* Breakdown */}
      <div className="space-y-3">
        {categories.map((category) => (
          <div key={category.label} className="flex items-center gap-3">
            <div className="p-1.5 rounded-md bg-muted">
              <category.icon className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <span className="text-sm text-muted-foreground w-16">{category.label}</span>
            <div className="flex-1">
              <Progress value={category.value} className="h-2" />
            </div>
            <span className="text-sm font-medium w-10 text-right">{category.value}%</span>
          </div>
        ))}
      </div>

      {/* Recommendation */}
      {recommendation && (
        <div className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/10">
          <div className="flex items-start gap-2">
            <Lightbulb className="h-4 w-4 text-primary mt-0.5" />
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Tip:</span> {recommendation}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
