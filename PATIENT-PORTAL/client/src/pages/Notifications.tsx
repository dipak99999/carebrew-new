import { useState, useEffect } from 'react'
import { cn, getRelativeTime } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Bell,
  Calendar,
  FileText,
  MessageSquare,
  CreditCard,
  CheckCircle,
  AlertCircle,
  Trash2,
  Check,
} from 'lucide-react'
import { notificationsService } from '@/services/notifications.service'
import { toast } from 'sonner'

type NotificationType = 'all' | 'appointments' | 'documents' | 'messages' | 'billing'

interface Notification {
  id: string
  type: 'appointment' | 'document' | 'message' | 'billing' | 'treatment'
  title: string
  description: string
  timestamp: string
  unread: boolean
  actionLabel?: string
  actionLink?: string
}

// Notifications will be loaded from API

const typeIcons = {
  appointment: Calendar,
  document: FileText,
  message: MessageSquare,
  billing: CreditCard,
  treatment: CheckCircle,
}

const typeColors = {
  appointment: 'bg-primary/10 text-primary',
  document: 'bg-warning/10 text-warning',
  message: 'bg-accent/10 text-accent',
  billing: 'bg-success/10 text-success',
  treatment: 'bg-info/10 text-info',
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [activeTab, setActiveTab] = useState<NotificationType>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadNotifications()
  }, [])

  const loadNotifications = async () => {
    try {
      setLoading(true)
      const data = await notificationsService.getNotifications()
      setNotifications(data)
      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load notifications:', error)
      toast.error('Failed to load notifications')
      setLoading(false)
    }
  }

  const unreadCount = notifications.filter(n => n.unread).length

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'all') return true
    if (activeTab === 'appointments') return n.type === 'appointment'
    if (activeTab === 'documents') return n.type === 'document'
    if (activeTab === 'messages') return n.type === 'message'
    if (activeTab === 'billing') return n.type === 'billing' || n.type === 'treatment'
    return true
  })

  const markAllAsRead = async () => {
    try {
      await notificationsService.markAllAsRead()
      setNotifications(notifications.map(n => ({ ...n, unread: false })))
      toast.success('All notifications marked as read')
    } catch (error: any) {
      console.error('Failed to mark all as read:', error)
      toast.error('Failed to mark notifications as read')
    }
  }

  const markAsRead = async (id: string) => {
    try {
      await notificationsService.markAsRead(id)
      setNotifications(notifications.map(n =>
        n.id === id ? { ...n, unread: false } : n
      ))
    } catch (error: any) {
      console.error('Failed to mark as read:', error)
      toast.error('Failed to mark notification as read')
    }
  }

  const deleteNotification = async (id: string) => {
    try {
      await notificationsService.deleteNotification(id)
      setNotifications(notifications.filter(n => n.id !== id))
      toast.success('Notification deleted')
    } catch (error: any) {
      console.error('Failed to delete notification:', error)
      toast.error('Failed to delete notification')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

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
          <Button variant="outline" onClick={markAllAsRead}>
            <Check className="h-4 w-4 mr-2" />
            Mark all as read
          </Button>
        )}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as NotificationType)}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="appointments">Appointments</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <div className="card-dashboard">
            {filteredNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No notifications</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredNotifications.map((notification) => {
                  const Icon = typeIcons[notification.type]
                  return (
                    <div
                      key={notification.id}
                      className={cn(
                        'flex items-start gap-4 p-4 hover:bg-muted/50 transition-colors',
                        notification.unread && 'bg-primary/5'
                      )}
                    >
                      <div className={cn('p-2.5 rounded-xl', typeColors[notification.type])}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-medium">{notification.title}</p>
                            <p className="text-sm text-muted-foreground mt-0.5">
                              {notification.description}
                            </p>
                          </div>
                          {notification.unread && (
                            <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-xs text-muted-foreground">
                            {getRelativeTime(notification.timestamp)}
                          </span>
                          {notification.actionLabel && (
                            <Button variant="link" size="sm" className="h-auto p-0 text-xs">
                              {notification.actionLabel}
                            </Button>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        {notification.unread && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => markAsRead(notification.id)}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => deleteNotification(notification.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
