import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import {
  Upload,
  Search,
  MessageSquare,
  Video,
  Calendar,
  Pill,
  FileHeart,
  Share2,
  Stethoscope,
  ArrowUpRight
} from 'lucide-react'

interface QuickAction {
  icon: React.ElementType
  label: string
  description: string
  href: string
  gradient: string
  shadowColor: string
  featured?: boolean
}

const actions: QuickAction[] = [
  {
    icon: Upload,
    label: 'Upload Record',
    description: 'Add medical documents',
    href: '/health-wallet/upload',
    gradient: 'from-primary via-primary to-secondary',
    shadowColor: 'shadow-primary/25',
    featured: true,
  },
  {
    icon: Search,
    label: 'Find Doctor',
    description: 'Search providers',
    href: '/find-care',
    gradient: 'from-secondary via-secondary to-accent',
    shadowColor: 'shadow-secondary/25',
  },
  {
    icon: MessageSquare,
    label: 'Message',
    description: 'Contact care team',
    href: '/messages',
    gradient: 'from-accent via-accent to-info',
    shadowColor: 'shadow-accent/25',
  },
  {
    icon: Video,
    label: 'Video Consult',
    description: 'Virtual appointment',
    href: '/video-consult',
    gradient: 'from-info via-info to-primary',
    shadowColor: 'shadow-info/25',
  },
  {
    icon: Calendar,
    label: 'Book Appointment',
    description: 'Schedule visit',
    href: '/find-care',
    gradient: 'from-purple-500 via-purple-500 to-purple-600',
    shadowColor: 'shadow-purple-500/25',
  },
  {
    icon: Pill,
    label: 'Medications',
    description: 'Track prescriptions',
    href: '/medications',
    gradient: 'from-rose-500 via-rose-500 to-rose-600',
    shadowColor: 'shadow-rose-500/25',
  },
  {
    icon: FileHeart,
    label: 'Health Wallet',
    description: 'View all records',
    href: '/health-wallet',
    gradient: 'from-emerald-500 via-emerald-500 to-emerald-600',
    shadowColor: 'shadow-emerald-500/25',
  },
  {
    icon: Share2,
    label: 'Share Records',
    description: 'Send to provider',
    href: '/health-wallet/share',
    gradient: 'from-amber-500 via-amber-500 to-amber-600',
    shadowColor: 'shadow-amber-500/25',
  },
]

export function QuickActions() {
  return (
    <div className="card-dashboard p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gradient-primary">
            <Stethoscope className="h-4 w-4 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Quick Actions</h2>
            <p className="text-xs text-muted-foreground">Fast access to key features</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {actions.map((action) => (
          <Link
            key={action.label}
            to={action.href}
            className={cn(
              'group relative flex flex-col items-center justify-center p-4 rounded-xl',
              'bg-card border border-border/50 hover:border-transparent',
              'transition-all duration-300 hover:-translate-y-1',
              `hover:shadow-lg hover:${action.shadowColor}`
            )}
          >
            {/* Gradient background on hover */}
            <div className={cn(
              'absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300',
              `bg-gradient-to-br ${action.gradient}`
            )} />

            {/* Content */}
            <div className="relative z-10 flex flex-col items-center">
              {/* Icon container */}
              <div className={cn(
                'p-3 rounded-xl mb-3 transition-all duration-300',
                `bg-gradient-to-br ${action.gradient}`,
                'shadow-sm group-hover:shadow-md group-hover:scale-110',
                'group-hover:bg-white/20'
              )}>
                <action.icon className="h-5 w-5 text-white" />
              </div>

              {/* Label */}
              <span className={cn(
                'font-semibold text-sm text-center transition-colors duration-300',
                'text-foreground group-hover:text-white'
              )}>
                {action.label}
              </span>

              {/* Description */}
              <span className={cn(
                'text-[10px] text-center mt-0.5 transition-colors duration-300',
                'text-muted-foreground group-hover:text-white/80'
              )}>
                {action.description}
              </span>
            </div>

            {/* Arrow indicator */}
            <ArrowUpRight className={cn(
              'absolute top-2 right-2 h-3 w-3 opacity-0 group-hover:opacity-100',
              'transition-all duration-300 text-white translate-x-1 -translate-y-1',
              'group-hover:translate-x-0 group-hover:translate-y-0'
            )} />

            {/* Featured badge */}
            {action.featured && (
              <div className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-primary text-[8px] font-bold text-white">
                NEW
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  )
}
