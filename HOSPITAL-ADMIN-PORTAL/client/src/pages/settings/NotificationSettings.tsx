import { useState, useEffect } from 'react'
import {
  Bell,
  Mail,
  MessageSquare,
  Smartphone,
  Save,
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  Users,
  FileText,
  Shield,
  Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useNotificationSettings, useUpdateNotificationSettings } from '@/hooks/useSettings'

// Default notification categories structure
const defaultNotificationCategories = [
  {
    id: 'patients',
    name: 'Patient Notifications',
    icon: Users,
    settings: [
      { id: 'new_inquiry', label: 'New patient inquiry', email: true, push: true, sms: false },
      { id: 'admission', label: 'Patient admission', email: true, push: true, sms: true },
      { id: 'discharge', label: 'Patient discharge', email: true, push: false, sms: false },
      { id: 'feedback', label: 'Patient feedback received', email: true, push: true, sms: false },
    ],
  },
  {
    id: 'treatments',
    name: 'Treatment Notifications',
    icon: FileText,
    settings: [
      { id: 'proposal_created', label: 'New treatment proposal', email: true, push: true, sms: false },
      { id: 'proposal_approved', label: 'Proposal approved', email: true, push: true, sms: true },
      { id: 'proposal_rejected', label: 'Proposal rejected', email: true, push: true, sms: false },
      { id: 'treatment_scheduled', label: 'Treatment scheduled', email: true, push: true, sms: true },
    ],
  },
  {
    id: 'billing',
    name: 'Billing Notifications',
    icon: DollarSign,
    settings: [
      { id: 'invoice_created', label: 'Invoice created', email: true, push: false, sms: false },
      { id: 'payment_received', label: 'Payment received', email: true, push: true, sms: false },
      { id: 'payment_overdue', label: 'Payment overdue', email: true, push: true, sms: true },
      { id: 'insurance_claim', label: 'Insurance claim update', email: true, push: false, sms: false },
    ],
  },
  {
    id: 'compliance',
    name: 'Compliance Notifications',
    icon: Shield,
    settings: [
      { id: 'credential_expiring', label: 'Credential expiring soon', email: true, push: true, sms: false },
      { id: 'credential_expired', label: 'Credential expired', email: true, push: true, sms: true },
      { id: 'audit_scheduled', label: 'Audit scheduled', email: true, push: false, sms: false },
      { id: 'compliance_alert', label: 'Compliance alert', email: true, push: true, sms: true },
    ],
  },
  {
    id: 'system',
    name: 'System Notifications',
    icon: Bell,
    settings: [
      { id: 'security_alert', label: 'Security alerts', email: true, push: true, sms: true },
      { id: 'system_update', label: 'System updates', email: true, push: false, sms: false },
      { id: 'backup_complete', label: 'Backup complete', email: false, push: false, sms: false },
      { id: 'integration_error', label: 'Integration errors', email: true, push: true, sms: false },
    ],
  },
]

