import { Link } from 'react-router-dom'
import { cn, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  ChevronRight,
  FileText,
  MessageSquare,
  Calendar,
  CreditCard,
  CheckCircle,
  AlertCircle,
  Upload,
  Share2,
  UserCheck
} from 'lucide-react'

type ActivityType =
  | 'document_shared'
  | 'document_uploaded'
  | 'message_received'
  | 'appointment_scheduled'
  | 'payment_made'
  | 'claim_approved'
  | 'claim_pending'
  | 'provider_verified'

interface Activity {
  id: string
  type: ActivityType
  title: string
  description: string
  timestamp: string
  link?: string
}

const activityConfig: Record<ActivityType, { icon: React.ElementType; color: string }> = {
  document_shared: { icon: Share2, color: 'text-primary bg-primary/10' },
  document_uploaded: { icon: Upload, color: 'text-secondary bg-secondary/10' },
  message_received: { icon: MessageSquare, color: 'text-accent bg-accent/10' },
  appointment_scheduled: { icon: Calendar, color: 'text-info bg-info/10' },
  payment_made: { icon: CreditCard, color: 'text-success bg-success/10' },
  claim_approved: { icon: CheckCircle, color: 'text-success bg-success/10' },
  claim_pending: { icon: AlertCircle, color: 'text-warning bg-warning/10' },
  provider_verified: { icon: UserCheck, color: 'text-primary bg-primary/10' },
}

interface RecentActivityProps {
  activities: Activity[]
}

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <div className="card-dashboard p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Recent Activity</h2>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/notifications" className="text-primary">
            View All <ChevronRight className="h-4 w-4 ml-1" />
          </Link>
        </Button>
      </div>

      <div className="space-y-3">
        {activities.map((activity) => {
          const config = activityConfig[activity.type]
          const Icon = config.icon

          return (
            <div
              key={activity.id}
              className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
            >
              <div className={cn('p-2 rounded-lg', config.color)}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{activity.title}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {activity.description}
                </p>
              </div>
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {getRelativeTime(activity.timestamp)}
              </span>
            </div>
          )
        })}
      </div>

      {activities.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <p>No recent activity</p>
        </div>
      )}
    </div>
  )
}
