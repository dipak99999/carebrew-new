import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { notificationsService } from '@/services/notifications.service'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Bell,
  Moon,
  Sun,
  Globe,
  Lock,
  Shield,
  Smartphone,
  Mail,
  MessageSquare,
  ChevronRight,
  Check,
  Volume2,
  Vibrate,
  Clock,
  Languages,
  DollarSign,
  HelpCircle,
  FileText,
  LogOut,
  Trash2,
  AlertCircle,
} from 'lucide-react'
import { useTheme } from '@/components/theme-provider'

interface SettingToggle {
  id: string
  enabled: boolean
}

const notificationSettings: SettingToggle[] = [
  { id: 'appointments', enabled: true },
  { id: 'medications', enabled: true },
  { id: 'messages', enabled: true },
  { id: 'billing', enabled: false },
  { id: 'marketing', enabled: false },
]

const languages = [
  { code: 'en', name: 'English', native: 'English' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'de', name: 'German', native: 'Deutsch' },
  { code: 'zh', name: 'Chinese', native: '中文' },
  { code: 'ar', name: 'Arabic', native: 'العربية' },
]

const currencies = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'THB', symbol: '฿', name: 'Thai Baht' },
]

export default function Settings() {
  const { theme, setTheme } = useTheme()
  const [notifications, setNotifications] = useState(notificationSettings)
  const [selectedLanguage, setSelectedLanguage] = useState('en')
  const [selectedCurrency, setSelectedCurrency] = useState('USD')
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [vibrationEnabled, setVibrationEnabled] = useState(true)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPreferences()
  }, [])

  const loadPreferences = async () => {
    try {
      setLoading(true)
      const prefs = await notificationsService.getPreferences()

      // Update notification settings from backend
      if (prefs) {
        const updatedNotifications = notifications.map(n => ({
          ...n,
          enabled: (prefs as any)[n.id] !== false
        }))
        setNotifications(updatedNotifications)
      }

      // Load other preferences from localStorage
      const savedLanguage = localStorage.getItem('language')
      const savedCurrency = localStorage.getItem('currency')
      const savedSound = localStorage.getItem('soundEnabled')
      const savedVibration = localStorage.getItem('vibrationEnabled')

      if (savedLanguage) setSelectedLanguage(savedLanguage)
      if (savedCurrency) setSelectedCurrency(savedCurrency)
      if (savedSound) setSoundEnabled(savedSound === 'true')
      if (savedVibration) setVibrationEnabled(savedVibration === 'true')

      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load preferences:', error)
      setLoading(false)
    }
  }

  const toggleNotification = async (id: string) => {
    const updatedNotifications = notifications.map((n) =>
      n.id === id ? { ...n, enabled: !n.enabled } : n
    )
    setNotifications(updatedNotifications)

    // Save to backend
    try {
      const prefsToSave = updatedNotifications.reduce((acc, n) => ({
        ...acc,
        [n.id]: n.enabled
      }), {})

      await notificationsService.updatePreferences(prefsToSave)
    } catch (error: any) {
      console.error('Failed to save notification preferences:', error)
      toast.error('Failed to save preferences')
    }
  }

  const handleLanguageChange = (lang: string) => {
    setSelectedLanguage(lang)
    localStorage.setItem('language', lang)
    toast.success('Language preference saved')
  }

  const handleCurrencyChange = (curr: string) => {
    setSelectedCurrency(curr)
    localStorage.setItem('currency', curr)
    toast.success('Currency preference saved')
  }

  const handleSoundToggle = () => {
    const newValue = !soundEnabled
    setSoundEnabled(newValue)
    localStorage.setItem('soundEnabled', String(newValue))
  }

  const handleVibrationToggle = () => {
    const newValue = !vibrationEnabled
    setVibrationEnabled(newValue)
    localStorage.setItem('vibrationEnabled', String(newValue))
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Customize your app experience</p>
      </div>

      {/* Appearance */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Moon className="h-5 w-5 text-primary" />
          Appearance
        </h2>
        <div className="grid grid-cols-3 gap-4">
          <button
            onClick={() => setTheme('light')}
            className={cn(
              'p-4 rounded-lg border-2 text-center transition-colors',
              theme === 'light'
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            )}
          >
            <Sun className="h-8 w-8 mx-auto mb-2 text-warning" />
            <p className="font-medium">Light</p>
            {theme === 'light' && <Check className="h-4 w-4 mx-auto mt-2 text-primary" />}
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={cn(
              'p-4 rounded-lg border-2 text-center transition-colors',
              theme === 'dark'
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            )}
          >
            <Moon className="h-8 w-8 mx-auto mb-2 text-primary" />
            <p className="font-medium">Dark</p>
            {theme === 'dark' && <Check className="h-4 w-4 mx-auto mt-2 text-primary" />}
          </button>
          <button
            onClick={() => setTheme('system')}
            className={cn(
              'p-4 rounded-lg border-2 text-center transition-colors',
              theme === 'system'
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            )}
          >
            <Smartphone className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <p className="font-medium">System</p>
            {theme === 'system' && <Check className="h-4 w-4 mx-auto mt-2 text-primary" />}
          </button>
        </div>
      </div>

      {/* Notifications */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          Notifications
        </h2>
        <div className="space-y-4">
          {[
            { id: 'appointments', label: 'Appointment Reminders', icon: Clock },
            { id: 'medications', label: 'Medication Reminders', icon: Bell },
            { id: 'messages', label: 'New Messages', icon: MessageSquare },
            { id: 'billing', label: 'Billing Updates', icon: DollarSign },
            { id: 'marketing', label: 'News & Promotions', icon: Mail },
          ].map((item) => {
            const Icon = item.icon
            const setting = notifications.find((n) => n.id === item.id)
            return (
              <div key={item.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-muted-foreground" />
                  <span>{item.label}</span>
                </div>
                <button
                  onClick={() => toggleNotification(item.id)}
                  className={cn(
                    'w-12 h-6 rounded-full transition-colors relative',
                    setting?.enabled ? 'bg-primary' : 'bg-muted'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                      setting?.enabled ? 'translate-x-7' : 'translate-x-1'
                    )}
                  />
                </button>
              </div>
            )
          })}
        </div>

        <div className="mt-6 pt-6 border-t space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Volume2 className="h-5 w-5 text-muted-foreground" />
              <span>Sound</span>
            </div>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={cn(
                'w-12 h-6 rounded-full transition-colors relative',
                soundEnabled ? 'bg-primary' : 'bg-muted'
              )}
            >
              <span
                className={cn(
                  'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                  soundEnabled ? 'translate-x-7' : 'translate-x-1'
                )}
              />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Vibrate className="h-5 w-5 text-muted-foreground" />
              <span>Vibration</span>
            </div>
            <button
              onClick={() => setVibrationEnabled(!vibrationEnabled)}
              className={cn(
                'w-12 h-6 rounded-full transition-colors relative',
                vibrationEnabled ? 'bg-primary' : 'bg-muted'
              )}
            >
              <span
                className={cn(
                  'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                  vibrationEnabled ? 'translate-x-7' : 'translate-x-1'
                )}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Language & Region */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Globe className="h-5 w-5 text-primary" />
          Language & Region
        </h2>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Language</label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {languages.slice(0, 6).map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setSelectedLanguage(lang.code)}
                  className={cn(
                    'p-2 rounded-lg border text-sm text-center transition-colors',
                    selectedLanguage === lang.code
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  )}
                >
                  <p className="font-medium">{lang.native}</p>
                  <p className="text-xs text-muted-foreground">{lang.name}</p>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Currency</label>
            <div className="grid grid-cols-5 gap-2 mt-2">
              {currencies.map((curr) => (
                <button
                  key={curr.code}
                  onClick={() => setSelectedCurrency(curr.code)}
                  className={cn(
                    'p-2 rounded-lg border text-center transition-colors',
                    selectedCurrency === curr.code
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  )}
                >
                  <p className="text-lg font-bold">{curr.symbol}</p>
                  <p className="text-xs text-muted-foreground">{curr.code}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="card-dashboard divide-y divide-border">
        <Link
          to="/settings/security"
          className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors"
        >
          <div className="p-2 rounded-lg bg-primary/10">
            <Lock className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="font-medium">Security & Privacy</p>
            <p className="text-sm text-muted-foreground">Password, 2FA, data settings</p>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </Link>
        <a
          href="#"
          className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors"
        >
          <div className="p-2 rounded-lg bg-muted">
            <HelpCircle className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="flex-1">
            <p className="font-medium">Help Center</p>
            <p className="text-sm text-muted-foreground">FAQs and support</p>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </a>
        <a
          href="#"
          className="flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors"
        >
          <div className="p-2 rounded-lg bg-muted">
            <FileText className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="flex-1">
            <p className="font-medium">Terms & Privacy Policy</p>
            <p className="text-sm text-muted-foreground">Legal documents</p>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </a>
      </div>

      {/* Danger Zone */}
      <div className="card-dashboard p-6 border-destructive/30">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-destructive">
          <AlertCircle className="h-5 w-5" />
          Danger Zone
        </h2>
        <div className="space-y-3">
          <Button variant="outline" className="w-full justify-start gap-2">
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start gap-2 border-destructive/30 text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-4 w-4" />
            Delete Account
          </Button>
        </div>
      </div>

      {/* Version */}
      <p className="text-center text-sm text-muted-foreground">
        CareBrew+ Patient Portal v1.0.0
      </p>
    </div>
  )
}
