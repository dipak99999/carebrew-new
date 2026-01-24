import { useState } from "react"
import { Link } from "react-router-dom"
import { useNotificationSettings, useUpdateNotificationSettings } from "@/hooks/useSettings";
import { toast } from "sonner";
import {
  ArrowLeft,
  Bell,
  Mail,
  MessageSquare,
  Smartphone,
  Users,
  Building2,
  CreditCard,
  Settings,
  Save,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type NotificationChannel = "email" | "sms" | "inApp"
type NotificationCategory = "patientUpdates" | "hospitalResponses" | "billing" | "system"
type NotificationFrequency = "realtime" | "daily" | "weekly"

interface NotificationSetting {
  category: NotificationCategory
  label: string
  description: string
  icon: React.ReactNode
  channels: Record<NotificationChannel, boolean>
}

interface NotificationFrequencySetting {
  channel: NotificationChannel
  label: string
  icon: React.ReactNode
  frequency: NotificationFrequency
}

const initialNotificationSettings: NotificationSetting[] = [
  {
    category: "patientUpdates",
    label: "Patient Updates",
    description: "New patient registrations, status changes, and document uploads",
    icon: <Users className="h-5 w-5" />,
    channels: {
      email: true,
      sms: false,
      inApp: true,
    },
  },
  {
    category: "hospitalResponses",
    label: "Hospital Responses",
    description: "Quote responses, appointment confirmations, and treatment updates",
    icon: <Building2 className="h-5 w-5" />,
    channels: {
      email: true,
      sms: true,
      inApp: true,
    },
  },
  {
    category: "billing",
    label: "Billing & Payments",
    description: "Invoice notifications, payment receipts, and commission updates",
    icon: <CreditCard className="h-5 w-5" />,
    channels: {
      email: true,
      sms: false,
      inApp: true,
    },
  },
  {
    category: "system",
    label: "System Notifications",
    description: "Security alerts, maintenance updates, and feature announcements",
    icon: <Settings className="h-5 w-5" />,
    channels: {
      email: true,
      sms: false,
      inApp: true,
    },
  },
]

const initialFrequencySettings: NotificationFrequencySetting[] = [
  {
    channel: "email",
    label: "Email Digest Frequency",
    icon: <Mail className="h-5 w-5" />,
    frequency: "realtime",
  },
  {
    channel: "sms",
    label: "SMS Notification Frequency",
    icon: <Smartphone className="h-5 w-5" />,
    frequency: "realtime",
  },
  {
    channel: "inApp",
    label: "In-App Notification Frequency",
    icon: <Bell className="h-5 w-5" />,
    frequency: "realtime",
  },
]

const channelLabels: Record<NotificationChannel, string> = {
  email: "Email",
  sms: "SMS",
  inApp: "In-App",
}

const channelIcons: Record<NotificationChannel, React.ReactNode> = {
  email: <Mail className="h-4 w-4" />,
  sms: <Smartphone className="h-4 w-4" />,
  inApp: <MessageSquare className="h-4 w-4" />,
}

const frequencyLabels: Record<NotificationFrequency, string> = {
  realtime: "Real-time",
  daily: "Daily Digest",
  weekly: "Weekly Digest",
}

export default function Notifications() {
  const [notificationSettings, setNotificationSettings] = useState<NotificationSetting[]>(
    initialNotificationSettings
  )
  const [frequencySettings, setFrequencySettings] = useState<NotificationFrequencySetting[]>(
    initialFrequencySettings
  )
  const [isSaving, setIsSaving] = useState(false)

  const handleToggle = (categoryIndex: number, channel: NotificationChannel) => {
    setNotificationSettings((prev) =>
      prev.map((setting, index) => {
        if (index === categoryIndex) {
          return {
            ...setting,
            channels: {
              ...setting.channels,
              [channel]: !setting.channels[channel],
            },
          }
        }
        return setting
      })
    )
  }

  const handleFrequencyChange = (
    channelIndex: number,
    frequency: NotificationFrequency
  ) => {
    setFrequencySettings((prev) =>
      prev.map((setting, index) => {
        if (index === channelIndex) {
          return { ...setting, frequency }
        }
        return setting
      })
    )
  }

  const handleEnableAll = (channel: NotificationChannel) => {
    setNotificationSettings((prev) =>
      prev.map((setting) => ({
        ...setting,
        channels: {
          ...setting.channels,
          [channel]: true,
        },
      }))
    )
  }

  const handleDisableAll = (channel: NotificationChannel) => {
    setNotificationSettings((prev) =>
      prev.map((setting) => ({
        ...setting,
        channels: {
          ...setting.channels,
          [channel]: false,
        },
      }))
    )
  }

  const handleSave = async () => {
    setIsSaving(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsSaving(false)
    // Show success toast here
  }

  const getChannelEnabledCount = (channel: NotificationChannel) => {
    return notificationSettings.filter((s) => s.channels[channel]).length
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/settings">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notification Preferences</h1>
          <p className="text-muted-foreground">
            Configure how and when you receive notifications
          </p>
        </div>
      </div>

      {/* Channel Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        {(["email", "sms", "inApp"] as NotificationChannel[]).map((channel) => (
          <Card key={channel}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    {channelIcons[channel]}
                  </div>
                  <div>
                    <p className="font-medium">{channelLabels[channel]}</p>
                    <p className="text-sm text-muted-foreground">
                      {getChannelEnabledCount(channel)} of {notificationSettings.length} enabled
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEnableAll(channel)}
                    className="text-xs"
                  >
                    All On
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDisableAll(channel)}
                    className="text-xs"
                  >
                    All Off
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Notification Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Categories</CardTitle>
          <CardDescription>
            Choose which types of notifications you want to receive through each channel
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Header Row */}
            <div className="grid grid-cols-[1fr,auto] gap-4 pb-4 border-b">
              <div></div>
              <div className="flex gap-8">
                {(["email", "sms", "inApp"] as NotificationChannel[]).map((channel) => (
                  <div
                    key={channel}
                    className="w-16 text-center text-sm font-medium text-muted-foreground"
                  >
                    {channelLabels[channel]}
                  </div>
                ))}
              </div>
            </div>

            {/* Notification Settings */}
            {notificationSettings.map((setting, categoryIndex) => (
              <div
                key={setting.category}
                className="grid grid-cols-[1fr,auto] gap-4 items-center py-4 border-b last:border-0"
              >
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-muted text-muted-foreground mt-0.5">
                    {setting.icon}
                  </div>
                  <div>
                    <Label className="text-base font-medium">{setting.label}</Label>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {setting.description}
                    </p>
                  </div>
                </div>
                <div className="flex gap-8">
                  {(["email", "sms", "inApp"] as NotificationChannel[]).map((channel) => (
                    <div key={channel} className="w-16 flex justify-center">
                      <Switch
                        checked={setting.channels[channel]}
                        onCheckedChange={() => handleToggle(categoryIndex, channel)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Frequency Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Frequency</CardTitle>
          <CardDescription>
            Control how often you receive notification digests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {frequencySettings.map((setting, index) => (
              <div
                key={setting.channel}
                className="flex items-center justify-between py-4 border-b last:border-0"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                    {setting.icon}
                  </div>
                  <div>
                    <Label className="text-base font-medium">{setting.label}</Label>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      How often to receive {channelLabels[setting.channel].toLowerCase()}{" "}
                      notifications
                    </p>
                  </div>
                </div>
                <Select
                  value={setting.frequency}
                  onValueChange={(value: NotificationFrequency) =>
                    handleFrequencyChange(index, value)
                  }
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="realtime">Real-time</SelectItem>
                    <SelectItem value="daily">Daily Digest</SelectItem>
                    <SelectItem value="weekly">Weekly Digest</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quiet Hours */}
      <Card>
        <CardHeader>
          <CardTitle>Quiet Hours</CardTitle>
          <CardDescription>
            Set times when you don't want to receive notifications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <Label className="text-base font-medium">Enable Quiet Hours</Label>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Pause non-urgent notifications during specified hours
                </p>
              </div>
            </div>
            <Switch />
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div className="space-y-2">
              <Label htmlFor="quiet-start">Start Time</Label>
              <Select defaultValue="22:00">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 24 }, (_, i) => {
                    const hour = i.toString().padStart(2, "0")
                    return (
                      <SelectItem key={hour} value={`${hour}:00`}>
                        {hour}:00
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quiet-end">End Time</Label>
              <Select defaultValue="08:00">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 24 }, (_, i) => {
                    const hour = i.toString().padStart(2, "0")
                    return (
                      <SelectItem key={hour} value={`${hour}:00`}>
                        {hour}:00
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-4">
        <Link to="/settings">
          <Button variant="outline">Cancel</Button>
        </Link>
        <Button onClick={handleSave} disabled={isSaving}>
          <Save className="h-4 w-4 mr-2" />
          {isSaving ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </div>
  )
}
