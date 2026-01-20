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

    // For appointments and medications, open the reminder modal when enabling
    if ((id === 'appointments' || id === 'medications') && newEnabled) {
      setReminderType(id === 'appointments' ? ReminderType.APPOINTMENT : ReminderType.MEDICATION)
      setShowReminderModal(true)
    }

    const updatedNotifications = notifications.map((n) =>
      n.id === id ? { ...n, enabled: newEnabled } : n
    )
    setNotifications(updatedNotifications)

    // Save to backend
    try {
      const prefsToSave = updatedNotifications.reduce((acc, n) => ({
        ...acc,
        [n.id]: n.enabled
      }), {})

      await notificationsService.updatePreferences(prefsToSave)

      // Also update reminder preferences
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
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          Notifications
        </h2>
        <div className="space-y-4">
          {[
            { id: 'appointments', label: 'Appointment Reminders', icon: Clock, hasReminder: true },
            { id: 'medications', label: 'Medication Reminders', icon: Pill, hasReminder: true },
            { id: 'messages', label: 'New Messages', icon: MessageSquare, hasReminder: false },
            { id: 'billing', label: 'Billing Updates', icon: DollarSign, hasReminder: false },
            { id: 'marketing', label: 'News & Promotions', icon: Mail, hasReminder: false },
          ].map((item) => {
            const Icon = item.icon
            const setting = notifications.find((n) => n.id === item.id)
            return (
              <div key={item.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <span>{item.label}</span>
                    {item.hasReminder && setting?.enabled && (
                      <p className="text-xs text-muted-foreground">Email reminders enabled</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {item.hasReminder && setting?.enabled && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2"
                      onClick={() => {
                        setReminderType(item.id === 'appointments' ? ReminderType.APPOINTMENT : ReminderType.MEDICATION)
                        setShowReminderModal(true)
                      }}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  )}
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
              onClick={handleSoundToggle}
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
              onClick={handleVibrationToggle}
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

      {/* Upcoming Reminders */}
      {upcomingReminders.length > 0 && (
        <div className="card-dashboard p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Upcoming Reminders
          </h2>
          <div className="space-y-3">
            {upcomingReminders.map((reminder) => (
              <div
                key={reminder.id}
                className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {reminder.type === ReminderType.APPOINTMENT ? (
                    <Clock className="h-5 w-5 text-primary" />
                  ) : (
                    <Pill className="h-5 w-5 text-primary" />
                  )}
                  <div>
                    <p className="font-medium text-sm">{reminder.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(reminder.scheduledAt)}
                      {reminder.isRecurring && ` (${reminder.recurrencePattern})`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleReminder(reminder.id)}
                    className={cn(
                      'w-10 h-5 rounded-full transition-colors relative',
                      reminder.isEnabled ? 'bg-primary' : 'bg-muted'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform',
                        reminder.isEnabled ? 'translate-x-5' : 'translate-x-0.5'
                      )}
                    />
                  </button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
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
                  onClick={() => handleLanguageChange(lang.code)}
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
                  onClick={() => handleCurrencyChange(curr.code)}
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
          <Button variant="outline" className="w-full justify-start gap-2" onClick={handleLogout}>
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

      {/* Reminder Modal */}
      {showReminderModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                {reminderType === ReminderType.APPOINTMENT ? 'Appointment Reminder' : 'Medication Reminder'}
              </h3>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => setShowReminderModal(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Title *</label>
                <input
                  type="text"
                  className="w-full mt-1 px-3 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                  placeholder={reminderType === ReminderType.APPOINTMENT ? 'e.g., Doctor Appointment' : 'e.g., Take Blood Pressure Medicine'}
                  value={reminderForm.title}
                  onChange={(e) => setReminderForm({ ...reminderForm, title: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Description</label>
                <textarea
                  className="w-full mt-1 px-3 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none resize-none"
                  rows={2}
                  placeholder="Add any notes or instructions..."
                  value={reminderForm.description}
                  onChange={(e) => setReminderForm({ ...reminderForm, description: e.target.value })}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Reminder Date & Time *</label>
                <input
                  type="datetime-local"
                  className="w-full mt-1 px-3 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
                  value={reminderForm.scheduledAt}
                  onChange={(e) => setReminderForm({ ...reminderForm, scheduledAt: e.target.value })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Recurring</span>
                </div>
                <button
                  onClick={() => setReminderForm({ ...reminderForm, isRecurring: !reminderForm.isRecurring })}
                  className={cn(
                    'w-12 h-6 rounded-full transition-colors relative',
                    reminderForm.isRecurring ? 'bg-primary' : 'bg-muted'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                      reminderForm.isRecurring ? 'translate-x-7' : 'translate-x-1'
                    )}
                  />
                </button>
              </div>

              {reminderForm.isRecurring && (
                <div>
                  <label className="text-sm font-medium">Repeat</label>
                  <select
                    className="w-full mt-1 px-3 py-2 bg-muted rounded-lg border border-border focus:border-primary focus:outline-none"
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

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowReminderModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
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
