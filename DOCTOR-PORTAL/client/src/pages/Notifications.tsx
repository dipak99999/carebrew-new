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
} from 'lucide-react'

type NotificationType = 'message' | 'document' | 'appointment' | 'patient' | 'alert'

interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  time: string
  read: boolean
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'message',
    title: 'New message from John Smith',
    message: 'Thank you for the detailed treatment plan...',
    time: '2024-01-16T14:30:00',
    read: false,
  },
  {
    id: '2',
    type: 'document',
    title: 'New documents uploaded',
    message: 'Emma Wilson uploaded 3 new medical records',
    time: '2024-01-16T10:00:00',
    read: false,
  },
  {
    id: '3',
    type: 'appointment',
    title: 'Upcoming appointment',
    message: 'Video consultation with Sarah Johnson in 30 minutes',
    time: '2024-01-16T09:30:00',
    read: false,
  },
  {
    id: '4',
    type: 'patient',
    title: 'New patient request',
    message: 'David Brown submitted a treatment inquiry',
    time: '2024-01-16T06:15:00',
    read: true,
  },
  {
    id: '5',
    type: 'alert',
    title: 'Treatment plan approved',
    message: 'John Smith approved the treatment proposal',
    time: '2024-01-14T15:00:00',
    read: true,
  },
]

const typeConfig = {
  message: { icon: MessageSquare, color: 'info' },
  document: { icon: FileText, color: 'primary' },
  appointment: { icon: Calendar, color: 'warning' },
  patient: { icon: Users, color: 'success' },
  alert: { icon: AlertCircle, color: 'destructive' },
}

export default function Notifications() {
  const [notifications, setNotifications] = useState(mockNotifications)
  const [activeTab, setActiveTab] = useState('all')

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }

  const filteredNotifications =
    activeTab === 'all'
      ? notifications
      : activeTab === 'unread'
        ? notifications.filter((n) => !n.read)
        : notifications.filter((n) => n.type === activeTab)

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
          <TabsTrigger value="patient">Patients</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          <div className="card-dashboard divide-y divide-border">
            {filteredNotifications.length === 0 ? (
              <div className="p-12 text-center">
                <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No notifications</h3>
                <p className="text-muted-foreground">You're all caught up!</p>
              </div>
            ) : (
              filteredNotifications.map((notification) => {
                const config = typeConfig[notification.type]
                const Icon = config.icon
                return (
                  <div
                    key={notification.id}
                    className={cn(
                      'flex items-start gap-4 p-4 hover:bg-muted/50 transition-colors',
                      !notification.read && 'bg-primary/5'
                    )}
                  >
                    <div className={`p-2 rounded-lg bg-${config.color}/10`}>
                      <Icon className={`h-5 w-5 text-${config.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={cn('font-medium', !notification.read && 'font-semibold')}>
                          {notification.title}
                        </h3>
                        {!notification.read && (
                          <span className="w-2 h-2 rounded-full bg-primary" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{notification.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {getRelativeTime(notification.time)}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      {!notification.read && (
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
                        className="h-8 w-8 text-destructive"
                        onClick={() => deleteNotification(notification.id)}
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
