import { useState } from 'react'
import { cn, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Bell,
  MessageSquare,
  FileText,
  Calendar,
  CheckCircle,
  AlertCircle,
  Users,
  Check,
  Trash2,
  Loader2,
} from 'lucide-react'
import { useNotifications, useUnreadNotificationsCount, useMarkNotificationAsRead, useMarkAllNotificationsAsRead, useDeleteNotification } from '@/hooks/useNotifications'

const typeConfig: Record<string, { icon: any; color: string }> = {
  message: { icon: MessageSquare, color: 'info' },
  new_message: { icon: MessageSquare, color: 'info' },
  document: { icon: FileText, color: 'primary' },
  new_document: { icon: FileText, color: 'primary' },
  appointment: { icon: Calendar, color: 'warning' },
  appointment_reminder: { icon: Calendar, color: 'warning' },
  appointment_cancelled: { icon: Calendar, color: 'destructive' },
  new_case: { icon: Users, color: 'success' },
  patient: { icon: Users, color: 'success' },
  case_update: { icon: Users, color: 'success' },
  alert: { icon: AlertCircle, color: 'destructive' },
  system: { icon: Bell, color: 'secondary' },
}

export default function Notifications() {
  const [activeTab, setActiveTab] = useState('all')

  // Fetch notifications
  const { data: notificationsData, isLoading } = useNotifications(activeTab === 'unread')
  const notifications = (() => { const d = notificationsData?.data; return Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []; })()

  // Fetch unread count
  const { data: unreadCountData } = useUnreadNotificationsCount()
  const unreadCount = unreadCountData?.count || 0

  // Mutations
  const markAsReadMutation = useMarkNotificationAsRead()
  const markAllAsReadMutation = useMarkAllNotificationsAsRead()
  const deleteMutation = useDeleteNotification()

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsReadMutation.mutateAsync(id)
    } catch (error) {
      console.error('Failed to mark as read:', error)
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsReadMutation.mutateAsync()
    } catch (error) {
      console.error('Failed to mark all as read:', error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id)
    } catch (error) {
      console.error('Failed to delete notification:', error)
    }
  }

  // Filter notifications based on active tab
  const filteredNotifications = notifications.filter((n: any) => {
    if (activeTab === 'all') return true
    if (activeTab === 'unread') return !n.isRead
    return n.type?.includes(activeTab) || n.type === activeTab
  })

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            onClick={handleMarkAllAsRead}
            disabled={markAllAsReadMutation.isPending}
          >
            {markAllAsReadMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Check className="h-4 w-4 mr-2" />
            )}
            Mark All Read
          </Button>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">
            All
            <Badge variant="secondary" className="ml-2 h-5 px-1.5">{notifications.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="unread">
            Unread
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2 h-5 px-1.5">{unreadCount}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="message">Messages</TabsTrigger>
          <TabsTrigger value="case">Patients</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          <div className="card-dashboard divide-y divide-border">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="p-12 text-center">
                <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No notifications</h3>
                <p className="text-muted-foreground">You're all caught up!</p>
              </div>
            ) : (
              filteredNotifications.map((notification: any) => {
                const config = typeConfig[notification.type] || typeConfig.system
                const Icon = config.icon
                return (
                  <div
                    key={notification.id}
                    className={cn(
                      'flex items-start gap-4 p-4 hover:bg-muted/50 transition-colors',
                      !notification.isRead && 'bg-primary/5'
                    )}
                  >
                    <div className={cn(
                      'p-2 rounded-lg',
                      `bg-${config.color}/10`
                    )}>
                      <Icon className={cn('h-5 w-5', `text-${config.color}`)} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={cn('font-medium', !notification.isRead && 'font-semibold')}>
                          {notification.title}
                        </h3>
                        {!notification.isRead && (
                          <span className="w-2 h-2 rounded-full bg-primary" />
                        )}
                        {notification.priority === 'urgent' && (
                          <Badge variant="destructive" className="text-xs">Urgent</Badge>
                        )}
                        {notification.priority === 'high' && (
                          <Badge variant="warning" className="text-xs">High Priority</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{notification.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {getRelativeTime(notification.createdAt)}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      {!notification.isRead && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleMarkAsRead(notification.id)}
                          disabled={markAsReadMutation.isPending}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => handleDelete(notification.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
