import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { notificationsService } from '@/services/notifications.service'
import { remindersService, ReminderType, Reminder } from '@/services/reminders.service'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Bell,
  Globe,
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
  LogOut,
  Trash2,
  AlertCircle,
  Plus,
  X,
  Calendar,
  Pill,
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
  const { logout } = useAuth()
  const [notifications, setNotifications] = useState(notificationSettings)
  const [selectedLanguage, setSelectedLanguage] = useState('en')
  const [selectedCurrency, setSelectedCurrency] = useState('USD')
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [vibrationEnabled, setVibrationEnabled] = useState(true)
  const [loading, setLoading] = useState(true)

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

  const handleLogout = async () => {
    await logout()
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Customize your app experience</p>
      </div>

      {/* Notifications */}
      <div className="card-dashboard p-6 rounded-xl">
        <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/10">
            <Bell className="h-5 w-5 text-primary" />
          </div>
          Notifications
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

      {/* Language & Region */}
      <div className="card-dashboard p-6 rounded-xl">
        <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/10">
            <Globe className="h-5 w-5 text-primary" />
          </div>
          Language & Region
        </h2>
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-3 block">Language</label>
            <div className="grid grid-cols-3 gap-3">
              {languages.slice(0, 6).map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageChange(lang.code)}
                  className={cn(
                    'p-3 rounded-xl border-2 text-sm text-center transition-all duration-200',
                    selectedLanguage === lang.code
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  )}
                >
                  <p className="font-semibold">{lang.native}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{lang.name}</p>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-3 block">Currency</label>
            <div className="grid grid-cols-5 gap-3">
              {currencies.map((curr) => (
                <button
                  key={curr.code}
                  onClick={() => handleCurrencyChange(curr.code)}
                  className={cn(
                    'p-3 rounded-xl border-2 text-center transition-all duration-200',
                    selectedCurrency === curr.code
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  )}
                >
                  <p className="text-xl font-bold">{curr.symbol}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{curr.code}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="card-dashboard rounded-xl overflow-hidden">
        <Link
          to="/settings/security"
          className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors border-b border-border/50"
        >
          <div className="p-2.5 rounded-lg bg-primary/10">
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
          className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors border-b border-border/50"
        >
          <div className="p-2.5 rounded-lg bg-muted">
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
          className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors"
        >
          <div className="p-2.5 rounded-lg bg-muted">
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
            className="w-full justify-start gap-3 h-12"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start gap-3 h-12 border-destructive/30 text-destructive hover:bg-destructive/10 hover:border-destructive"
          >
            <Trash2 className="h-4 w-4" />
            Delete Account
          </Button>
        </div>
      </div>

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
    </div>
  )
}
