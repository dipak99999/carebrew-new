import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useTheme } from '@/components/theme-provider'
import {
  Bell,
  Moon,
  Sun,
  Lock,
  Shield,
  Smartphone,
  Mail,
  MessageSquare,
  Calendar,
  Check,
  Eye,
  EyeOff,
  Key,
  LogOut,
  Trash2,
  AlertCircle,
  Monitor,
  Globe,
  Clock,
} from 'lucide-react'

export default function Settings() {
  const { theme, setTheme } = useTheme()
  const [showPassword, setShowPassword] = useState(false)

  const [notifications, setNotifications] = useState({
    newPatients: true,
    messages: true,
    appointments: true,
    documents: true,
    marketing: false,
  })

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your account preferences</p>
      </div>

      <Tabs defaultValue="notifications">
        <TabsList>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="profile">Profile Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="notifications" className="space-y-6 mt-6">
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Notification Preferences
            </h2>
            <div className="space-y-4">
              {[
                { key: 'newPatients', label: 'New Patient Requests', icon: MessageSquare, desc: 'Get notified when new patients submit inquiries' },
                { key: 'messages', label: 'Patient Messages', icon: Mail, desc: 'Receive alerts for new messages from patients' },
                { key: 'appointments', label: 'Appointment Reminders', icon: Calendar, desc: 'Get reminders before scheduled consultations' },
                { key: 'documents', label: 'Document Uploads', icon: Shield, desc: 'Alert when patients upload new records' },
                { key: 'marketing', label: 'News & Updates', icon: Globe, desc: 'Platform updates and announcements' },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.key} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      <Icon className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{item.label}</p>
                        <p className="text-sm text-muted-foreground">{item.desc}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleNotification(item.key as keyof typeof notifications)}
                      className={cn(
                        'w-12 h-6 rounded-full transition-colors relative',
                        notifications[item.key as keyof typeof notifications] ? 'bg-primary' : 'bg-muted'
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                          notifications[item.key as keyof typeof notifications] ? 'translate-x-7' : 'translate-x-1'
                        )}
                      />
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6 mt-6">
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
                <Monitor className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="font-medium">System</p>
                {theme === 'system' && <Check className="h-4 w-4 mx-auto mt-2 text-primary" />}
              </button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 mt-6">
          {/* Change Password */}
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              Change Password
            </h2>
            <div className="space-y-4 max-w-md">
              <div>
                <label className="text-sm font-medium">Current Password</label>
                <div className="relative mt-1">
                  <Input type={showPassword ? 'text' : 'password'} placeholder="Enter current password" />
                  <button
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">New Password</label>
                <Input type="password" placeholder="Enter new password" className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">Confirm New Password</label>
                <Input type="password" placeholder="Confirm new password" className="mt-1" />
              </div>
              <Button>Update Password</Button>
            </div>
          </div>

          {/* Two-Factor Auth */}
          <div className="card-dashboard p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <Key className="h-5 w-5 text-primary" />
                <div>
                  <h2 className="text-lg font-semibold">Two-Factor Authentication</h2>
                  <p className="text-sm text-muted-foreground">Add extra security to your account</p>
                </div>
              </div>
              <Badge variant="success" className="gap-1">
                <Check className="h-3 w-3" />
                Enabled
              </Badge>
            </div>
          </div>

          {/* Active Sessions */}
          <div className="card-dashboard p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Monitor className="h-5 w-5 text-primary" />
                Active Sessions
              </h2>
              <Button variant="outline" size="sm">Sign Out All</Button>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/30">
                <div className="flex items-center gap-3">
                  <Monitor className="h-5 w-5" />
                  <div>
                    <p className="font-medium">Windows PC - Chrome</p>
                    <p className="text-sm text-muted-foreground">Chennai, India • Current</p>
                  </div>
                </div>
                <Badge variant="success">Active</Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Smartphone className="h-5 w-5" />
                  <div>
                    <p className="font-medium">iPhone 15 - Safari</p>
                    <p className="text-sm text-muted-foreground">Chennai, India • 2 hours ago</p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="text-destructive">Sign Out</Button>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="profile" className="space-y-6 mt-6">
          <div className="card-dashboard p-6">
            <h2 className="text-lg font-semibold mb-4">Contact Information</h2>
            <div className="grid grid-cols-2 gap-4 max-w-2xl">
              <div>
                <label className="text-sm font-medium">Email</label>
                <Input defaultValue="dr.patel@apollo.com" className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">Phone</label>
                <Input defaultValue="+91 98765 43210" className="mt-1" />
              </div>
            </div>
            <Button className="mt-4">Save Changes</Button>
          </div>

          {/* Danger Zone */}
          <div className="card-dashboard p-6 border-destructive/30">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Danger Zone
            </h2>
            <div className="space-y-3">
              <Button variant="outline" className="gap-2">
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
              <Button
                variant="outline"
                className="gap-2 border-destructive/30 text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="h-4 w-4" />
                Delete Account
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