export default function NotificationSettings() {
  // Fetch notification settings from API
  const { data: notificationData, isLoading } = useNotificationSettings()
  const updateNotificationSettings = useUpdateNotificationSettings()

  const [settings, setSettings] = useState(defaultNotificationCategories)
  const [globalChannels, setGlobalChannels] = useState({
    email: true,
    push: true,
    sms: true,
  })
  const [quietHours, setQuietHours] = useState({
    enabled: false,
    from: '22:00',
    to: '07:00',
  })

  // Update settings when data loads
  useEffect(() => {
    if (notificationData) {
      // Merge API data with default structure
      setSettings(notificationData.categories || defaultNotificationCategories)
      setGlobalChannels(notificationData.globalChannels || { email: true, push: true, sms: true })
      setQuietHours(notificationData.quietHours || { enabled: false, from: '22:00', to: '07:00' })
    }
  }, [notificationData])

  const handleToggle = (categoryId: string, settingId: string, channel: 'email' | 'push' | 'sms') => {
    setSettings((prev) =>
      prev.map((cat) =>
        cat.id === categoryId
          ? {
              ...cat,
              settings: cat.settings.map((s) =>
                s.id === settingId ? { ...s, [channel]: !s[channel] } : s
              ),
            }
          : cat
      )
    )
  }

  const handleSave = () => {
    updateNotificationSettings.mutate({
      categories: settings,
      globalChannels,
      quietHours,
    })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notification Settings</h1>
          <p className="text-muted-foreground">Configure how and when you receive notifications</p>
        </div>
        <Button onClick={handleSave} disabled={updateNotificationSettings.isPending}>
          <Save className="h-4 w-4 mr-2" />
          {updateNotificationSettings.isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      {/* Global Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Channels</CardTitle>
          <CardDescription>Enable or disable notification channels globally</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Mail className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Email</p>
                  <p className="text-sm text-muted-foreground">Receive email notifications</p>
                </div>
              </div>
              <Switch
                checked={globalChannels.email}
                onCheckedChange={(checked) =>
                  setGlobalChannels((prev) => ({ ...prev, email: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-info/10">
                  <Bell className="h-5 w-5 text-info" />
                </div>
                <div>
                  <p className="font-medium">Push</p>
                  <p className="text-sm text-muted-foreground">Browser push notifications</p>
                </div>
              </div>
              <Switch
                checked={globalChannels.push}
                onCheckedChange={(checked) =>
                  setGlobalChannels((prev) => ({ ...prev, push: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-success/10">
                  <Smartphone className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="font-medium">SMS</p>
                  <p className="text-sm text-muted-foreground">Text message alerts</p>
                </div>
              </div>
              <Switch
                checked={globalChannels.sms}
                onCheckedChange={(checked) =>
                  setGlobalChannels((prev) => ({ ...prev, sms: checked }))
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quiet Hours */}
      <Card>
        <CardHeader>
          <CardTitle>Quiet Hours</CardTitle>
          <CardDescription>Pause non-critical notifications during specific hours</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Switch
                id="quiet-hours"
                checked={quietHours.enabled}
                onCheckedChange={(checked) =>
                  setQuietHours((prev) => ({ ...prev, enabled: checked }))
                }
              />
              <Label htmlFor="quiet-hours">Enable quiet hours</Label>
            </div>
            <div className="flex items-center gap-2">
              <Label>From</Label>
              <Select
                value={quietHours.from}
                onValueChange={(value) =>
                  setQuietHours((prev) => ({ ...prev, from: value }))
                }
              >
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 24 }, (_, i) => (
                    <SelectItem key={i} value={`${i.toString().padStart(2, '0')}:00`}>
                      {`${i.toString().padStart(2, '0')}:00`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Label>To</Label>
              <Select
                value={quietHours.to}
                onValueChange={(value) =>
                  setQuietHours((prev) => ({ ...prev, to: value }))
                }
              >
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 24 }, (_, i) => (
                    <SelectItem key={i} value={`${i.toString().padStart(2, '0')}:00`}>
                      {`${i.toString().padStart(2, '0')}:00`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Critical notifications (security alerts, emergencies) will still be delivered.
          </p>
        </CardContent>
      </Card>

      {/* Category Settings */}
      <Tabs defaultValue="patients" className="space-y-4">
        <TabsList className="flex-wrap h-auto gap-2">
          {settings.map((cat) => {
            const Icon = cat.icon
            return (
              <TabsTrigger key={cat.id} value={cat.id} className="gap-2">
                <Icon className="h-4 w-4" />
                {cat.name}
              </TabsTrigger>
            )
          })}
        </TabsList>

        {settings.map((category) => {
          const CategoryIcon = category.icon
          return (
            <TabsContent key={category.id} value={category.id}>
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <CategoryIcon className="h-5 w-5 text-primary" />
                    <CardTitle>{category.name}</CardTitle>
                  </div>
                  <CardDescription>
                    Configure notification preferences for {category.name.toLowerCase()}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="grid grid-cols-4 gap-4 pb-2 border-b text-sm font-medium">
                      <div>Notification</div>
                      <div className="text-center">
                        <Mail className="h-4 w-4 mx-auto" />
                        <span className="text-xs">Email</span>
                      </div>
                      <div className="text-center">
                        <Bell className="h-4 w-4 mx-auto" />
                        <span className="text-xs">Push</span>
                      </div>
                      <div className="text-center">
                        <MessageSquare className="h-4 w-4 mx-auto" />
                        <span className="text-xs">SMS</span>
                      </div>
                    </div>

                    {/* Settings */}
                    {category.settings.map((setting) => (
                      <div
                        key={setting.id}
                        className="grid grid-cols-4 gap-4 items-center py-2"
                      >
                        <div>
                          <span className="text-sm">{setting.label}</span>
                        </div>
                        <div className="flex justify-center">
                          <Switch
                            checked={setting.email}
                            onCheckedChange={() =>
                              handleToggle(category.id, setting.id, 'email')
                            }
                          />
                        </div>
                        <div className="flex justify-center">
                          <Switch
                            checked={setting.push}
                            onCheckedChange={() =>
                              handleToggle(category.id, setting.id, 'push')
                            }
                          />
                        </div>
                        <div className="flex justify-center">
                          <Switch
                            checked={setting.sms}
                            onCheckedChange={() =>
                              handleToggle(category.id, setting.id, 'sms')
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )
        })}
      </Tabs>

      {/* Email Digest */}
      <Card>
        <CardHeader>
          <CardTitle>Email Digest</CardTitle>
          <CardDescription>Receive a summary of notifications instead of individual emails</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Daily Digest</p>
              <p className="text-sm text-muted-foreground">
                Get a daily summary of all notifications
              </p>
            </div>
            <Switch />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Weekly Report</p>
              <p className="text-sm text-muted-foreground">
                Receive a weekly analytics and summary report
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
