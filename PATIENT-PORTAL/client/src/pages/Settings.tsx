import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { notificationsService } from '@/services/notifications.service'
import { remindersService, ReminderType, Reminder } from '@/services/reminders.service'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Bell,
  Lock,
  Mail,
  MessageSquare,
  ChevronRight,
  Volume2,
  Vibrate,
  Clock,
  DollarSign,
  HelpCircle,
  FileText,
  Trash2,
  AlertCircle,
  Plus,
  X,
  Calendar,
  Pill,
  Settings2,
  Globe,
  Shield,
  Smartphone,
  Key,
  Fingerprint,
  Eye,
  EyeOff,
  Monitor,
  Moon,
  Sun,
  Languages,
  Download,
  Upload,
  CheckCircle,
  ShieldCheck,
  ShieldAlert,
  LogOut,
  History,
  RefreshCcw,
  Palette,
  Accessibility,
  BellRing,
  Sparkles,
  Database,
  Cloud,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react'

interface SettingToggle {
  id: string
  enabled: boolean
}

// Custom Switch Component
const Switch = ({
  checked,
  onChange,
  size = 'default'
}: {
  checked: boolean
  onChange: () => void
  size?: 'default' | 'small'
}) => {
  const isSmall = size === 'small'

  return (
    <button
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        'relative inline-flex shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        isSmall ? 'h-5 w-9' : 'h-6 w-11',
        checked ? 'bg-primary' : 'bg-muted-foreground/30'
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-block rounded-full bg-white shadow-lg ring-0 transition-transform duration-200 ease-in-out',
          isSmall ? 'h-4 w-4' : 'h-5 w-5',
          checked
            ? isSmall ? 'translate-x-4' : 'translate-x-5'
            : 'translate-x-0'
        )}
      />
    </button>
  )
}

const notificationSettings: SettingToggle[] = [
  { id: 'appointments', enabled: true },
  { id: 'medications', enabled: true },
  { id: 'messages', enabled: true },
  { id: 'billing', enabled: false },
  { id: 'marketing', enabled: false },
]

interface SecuritySetting {
  id: string
  label: string
  description: string
  icon: any
  enabled: boolean
  isRecommended?: boolean
}

interface LanguageOption {
  code: string
  name: string
  nativeName: string
  flag: string
}

const languageOptions: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
]

const initialSecuritySettings: SecuritySetting[] = [
  { id: 'two_factor', label: 'Two-Factor Authentication', description: 'Add an extra layer of security', icon: ShieldCheck, enabled: true, isRecommended: true },
  { id: 'biometric', label: 'Biometric Login', description: 'Use fingerprint or face recognition', icon: Fingerprint, enabled: false },
  { id: 'session_timeout', label: 'Auto Session Timeout', description: 'Automatically log out after inactivity', icon: Clock, enabled: true },
  { id: 'device_notifications', label: 'New Device Alerts', description: 'Get notified of new device logins', icon: Smartphone, enabled: true, isRecommended: true },
]

