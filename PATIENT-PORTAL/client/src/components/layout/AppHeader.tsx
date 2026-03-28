import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSocket } from '@/contexts/SocketContext'
import { notificationsService } from '@/services/notifications.service'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useTheme } from '@/components/theme-provider'
import {
  Bell,
  Search,
  Moon,
  Sun,
  User,
  Settings,
  LogOut,
  HelpCircle,
  ChevronDown,
  Globe,
  Check,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

const languages = [
  { code: 'en', name: 'English', native: 'English', flag: '🇺🇸' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
  { code: 'es', name: 'Spanish', native: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', native: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', native: 'Deutsch', flag: '🇩🇪' },
  { code: 'zh', name: 'Chinese', native: '中文', flag: '🇨🇳' },
  { code: 'ar', name: 'Arabic', native: 'العربية', flag: '🇸🇦' },
]

const currencies = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'THB', symbol: '฿', name: 'Thai Baht' },
]

interface AppHeaderProps {
  sidebarCollapsed: boolean
}

// Notification type will be loaded from API

export function AppHeader({ sidebarCollapsed }: AppHeaderProps) {
  const { theme, setTheme } = useTheme()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { unreadCount: socketUnreadCount, lastNotification } = useSocket()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLanguage, setSelectedLanguage] = useState('en')
  const [selectedCurrency, setSelectedCurrency] = useState('USD')
  const [notifications, setNotifications] = useState<any[]>([])

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language')
    const savedCurrency = localStorage.getItem('currency')
    if (savedLanguage) setSelectedLanguage(savedLanguage)
    if (savedCurrency) setSelectedCurrency(savedCurrency)
  }, [])

  // Load recent notifications from API
  useEffect(() => {
    loadNotifications()
  }, [])

  // When a new notification arrives via socket, prepend it
  useEffect(() => {
    if (lastNotification) {
      setNotifications(prev => [
        { ...lastNotification, id: lastNotification.id, unread: true, time: 'Just now' },
        ...prev.slice(0, 9), // keep max 10
      ])
    }
  }, [lastNotification])

  const loadNotifications = useCallback(async () => {
    try {
      const data = await notificationsService.getNotifications()
      setNotifications(
        (data || []).slice(0, 5).map((n: any) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          message: n.description || n.message,
          time: n.timestamp ? getRelativeTime(n.timestamp) : '',
          unread: n.unread ?? n.status === 'unread',
        }))
      )
    } catch {
      // Silently fail — header should not block on notification errors
    }
  }, [])

  const getRelativeTime = (timestamp: string) => {
    const diff = Date.now() - new Date(timestamp).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    const days = Math.floor(hrs / 24)
    return `${days}d ago`
  }

  const handleLanguageChange = (code: string) => {
    setSelectedLanguage(code)
    localStorage.setItem('language', code)
  }

  const handleCurrencyChange = (code: string) => {
    setSelectedCurrency(code)
    localStorage.setItem('currency', code)
  }

  const currentLanguage = languages.find(l => l.code === selectedLanguage) || languages[0]
  const currentCurrency = currencies.find(c => c.code === selectedCurrency) || currencies[0]

  const unreadCount = socketUnreadCount || notifications.filter((n: any) => n.unread).length

  // Get user display name
  const userName = user ? `${user.firstName} ${user.lastName}` : 'Guest'
  const userEmail = user?.email || ''
  const userInitials = user ? `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}` : 'G'

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      // Handle search
      console.log('Searching:', searchQuery)
    }
  }

  const handleLogout = async () => {
    await logout()
  }

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 h-16 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-all duration-300',
        sidebarCollapsed ? 'left-[72px]' : 'left-64'
      )}
    >
      <div className="flex h-full items-center justify-between px-6">
        {/* Search */}
        <form onSubmit={handleSearch} className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search records, providers, treatments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 h-10 bg-muted/50 border-0 focus-visible:ring-1"
          />
        </form>

        {/* Right Side Actions */}
        <div className="flex items-center gap-2">
          {/* Language & Currency Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-10 gap-1.5 px-3">
                <Globe className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm hidden sm:inline">{currentLanguage.flag} {currentLanguage.code.toUpperCase()}</span>
                <span className="text-xs text-muted-foreground hidden sm:inline">/ {currentCurrency.symbol}</span>
                <ChevronDown className="h-3 w-3 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel>Language</DropdownMenuLabel>
              <div className="px-2 pb-2">
                <div className="grid grid-cols-2 gap-1">
                  {languages.map((lang) => (
                    <DropdownMenuItem
                      key={lang.code}
                      className={cn(
                        'flex items-center gap-2 cursor-pointer rounded-md',
                        selectedLanguage === lang.code && 'bg-primary/10'
                      )}
                      onClick={() => handleLanguageChange(lang.code)}
                    >
                      <span>{lang.flag}</span>
                      <span className="text-sm">{lang.native}</span>
                      {selectedLanguage === lang.code && (
                        <Check className="h-3 w-3 ml-auto text-primary" />
                      )}
                    </DropdownMenuItem>
                  ))}
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Currency</DropdownMenuLabel>
              <div className="px-2 pb-2">
                <div className="grid grid-cols-2 gap-1">
                  {currencies.map((curr) => (
                    <DropdownMenuItem
                      key={curr.code}
                      className={cn(
                        'flex items-center gap-2 cursor-pointer rounded-md',
                        selectedCurrency === curr.code && 'bg-primary/10'
                      )}
                      onClick={() => handleCurrencyChange(curr.code)}
                    >
                      <span className="font-medium">{curr.symbol}</span>
                      <span className="text-sm">{curr.code}</span>
                      {selectedCurrency === curr.code && (
                        <Check className="h-3 w-3 ml-auto text-primary" />
                      )}
                    </DropdownMenuItem>
                  ))}
                </div>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="h-10 w-10"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5 text-muted-foreground" />
            ) : (
              <Moon className="h-5 w-5 text-muted-foreground" />
            )}
          </Button>

          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-10 w-10 relative">
                <Bell className="h-5 w-5 text-muted-foreground" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Notifications</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 text-xs text-primary"
                  onClick={async () => {
                    try {
                      await notificationsService.markAllAsRead()
                      setNotifications(prev => prev.map(n => ({ ...n, unread: false })))
                    } catch {}
                  }}
                >
                  Mark all read
                </Button>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notifications.map((notification) => (
                <DropdownMenuItem
                  key={notification.id}
                  className={cn(
                    'flex flex-col items-start gap-1 p-3 cursor-pointer',
                    notification.unread && 'bg-primary/5'
                  )}
                  onClick={() => navigate('/notifications')}
                >
                  <div className="flex items-start justify-between w-full">
                    <span className="font-medium text-sm">{notification.title}</span>
                    {notification.unread && (
                      <span className="h-2 w-2 rounded-full bg-primary" />
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground line-clamp-1">
                    {notification.message}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {notification.time}
                  </span>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="justify-center text-primary"
                onClick={() => navigate('/notifications')}
              >
                View all notifications
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-10 gap-2 px-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user?.avatar || user?.profilePicture || undefined} />
                  <AvatarFallback className="text-xs">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:flex flex-col items-start">
                  <span className="text-sm font-medium">{userName}</span>
                  <span className="text-[10px] text-muted-foreground">{user?.nationality || ''} Patient</span>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground hidden md:block" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span>{userName}</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {userEmail}
                  </span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/profile')}>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/settings')}>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem>
                <HelpCircle className="mr-2 h-4 w-4" />
                Help & Support
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive cursor-pointer"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
