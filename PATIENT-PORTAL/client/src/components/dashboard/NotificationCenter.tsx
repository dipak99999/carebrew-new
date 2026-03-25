import { Link } from 'react-router-dom'
import { cn, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Bell,
  Calendar,
  Pill,
  FileText,
  MessageSquare,
  CheckCircle2,
  Clock,
  ChevronRight,
  Stethoscope,
  CreditCard,
  Shield,
  Heart,
  X
} from 'lucide-react'

export type NotificationType =
  | 'appointment_reminder'
  | 'medication_reminder'
  | 'document_request'
  | 'message_received'
  | 'lab_results'
  | 'payment_due'
  | 'follow_up_needed'
  | 'health_alert'
  | 'prescription_ready'
  | 'insurance_update'

export interface Notification {
  id: string
  type: NotificationType
  title: string
  description: string
  timestamp: string
  isRead: boolean
  priority: 'low' | 'medium' | 'high' | 'urgent'
  actionUrl?: string
  actionLabel?: string
  metadata?: Record<string, any>
}

const notificationConfig: Record<NotificationType, {
  icon: React.ElementType
  color: string
  bgColor: string
  borderColor: string
}> = {
  appointment_reminder: {
    icon: Calendar,
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-950/40',
    borderColor: 'border-blue-200 dark:border-blue-800'
  },
  medication_reminder: {
    icon: Pill,
    color: 'text-purple-600 dark:text-purple-400',
    bgColor: 'bg-purple-50 dark:bg-purple-950/40',
    borderColor: 'border-purple-200 dark:border-purple-800'
  },
  document_request: {
    icon: FileText,
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-50 dark:bg-amber-950/40',
    borderColor: 'border-amber-200 dark:border-amber-800'
  },
  message_received: {
    icon: MessageSquare,
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-50 dark:bg-green-950/40',
    borderColor: 'border-green-200 dark:border-green-800'
  },
  lab_results: {
    icon: Stethoscope,
    color: 'text-teal-600 dark:text-teal-400',
    bgColor: 'bg-teal-50 dark:bg-teal-950/40',
    borderColor: 'border-teal-200 dark:border-teal-800'
  },
  payment_due: {
    icon: CreditCard,
    color: 'text-orange-600 dark:text-orange-400',
    bgColor: 'bg-orange-50 dark:bg-orange-950/40',
    borderColor: 'border-orange-200 dark:border-orange-800'
  },
  follow_up_needed: {
    icon: Clock,
    color: 'text-indigo-600 dark:text-indigo-400',
    bgColor: 'bg-indigo-50 dark:bg-indigo-950/40',
    borderColor: 'border-indigo-200 dark:border-indigo-800'
  },
  health_alert: {
    icon: Heart,
    color: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-50 dark:bg-red-950/40',
    borderColor: 'border-red-200 dark:border-red-800'
  },
  prescription_ready: {
    icon: CheckCircle2,
    color: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/40',
    borderColor: 'border-emerald-200 dark:border-emerald-800'
  },
  insurance_update: {
    icon: Shield,
    color: 'text-cyan-600 dark:text-cyan-400',
    bgColor: 'bg-cyan-50 dark:bg-cyan-950/40',
    borderColor: 'border-cyan-200 dark:border-cyan-800'
  }
}

const priorityConfig = {
  urgent: {
    label: 'Urgent',
    color: 'bg-red-500 text-white',
    dot: 'bg-red-500'
  },
  high: {
    label: 'High',
    color: 'bg-orange-500 text-white',
    dot: 'bg-orange-500'
  },
  medium: {
    label: 'Medium',
    color: 'bg-amber-500 text-white',
    dot: 'bg-amber-500'
  },
  low: {
    label: 'Low',
    color: 'bg-slate-400 text-white',
    dot: 'bg-slate-400'
  }
}

interface NotificationCenterProps {
  notifications: Notification[]
  onMarkAsRead?: (id: string) => void
  onDismiss?: (id: string) => void
  maxVisible?: number
}