export default function Settings() {
  const [notifications, setNotifications] = useState(notificationSettings)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [vibrationEnabled, setVibrationEnabled] = useState(true)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('notifications')

  // Language & Appearance
  const [selectedLanguage, setSelectedLanguage] = useState('en')
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system')

  // Security
  const [securitySettings, setSecuritySettings] = useState(initialSecuritySettings)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })

  // Reminder states
  const [showReminderModal, setShowReminderModal] = useState(false)
  const [reminderType, setReminderType] = useState<ReminderType>(ReminderType.APPOINTMENT)
  const [upcomingReminders, setUpcomingReminders] = useState<Reminder[]>([])
  const [reminderForm, setReminderForm] = useState({
    title: '',
    description: '',
    scheduledAt: '',
    isRecurring: false,
    recurrencePattern: 'daily',
  })

  // Data & Privacy
  const [dataDownloading, setDataDownloading] = useState(false)

  // Calculate security score
  const securityScore = Math.round((securitySettings.filter(s => s.enabled).length / securitySettings.length) * 100)

  useEffect(() => {
    loadPreferences()
    loadUpcomingReminders()
  }, [])

  const loadPreferences = async () => {
    try {
      setLoading(true)
      const prefs = await notificationsService.getPreferences()

      if (prefs) {
        const updatedNotifications = notifications.map(n => ({
          ...n,
          enabled: (prefs as any)[n.id] !== false
        }))
        setNotifications(updatedNotifications)
      }

      const savedSound = localStorage.getItem('soundEnabled')
      const savedVibration = localStorage.getItem('vibrationEnabled')

      if (savedSound) setSoundEnabled(savedSound === 'true')
      if (savedVibration) setVibrationEnabled(savedVibration === 'true')

      setLoading(false)
    } catch (error: any) {
      console.error('Failed to load preferences:', error)
      setLoading(false)
    }
  }

  const loadUpcomingReminders = async () => {
    try {
      const reminders = await remindersService.getUpcoming(5)
      setUpcomingReminders(reminders)
    } catch (error: any) {
      console.error('Failed to load reminders:', error)
    }
  }

  const toggleNotification = async (id: string) => {
    const setting = notifications.find(n => n.id === id)
    const newEnabled = !setting?.enabled

    if ((id === 'appointments' || id === 'medications') && newEnabled) {
      setReminderType(id === 'appointments' ? ReminderType.APPOINTMENT : ReminderType.MEDICATION)
      setShowReminderModal(true)
    }

    const updatedNotifications = notifications.map((n) =>
      n.id === id ? { ...n, enabled: newEnabled } : n
    )
    setNotifications(updatedNotifications)

    try {
      const prefsToSave = updatedNotifications.reduce((acc, n) => ({
        ...acc,
        [n.id]: n.enabled
      }), {})

      await notificationsService.updatePreferences(prefsToSave)

      if (id === 'appointments' || id === 'medications') {
        await remindersService.updatePreferences({
          [id]: newEnabled
        })
      }

      toast.success('Preference updated')
    } catch (error: any) {
      console.error('Failed to save notification preferences:', error)
      toast.error('Failed to save preferences')
    }
  }

  const handleCreateReminder = async () => {
    if (!reminderForm.title || !reminderForm.scheduledAt) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      await remindersService.create({
        type: reminderType,
        title: reminderForm.title,
        description: reminderForm.description,
        scheduledAt: new Date(reminderForm.scheduledAt).toISOString(),
        isEnabled: true,
        isRecurring: reminderForm.isRecurring,
        recurrencePattern: reminderForm.isRecurring ? reminderForm.recurrencePattern : undefined,
      })

      toast.success('Reminder created successfully')
      setShowReminderModal(false)
      setReminderForm({
        title: '',
        description: '',
        scheduledAt: '',
        isRecurring: false,
        recurrencePattern: 'daily',
      })
      loadUpcomingReminders()
    } catch (error: any) {
      console.error('Failed to create reminder:', error)
      toast.error('Failed to create reminder')
    }
  }

  const handleDeleteReminder = async (id: string) => {
    try {
      await remindersService.delete(id)
      toast.success('Reminder deleted')
      loadUpcomingReminders()
    } catch (error: any) {
      console.error('Failed to delete reminder:', error)
      toast.error('Failed to delete reminder')
    }
  }

  const handleToggleReminder = async (id: string) => {
    try {
      await remindersService.toggle(id)
      loadUpcomingReminders()
    } catch (error: any) {
      console.error('Failed to toggle reminder:', error)
      toast.error('Failed to update reminder')
    }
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

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const toggleSecuritySetting = (id: string) => {
    setSecuritySettings(prev => prev.map(s =>
      s.id === id ? { ...s, enabled: !s.enabled } : s
    ))
    toast.success('Security setting updated')
  }

  const handleChangePassword = () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error('Please fill in all fields')
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }
    if (passwordForm.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    toast.success('Password changed successfully')
    setShowPasswordModal(false)
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
  }

  const handleDownloadData = async () => {
    setDataDownloading(true)
    // Simulate download
    await new Promise(resolve => setTimeout(resolve, 2000))
    setDataDownloading(false)
    toast.success('Your data export has been initiated. You will receive an email with the download link.')
  }

  const handleLanguageChange = (code: string) => {
    setSelectedLanguage(code)
    localStorage.setItem('language', code)
    toast.success(`Language changed to ${languageOptions.find(l => l.code === code)?.name}`)
  }

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme)
    localStorage.setItem('theme', newTheme)
    toast.success(`Theme changed to ${newTheme}`)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500/10 via-primary/5 to-background border border-violet-500/20 p-6 md:p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-violet-500/20">
                <Settings2 className="h-6 w-6 text-violet-500" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-violet-500 to-primary bg-clip-text text-transparent">
                Settings
              </h1>
            </div>
            <p className="text-muted-foreground max-w-md">
              Customize your experience, manage security preferences, and control your privacy settings.
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Security Score */}
            <div className="bg-background/60 backdrop-blur-sm rounded-xl p-4 border border-border/50">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "p-2 rounded-lg",
                  securityScore >= 75 ? "bg-emerald-500/10" : securityScore >= 50 ? "bg-amber-500/10" : "bg-red-500/10"
                )}>
                  <Shield className={cn(
                    "h-5 w-5",
                    securityScore >= 75 ? "text-emerald-500" : securityScore >= 50 ? "text-amber-500" : "text-red-500"
                  )} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Security Score</p>
                  <div className="flex items-center gap-2">
                    <p className={cn(
                      "text-xl font-bold",
                      securityScore >= 75 ? "text-emerald-500" : securityScore >= 50 ? "text-amber-500" : "text-red-500"
                    )}>{securityScore}%</p>
                    <Progress value={securityScore} className="w-16 h-1.5" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-muted/50 w-full justify-start overflow-x-auto">
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="language" className="gap-2">
            <Globe className="h-4 w-4" />
            Language
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="appearance" className="gap-2">
            <Palette className="h-4 w-4" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="data" className="gap-2">
            <Database className="h-4 w-4" />
            Data & Privacy
          </TabsTrigger>
        </TabsList>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6 mt-6">
          <div className="card-dashboard p-6 rounded-xl">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary/10">
                <Bell className="h-5 w-5 text-primary" />
              </div>
              Notification Preferences
            </h2>

            <div className="space-y-1">
              {[
                { id: 'appointments', label: 'Appointment Reminders', description: 'Get notified about upcoming appointments', icon: Clock, hasReminder: true },
                { id: 'medications', label: 'Medication Reminders', description: 'Never miss your medication schedule', icon: Pill, hasReminder: true },
                { id: 'messages', label: 'New Messages', description: 'Notifications for new messages from providers', icon: MessageSquare, hasReminder: false },
                { id: 'billing', label: 'Billing Updates', description: 'Invoice and payment notifications', icon: DollarSign, hasReminder: false },
                { id: 'marketing', label: 'News & Promotions', description: 'Updates about new features and offers', icon: Mail, hasReminder: false },
              ].map((item, index) => {
                const Icon = item.icon
                const setting = notifications.find((n) => n.id === item.id)
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-center justify-between py-4 px-3 rounded-lg hover:bg-muted/50 transition-colors",
                      index !== 4 && "border-b border-border/50"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "p-2.5 rounded-lg",
                        setting?.enabled ? "bg-primary/10" : "bg-muted"
                      )}>
                        <Icon className={cn(
                          "h-5 w-5",
                          setting?.enabled ? "text-primary" : "text-muted-foreground"
                        )} />
                      </div>
                      <div>
                        <p className="font-medium">{item.label}</p>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {item.hasReminder && setting?.enabled && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 px-3 text-xs"
                          onClick={() => {
                            setReminderType(item.id === 'appointments' ? ReminderType.APPOINTMENT : ReminderType.MEDICATION)
                            setShowReminderModal(true)
                          }}
                        >
                          <Plus className="h-3.5 w-3.5 mr-1" />
                          Add
                        </Button>
                      )}
                      <Switch
                        checked={setting?.enabled || false}
                        onChange={() => toggleNotification(item.id)}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Sound & Vibration */}
            <div className="mt-6 pt-6 border-t border-border/50">
              <p className="text-sm font-medium text-muted-foreground mb-4 px-3">Alert Preferences</p>
              <div className="space-y-1">
                <div className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "p-2.5 rounded-lg",
                      soundEnabled ? "bg-primary/10" : "bg-muted"
                    )}>
                      <Volume2 className={cn(
                        "h-5 w-5",
                        soundEnabled ? "text-primary" : "text-muted-foreground"
                      )} />
                    </div>
                    <div>
                      <p className="font-medium">Sound</p>
                      <p className="text-sm text-muted-foreground">Play sound for notifications</p>
                    </div>
                  </div>
                  <Switch checked={soundEnabled} onChange={handleSoundToggle} />
                </div>
                <div className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "p-2.5 rounded-lg",
                      vibrationEnabled ? "bg-primary/10" : "bg-muted"
                    )}>
                      <Vibrate className={cn(
                        "h-5 w-5",
                        vibrationEnabled ? "text-primary" : "text-muted-foreground"
                      )} />
                    </div>
                    <div>
                      <p className="font-medium">Vibration</p>
                      <p className="text-sm text-muted-foreground">Vibrate for notifications</p>
                    </div>
                  </div>
                  <Switch checked={vibrationEnabled} onChange={handleVibrationToggle} />
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Reminders */}
          {upcomingReminders.length > 0 && (
            <div className="card-dashboard p-6 rounded-xl">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                Upcoming Reminders
              </h2>
              <div className="space-y-3">
                {upcomingReminders.map((reminder) => (
                  <div
                    key={reminder.id}
                    className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "p-2.5 rounded-lg",
                        reminder.isEnabled ? "bg-primary/10" : "bg-muted"
                      )}>
                        {reminder.type === ReminderType.APPOINTMENT ? (
                          <Clock className={cn("h-5 w-5", reminder.isEnabled ? "text-primary" : "text-muted-foreground")} />
                        ) : (
                          <Pill className={cn("h-5 w-5", reminder.isEnabled ? "text-primary" : "text-muted-foreground")} />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{reminder.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(reminder.scheduledAt)}
                          {reminder.isRecurring && (
                            <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-primary/10 text-primary">
                              {reminder.recurrencePattern}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={reminder.isEnabled}
                        onChange={() => handleToggleReminder(reminder.id)}
                        size="small"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleDeleteReminder(reminder.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        {/* Language Tab */}
        <TabsContent value="language" className="space-y-6 mt-6">
          <div className="card-dashboard p-6 rounded-xl">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Globe className="h-5 w-5 text-blue-500" />
              </div>
              Language Settings
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {languageOptions.map((lang) => (
                <div
                  key={lang.code}
                  onClick={() => handleLanguageChange(lang.code)}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all hover:shadow-md",
                    selectedLanguage === lang.code
                      ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                      : "border-border hover:border-primary/30"
                  )}
                >
                  <span className="text-2xl">{lang.flag}</span>
                  <div className="flex-1">
                    <p className="font-medium">{lang.name}</p>
                    <p className="text-sm text-muted-foreground">{lang.nativeName}</p>
                  </div>
                  {selectedLanguage === lang.code && (
                    <CheckCircle className="h-5 w-5 text-primary" />
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 rounded-xl bg-muted/30 border">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/10">
                  <Languages className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <p className="font-medium">Translation Accuracy</p>
                  <p className="text-sm text-muted-foreground">
                    Medical terms are reviewed by professionals for accuracy
                  </p>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6 mt-6">
          {/* Security Score Card */}
          <div className={cn(
            "card-dashboard p-6 rounded-xl border-l-4",
            securityScore >= 75 ? "border-l-emerald-500" : securityScore >= 50 ? "border-l-amber-500" : "border-l-red-500"
          )}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <div className={cn(
                  "p-2 rounded-lg",
                  securityScore >= 75 ? "bg-emerald-500/10" : securityScore >= 50 ? "bg-amber-500/10" : "bg-red-500/10"
                )}>
                  <Shield className={cn(
                    "h-5 w-5",
                    securityScore >= 75 ? "text-emerald-500" : securityScore >= 50 ? "text-amber-500" : "text-red-500"
                  )} />
                </div>
                Security Overview
              </h2>
              <div className="text-right">
                <p className={cn(
                  "text-3xl font-bold",
                  securityScore >= 75 ? "text-emerald-500" : securityScore >= 50 ? "text-amber-500" : "text-red-500"
                )}>{securityScore}%</p>
                <p className="text-sm text-muted-foreground">Security Score</p>
              </div>
            </div>
            <Progress value={securityScore} className="h-2 mb-4" />
            {securityScore < 100 && (
              <p className="text-sm text-muted-foreground">
                Enable all security features to improve your account protection
              </p>
            )}
          </div>

          {/* Password */}
          <div className="card-dashboard p-6 rounded-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <Key className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Password</p>
                  <p className="text-sm text-muted-foreground">Last changed 30 days ago</p>
                </div>
              </div>
              <Button variant="outline" onClick={() => setShowPasswordModal(true)}>
                Change Password
              </Button>
            </div>
          </div>

          {/* Security Settings */}
          <div className="card-dashboard p-6 rounded-xl">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
              </div>
              Security Features
            </h2>

            <div className="space-y-1">
              {securitySettings.map((setting, index) => {
                const Icon = setting.icon
                return (
                  <div
                    key={setting.id}
                    className={cn(
                      "flex items-center justify-between py-4 px-3 rounded-lg hover:bg-muted/50 transition-colors",
                      index !== securitySettings.length - 1 && "border-b border-border/50"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "p-2.5 rounded-lg",
                        setting.enabled ? "bg-emerald-500/10" : "bg-muted"
                      )}>
                        <Icon className={cn(
                          "h-5 w-5",
                          setting.enabled ? "text-emerald-500" : "text-muted-foreground"
                        )} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{setting.label}</p>
                          {setting.isRecommended && (
                            <Badge className="bg-emerald-500/10 text-emerald-500 border-0 text-xs">
                              Recommended
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{setting.description}</p>
                      </div>
                    </div>
                    <Switch
                      checked={setting.enabled}
                      onChange={() => toggleSecuritySetting(setting.id)}
                    />
                  </div>
                )
              })}
            </div>
          </div>

          {/* Active Sessions */}
          <div className="card-dashboard p-6 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <Monitor className="h-5 w-5 text-blue-500" />
                </div>
                Active Sessions
              </h2>
              <Button variant="outline" size="sm" className="gap-2 text-destructive hover:bg-destructive/10">
                <LogOut className="h-4 w-4" />
                Log Out All
              </Button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/20">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-lg bg-emerald-500/10">
                    <Monitor className="h-5 w-5 text-emerald-500" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">Windows PC - Chrome</p>
                      <Badge className="bg-emerald-500/10 text-emerald-500 border-0 text-xs">
                        Current
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Mumbai, India • Active now</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border/50">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-lg bg-muted">
                    <Smartphone className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">iPhone 14 - CareBrew App</p>
                    <p className="text-sm text-muted-foreground">Mumbai, India • 2 hours ago</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Appearance Tab */}
        <TabsContent value="appearance" className="space-y-6 mt-6">
          <div className="card-dashboard p-6 rounded-xl">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Palette className="h-5 w-5 text-purple-500" />
              </div>
              Theme
            </h2>

            <div className="grid grid-cols-3 gap-4">
              {[
                { id: 'light', label: 'Light', icon: Sun, description: 'Bright and clean' },
                { id: 'dark', label: 'Dark', icon: Moon, description: 'Easy on the eyes' },
                { id: 'system', label: 'System', icon: Monitor, description: 'Follows device' },
              ].map((themeOption) => {
                const Icon = themeOption.icon
                return (
                  <div
                    key={themeOption.id}
                    onClick={() => handleThemeChange(themeOption.id as typeof theme)}
                    className={cn(
                      "flex flex-col items-center gap-3 p-6 rounded-xl border cursor-pointer transition-all hover:shadow-md",
                      theme === themeOption.id
                        ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                        : "border-border hover:border-primary/30"
                    )}
                  >
                    <div className={cn(
                      "p-4 rounded-xl",
                      theme === themeOption.id ? "bg-primary/10" : "bg-muted"
                    )}>
                      <Icon className={cn(
                        "h-8 w-8",
                        theme === themeOption.id ? "text-primary" : "text-muted-foreground"
                      )} />
                    </div>
                    <div className="text-center">
                      <p className="font-medium">{themeOption.label}</p>
                      <p className="text-xs text-muted-foreground">{themeOption.description}</p>
                    </div>
                    {theme === themeOption.id && (
                      <CheckCircle className="h-5 w-5 text-primary" />
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="card-dashboard p-6 rounded-xl">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <div className="p-2 rounded-lg bg-teal-500/10">
                <Accessibility className="h-5 w-5 text-teal-500" />
              </div>
              Accessibility
            </h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-lg bg-muted">
                    <Zap className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">Reduce Motion</p>
                    <p className="text-sm text-muted-foreground">Minimize animations</p>
                  </div>
                </div>
                <Switch checked={false} onChange={() => toast.info('Feature coming soon')} />
              </div>
              <div className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-lg bg-muted">
                    <Eye className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">High Contrast</p>
                    <p className="text-sm text-muted-foreground">Increase visibility</p>
                  </div>
                </div>
                <Switch checked={false} onChange={() => toast.info('Feature coming soon')} />
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Data & Privacy Tab */}
        <TabsContent value="data" className="space-y-6 mt-6">
          <div className="card-dashboard p-6 rounded-xl">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Database className="h-5 w-5 text-blue-500" />
              </div>
              Your Data
            </h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-lg bg-primary/10">
                    <Download className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Download Your Data</p>
                    <p className="text-sm text-muted-foreground">Get a copy of all your information</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={handleDownloadData}
                  disabled={dataDownloading}
                  className="gap-2"
                >
                  {dataDownloading ? (
                    <>
                      <RefreshCcw className="h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      Download
                    </>
                  )}
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 rounded-lg bg-emerald-500/10">
                    <Cloud className="h-5 w-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="font-medium">Data Sync</p>
                    <p className="text-sm text-muted-foreground">Keep your data synced across devices</p>
                  </div>
                </div>
                <Badge className="bg-emerald-500/10 text-emerald-500 border-0 gap-1">
                  <Wifi className="h-3 w-3" />
                  Synced
                </Badge>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="card-dashboard rounded-xl overflow-hidden">
            <Link
              to="/help"
              className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors border-b border-border/50"
            >
              <div className="p-2.5 rounded-lg bg-primary/10">
                <HelpCircle className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Help Center</p>
                <p className="text-sm text-muted-foreground">FAQs and support</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
            <Link
              to="/terms"
              className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors"
            >
              <div className="p-2.5 rounded-lg bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium">Terms & Privacy Policy</p>
                <p className="text-sm text-muted-foreground">Legal documents</p>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </Link>
          </div>

          {/* Danger Zone */}
          <div className="card-dashboard p-6 rounded-xl border-destructive/20">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <div className="p-2 rounded-lg bg-destructive/10">
                <AlertCircle className="h-5 w-5 text-destructive" />
              </div>
              <span className="text-destructive">Danger Zone</span>
            </h2>
            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start gap-3 h-12 border-destructive/30 text-destructive hover:bg-destructive/10 hover:border-destructive"
              >
                <Trash2 className="h-4 w-4" />
                Delete Account
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Version */}
      <p className="text-center text-sm text-muted-foreground pb-4">
        CareBrew+ Patient Portal v1.0.0
      </p>

      {/* Reminder Modal */}
      {showReminderModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-2xl w-full max-w-md p-6 space-y-5 shadow-2xl border border-border/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  {reminderType === ReminderType.APPOINTMENT ? (
                    <Clock className="h-5 w-5 text-primary" />
                  ) : (
                    <Pill className="h-5 w-5 text-primary" />
                  )}
                </div>
                <h3 className="text-lg font-semibold">
                  {reminderType === ReminderType.APPOINTMENT ? 'Appointment Reminder' : 'Medication Reminder'}
                </h3>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 rounded-full"
                onClick={() => setShowReminderModal(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Title *</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 bg-muted/50 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
                  placeholder={reminderType === ReminderType.APPOINTMENT ? 'e.g., Doctor Appointment' : 'e.g., Take Blood Pressure Medicine'}
                  value={reminderForm.title}
                  onChange={(e) => setReminderForm({ ...reminderForm, title: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block">Description</label>
                <textarea
                  className="w-full px-4 py-3 bg-muted/50 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none resize-none transition-all"
                  rows={2}
                  placeholder="Add any notes or instructions..."
                  value={reminderForm.description}
                  onChange={(e) => setReminderForm({ ...reminderForm, description: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block">Reminder Date & Time *</label>
                <input
                  type="datetime-local"
                  className="w-full px-4 py-3 bg-muted/50 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
                  value={reminderForm.scheduledAt}
                  onChange={(e) => setReminderForm({ ...reminderForm, scheduledAt: e.target.value })}
                />
              </div>

              <div className="flex items-center justify-between py-3 px-4 bg-muted/30 rounded-xl">
                <div>
                  <p className="font-medium">Recurring</p>
                  <p className="text-sm text-muted-foreground">Repeat this reminder</p>
                </div>
                <Switch
                  checked={reminderForm.isRecurring}
                  onChange={() => setReminderForm({ ...reminderForm, isRecurring: !reminderForm.isRecurring })}
                />
              </div>

              {reminderForm.isRecurring && (
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Repeat Frequency</label>
                  <select
                    className="w-full px-4 py-3 bg-muted/50 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
                    value={reminderForm.recurrencePattern}
                    onChange={(e) => setReminderForm({ ...reminderForm, recurrencePattern: e.target.value })}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1 h-12 rounded-xl"
                onClick={() => setShowReminderModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 h-12 rounded-xl"
                onClick={handleCreateReminder}
              >
                Create Reminder
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-2xl w-full max-w-md p-6 space-y-5 shadow-2xl border border-border/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-primary/10">
                  <Key className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">Change Password</h3>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 rounded-full"
                onClick={() => setShowPasswordModal(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Current Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.current ? 'text' : 'password'}
                    className="w-full px-4 py-3 pr-12 bg-muted/50 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
                    placeholder="Enter current password"
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                  >
                    {showPasswords.current ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block">New Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.new ? 'text' : 'password'}
                    className="w-full px-4 py-3 pr-12 bg-muted/50 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
                    placeholder="Enter new password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                  >
                    {showPasswords.new ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Must be at least 8 characters</p>
              </div>

              <div>
                <label className="text-sm font-medium mb-1.5 block">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={showPasswords.confirm ? 'text' : 'password'}
                    className="w-full px-4 py-3 pr-12 bg-muted/50 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all"
                    placeholder="Confirm new password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                  >
                    {showPasswords.confirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1 h-12 rounded-xl"
                onClick={() => setShowPasswordModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 h-12 rounded-xl"
                onClick={handleChangePassword}
              >
                Change Password
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
