import { createContext, useContext, useEffect, useState, useRef, useCallback, ReactNode } from 'react'
import { io, Socket } from 'socket.io-client'
import { toast } from 'sonner'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
// Strip /api/v1 suffix to get base URL for socket connection
const SOCKET_URL = API_URL.replace(/\/api\/v1\/?$/, '')

interface NotificationPayload {
  id: string
  type: string
  title: string
  description: string
  timestamp: string
  unread: boolean
  actionLabel?: string
  actionLink?: string
}

interface SocketContextType {
  socket: Socket | null
  isConnected: boolean
  unreadCount: number
  setUnreadCount: (count: number) => void
  lastNotification: NotificationPayload | null
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  unreadCount: 0,
  setUnreadCount: () => {},
  lastNotification: null,
})

export function useSocket() {
  return useContext(SocketContext)
}

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [lastNotification, setLastNotification] = useState<NotificationPayload | null>(null)
  const socketRef = useRef<Socket | null>(null)
  const reconnectAttempts = useRef(0)

  const getToken = useCallback(() => {
    return localStorage.getItem('accessToken')
  }, [])

  useEffect(() => {
    const token = getToken()
    if (!token) return // Not logged in

    // Create socket connection
    const newSocket = io(`${SOCKET_URL}/notifications`, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
      reconnectionDelayMax: 30000,
    })

    socketRef.current = newSocket
    setSocket(newSocket)

    // Connection events
    newSocket.on('connect', () => {
      setIsConnected(true)
      reconnectAttempts.current = 0
      console.log('[Socket] Connected to notifications')
    })

    newSocket.on('disconnect', (reason) => {
      setIsConnected(false)
      console.log('[Socket] Disconnected:', reason)
    })

    newSocket.on('connect_error', (err) => {
      reconnectAttempts.current++
      if (reconnectAttempts.current <= 3) {
        console.log('[Socket] Connection error, retrying...', err.message)
      }
    })

    newSocket.on('connected', (data) => {
      console.log('[Socket] Authenticated:', data.message)
    })

    newSocket.on('error', (data) => {
      console.error('[Socket] Server error:', data.message)
    })

    // ── Notification events ──

    newSocket.on('notification', (notification: NotificationPayload) => {
      setLastNotification(notification)

      // Show toast notification
      toast(notification.title, {
        description: notification.description,
        action: notification.actionLink
          ? {
              label: notification.actionLabel || 'View',
              onClick: () => {
                window.location.href = notification.actionLink!
              },
            }
          : undefined,
        duration: 6000,
      })
    })

    newSocket.on('unread-count', (data: { count: number }) => {
      setUnreadCount(data.count)
    })

    newSocket.on('notification-read', (data: { notificationId: string }) => {
      // Another tab/device marked a notification as read — update UI
      setUnreadCount((prev) => Math.max(0, prev - 1))
    })

    // Cleanup
    return () => {
      newSocket.removeAllListeners()
      newSocket.disconnect()
      socketRef.current = null
      setSocket(null)
      setIsConnected(false)
    }
  }, [getToken])

  // Reconnect when token changes (login/logout)
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'accessToken') {
        // Token changed — reconnect
        if (socketRef.current) {
          socketRef.current.disconnect()
        }
      }
    }
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        unreadCount,
        setUnreadCount,
        lastNotification,
      }}
    >
      {children}
    </SocketContext.Provider>
  )
}
