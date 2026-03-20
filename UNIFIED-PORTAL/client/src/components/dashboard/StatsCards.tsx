import { cn } from '@/lib/utils'
import { Calendar, FolderHeart, MessageSquare, Activity } from 'lucide-react'

interface StatCardProps {
  icon: React.ElementType
  label: string
  value: string | number
  subtext: string
  color: 'primary' | 'secondary' | 'accent' | 'info'
}

const colorVariants = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/10 text-secondary',
  accent: 'bg-accent/10 text-accent',
  info: 'bg-info/10 text-info',
}

function StatCard({ icon: Icon, label, value, subtext, color }: StatCardProps) {
  return (
    <div className="card-stats group">
      <div className="flex items-start justify-between">
        <div className={cn('p-3 rounded-xl', colorVariants[color])}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
      <div className="mt-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold mt-1">{value}</p>
        <p className="text-xs text-muted-foreground mt-1">{subtext}</p>
      </div>
    </div>
  )
}

interface StatsCardsProps {
  stats: {
    nextAppointment: string
    totalRecords: number
    unreadMessages: number
    healthScore: number
  }
}

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        icon={Calendar}
        label="Next Appointment"
        value={stats.nextAppointment}
        subtext="Tomorrow, 10:00 AM"
        color="primary"
      />
      <StatCard
        icon={FolderHeart}
        label="Medical Records"
        value={stats.totalRecords}
        subtext="documents uploaded"
        color="secondary"
      />
      <StatCard
        icon={MessageSquare}
        label="Messages"
        value={stats.unreadMessages}
        subtext="unread messages"
        color="accent"
      />
      <StatCard
        icon={Activity}
        label="Health Score"
        value={`${stats.healthScore}/100`}
        subtext="Good health status"
        color="info"
      />
    </div>
  )
}
