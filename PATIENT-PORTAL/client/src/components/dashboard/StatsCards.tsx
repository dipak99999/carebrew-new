import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import {
  Calendar,
  FolderHeart,
  MessageSquare,
  Activity,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Pill,
  FileCheck
} from 'lucide-react'

interface StatCardProps {
  icon: React.ElementType
  label: string
  value: string | number
  subtext: string
  trend?: {
    value: number
    isPositive: boolean
  }
  href?: string
  color: 'primary' | 'secondary' | 'accent' | 'info' | 'success' | 'warning'
}

const colorVariants = {
  primary: {
    icon: 'bg-gradient-to-br from-primary/20 to-primary/10 text-primary',
    border: 'group-hover:border-primary/30',
    glow: 'group-hover:shadow-[0_0_20px_hsl(var(--primary)/0.15)]'
  },
  secondary: {
    icon: 'bg-gradient-to-br from-secondary/20 to-secondary/10 text-secondary',
    border: 'group-hover:border-secondary/30',
    glow: 'group-hover:shadow-[0_0_20px_hsl(var(--secondary)/0.15)]'
  },
  accent: {
    icon: 'bg-gradient-to-br from-accent/20 to-accent/10 text-accent',
    border: 'group-hover:border-accent/30',
    glow: 'group-hover:shadow-[0_0_20px_hsl(var(--accent)/0.15)]'
  },
  info: {
    icon: 'bg-gradient-to-br from-info/20 to-info/10 text-info',
    border: 'group-hover:border-info/30',
    glow: 'group-hover:shadow-[0_0_20px_hsl(var(--info)/0.15)]'
  },
  success: {
    icon: 'bg-gradient-to-br from-success/20 to-success/10 text-success',
    border: 'group-hover:border-success/30',
    glow: 'group-hover:shadow-[0_0_20px_hsl(var(--success)/0.15)]'
  },
  warning: {
    icon: 'bg-gradient-to-br from-warning/20 to-warning/10 text-warning',
    border: 'group-hover:border-warning/30',
    glow: 'group-hover:shadow-[0_0_20px_hsl(var(--warning)/0.15)]'
  }
}

function StatCard({ icon: Icon, label, value, subtext, trend, href, color }: StatCardProps) {
  const colorConfig = colorVariants[color]

  const CardWrapper = ({ children }: { children: React.ReactNode }) => {
    if (href) {
      return (
        <Link to={href} className="block">
          {children}
        </Link>
      )
    }
    return <>{children}</>
  }

  return (
    <CardWrapper>
      <div className={cn(
        'card-stats group relative overflow-hidden cursor-pointer',
        colorConfig.border,
        colorConfig.glow,
        'transition-all duration-300'
      )}>
        {/* Decorative gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary/3 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div className={cn('p-3 rounded-xl', colorConfig.icon)}>
              <Icon className="h-6 w-6" />
            </div>
            {trend && (
              <div className={cn(
                'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
                trend.isPositive
                  ? 'bg-success/10 text-success'
                  : 'bg-destructive/10 text-destructive'
              )}>
                {trend.isPositive ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {trend.value}%
              </div>
            )}
          </div>

          <div className="mt-4">
            <p className="text-sm text-muted-foreground font-medium">{label}</p>
            <p className="text-2xl font-bold mt-1 tracking-tight">{value}</p>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-muted-foreground">{subtext}</p>
              {href && (
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              )}
            </div>
          </div>
        </div>
      </div>
    </CardWrapper>
  )
}

interface StatsCardsProps {
  stats: {
    nextAppointment: string
    nextAppointmentTime?: string
    totalRecords: number
    recordsTrend?: number
    unreadMessages: number
    healthScore: number
    healthScoreTrend?: number
    activeMedications?: number
    pendingTasks?: number
  }
}

export function StatsCards({ stats }: StatsCardsProps) {
  const healthScoreLabel = stats.healthScore >= 80 ? 'Excellent' :
    stats.healthScore >= 60 ? 'Good' :
    stats.healthScore >= 40 ? 'Fair' : 'Needs Care'

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        icon={Calendar}
        label="Next Appointment"
        value={stats.nextAppointment || 'None scheduled'}
        subtext={stats.nextAppointmentTime || 'Schedule a visit'}
        color="primary"
        href="/follow-up"
      />
      <StatCard
        icon={FolderHeart}
        label="Medical Records"
        value={stats.totalRecords}
        subtext="documents in wallet"
        trend={stats.recordsTrend ? {
          value: stats.recordsTrend,
          isPositive: stats.recordsTrend > 0
        } : undefined}
        color="secondary"
        href="/health-wallet"
      />
      <StatCard
        icon={MessageSquare}
        label="Messages"
        value={stats.unreadMessages}
        subtext={stats.unreadMessages === 1 ? 'unread message' : 'unread messages'}
        color="accent"
        href="/messages"
      />
      <StatCard
        icon={Activity}
        label="Health Score"
        value={`${stats.healthScore}/100`}
        subtext={healthScoreLabel}
        trend={stats.healthScoreTrend ? {
          value: Math.abs(stats.healthScoreTrend),
          isPositive: stats.healthScoreTrend > 0
        } : undefined}
        color="info"
        href="/health-wallet"
      />
    </div>
  )
}

interface ExtendedStatsCardsProps extends StatsCardsProps {
  showExtended?: boolean
}

export function ExtendedStatsCards({ stats, showExtended = false }: ExtendedStatsCardsProps) {
  if (!showExtended) {
    return <StatsCards stats={stats} />
  }

  const healthScoreLabel = stats.healthScore >= 80 ? 'Excellent' :
    stats.healthScore >= 60 ? 'Good' :
    stats.healthScore >= 40 ? 'Fair' : 'Needs Care'

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      <StatCard
        icon={Calendar}
        label="Next Appointment"
        value={stats.nextAppointment || 'None'}
        subtext={stats.nextAppointmentTime || 'Schedule visit'}
        color="primary"
        href="/follow-up"
      />
      <StatCard
        icon={FolderHeart}
        label="Medical Records"
        value={stats.totalRecords}
        subtext="in wallet"
        color="secondary"
        href="/health-wallet"
      />
      <StatCard
        icon={MessageSquare}
        label="Messages"
        value={stats.unreadMessages}
        subtext="unread"
        color="accent"
        href="/messages"
      />
      <StatCard
        icon={Activity}
        label="Health Score"
        value={stats.healthScore}
        subtext={healthScoreLabel}
        color="info"
        href="/health-wallet"
      />
      <StatCard
        icon={Pill}
        label="Medications"
        value={stats.activeMedications || 0}
        subtext="active"
        color="warning"
        href="/medications"
      />
      <StatCard
        icon={FileCheck}
        label="Pending Tasks"
        value={stats.pendingTasks || 0}
        subtext="to complete"
        color="success"
        href="/notifications"
      />
    </div>
  )
}