export function NotificationCenter({
  notifications,
  onMarkAsRead,
  onDismiss,
  maxVisible = 5
}: NotificationCenterProps) {
  const unreadCount = notifications.filter(n => !n.isRead).length
  const urgentCount = notifications.filter(n => n.priority === 'urgent' && !n.isRead).length
  const visibleNotifications = notifications.slice(0, maxVisible)

  return (
    <div className="card-dashboard overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="p-2 rounded-lg bg-primary/10">
                <Bell className="h-5 w-5 text-primary" />
              </div>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center font-bold animate-pulse">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </div>
            <div>
              <h2 className="text-lg font-semibold">Notifications</h2>
              <p className="text-xs text-muted-foreground">
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
                {urgentCount > 0 && (
                  <span className="text-destructive font-medium ml-1">
                    ({urgentCount} urgent)
                  </span>
                )}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/notifications" className="text-primary">
              View All <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <div className="p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center mb-4">
            <CheckCircle2 className="h-8 w-8 text-success" />
          </div>
          <p className="font-medium text-foreground mb-1">You're all caught up!</p>
          <p className="text-sm text-muted-foreground">
            No new notifications at this time
          </p>
        </div>
      ) : (
        <ScrollArea className="h-[340px]">
          <div className="divide-y divide-border/40">
            {visibleNotifications.map((notification, index) => {
              const config = notificationConfig[notification.type]
              const priority = priorityConfig[notification.priority]
              const Icon = config.icon

              return (
                <div
                  key={notification.id}
                  className={cn(
                    'p-4 transition-all duration-200 hover:bg-muted/30 relative group',
                    !notification.isRead && 'bg-primary/3',
                    notification.priority === 'urgent' && !notification.isRead && 'border-l-4 border-l-destructive'
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Unread indicator */}
                  {!notification.isRead && (
                    <div className="absolute top-4 left-2 w-1.5 h-1.5 rounded-full bg-primary" />
                  )}

                  <div className="flex gap-3 pl-2">
                    {/* Icon */}
                    <div className={cn(
                      'flex-shrink-0 p-2.5 rounded-xl border',
                      config.bgColor,
                      config.borderColor
                    )}>
                      <Icon className={cn('h-4 w-4', config.color)} />
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className={cn(
                            'text-sm font-medium leading-tight',
                            !notification.isRead && 'font-semibold'
                          )}>
                            {notification.title}
                          </h3>
                          {notification.priority !== 'low' && (
                            <Badge
                              variant="secondary"
                              className={cn('text-[10px] px-1.5 py-0', priority.color)}
                            >
                              {priority.label}
                            </Badge>
                          )}
                        </div>

                        {/* Dismiss button */}
                        {onDismiss && (
                          <button
                            onClick={() => onDismiss(notification.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-muted"
                          >
                            <X className="h-3.5 w-3.5 text-muted-foreground" />
                          </button>
                        )}
                      </div>

                      <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                        {notification.description}
                      </p>

                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-muted-foreground">
                          {getRelativeTime(notification.timestamp)}
                        </span>

                        <div className="flex items-center gap-2">
                          {!notification.isRead && onMarkAsRead && (
                            <button
                              onClick={() => onMarkAsRead(notification.id)}
                              className="text-[11px] text-primary hover:underline"
                            >
                              Mark as read
                            </button>
                          )}
                          {notification.actionUrl && (
                            <Link
                              to={notification.actionUrl}
                              className="text-[11px] text-primary font-medium hover:underline flex items-center gap-0.5"
                            >
                              {notification.actionLabel || 'View'}
                              <ChevronRight className="h-3 w-3" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Show more indicator */}
          {notifications.length > maxVisible && (
            <div className="p-4 text-center border-t border-border/40">
              <Button variant="ghost" size="sm" asChild>
                <Link to="/notifications">
                  View {notifications.length - maxVisible} more notifications
                </Link>
              </Button>
            </div>
          )}
        </ScrollArea>
      )}
    </div>
  )
}
