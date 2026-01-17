import { useState } from "react"
import { Link } from "react-router-dom"
import {
  Building2,
  Users,
  Handshake,
  Bell,
  ChevronRight,
  Moon,
  Sun,
  Globe,
  Shield,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

interface SettingsSection {
  title: string
  description: string
  icon: React.ReactNode
  href: string
  badge?: string
}

const settingsSections: SettingsSection[] = [
  {
    title: "Agency Profile",
    description: "Manage your agency's public profile, contact info, and branding",
    icon: <Building2 className="h-6 w-6" />,
    href: "/settings/agency-profile",
  },
  {
    title: "Team Management",
    description: "Add, remove, and manage team members and their roles",
    icon: <Users className="h-6 w-6" />,
    href: "/settings/team",
    badge: "5 members",
  },
  {
    title: "Partnerships",
    description: "View and manage hospital partnerships and agreements",
    icon: <Handshake className="h-6 w-6" />,
    href: "/settings/partnerships",
    badge: "3 active",
  },
  {
    title: "Notifications",
    description: "Configure email, SMS, and in-app notification preferences",
    icon: <Bell className="h-6 w-6" />,
    href: "/settings/notifications",
  },
]

interface QuickSetting {
  id: string
  label: string
  description: string
  icon: React.ReactNode
  defaultChecked: boolean
}

const quickSettings: QuickSetting[] = [
  {
    id: "dark-mode",
    label: "Dark Mode",
    description: "Enable dark mode for the portal",
    icon: <Moon className="h-5 w-5" />,
    defaultChecked: false,
  },
  {
    id: "auto-translate",
    label: "Auto-Translate Messages",
    description: "Automatically translate patient messages",
    icon: <Globe className="h-5 w-5" />,
    defaultChecked: true,
  },
  {
    id: "two-factor",
    label: "Two-Factor Authentication",
    description: "Add an extra layer of security",
    icon: <Shield className="h-5 w-5" />,
    defaultChecked: true,
  },
]

export default function SettingsOverview() {
  const [settings, setSettings] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    quickSettings.forEach((setting) => {
      initial[setting.id] = setting.defaultChecked
    })
    return initial
  })

  const handleToggle = (id: string) => {
    setSettings((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage your agency settings, team, and preferences
        </p>
      </div>

      {/* Settings Sections */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Settings Sections</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {settingsSections.map((section) => (
            <Link key={section.href} to={section.href}>
              <Card className="h-full hover:bg-accent/50 transition-colors cursor-pointer group">
                <CardHeader className="flex flex-row items-start gap-4 space-y-0">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    {section.icon}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{section.title}</CardTitle>
                      {section.badge && (
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                          {section.badge}
                        </span>
                      )}
                    </div>
                    <CardDescription>{section.description}</CardDescription>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Quick Settings */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Quick Settings</h2>
        <Card>
          <CardContent className="divide-y">
            {quickSettings.map((setting, index) => (
              <div
                key={setting.id}
                className={`flex items-center justify-between py-4 ${
                  index === 0 ? "pt-6" : ""
                } ${index === quickSettings.length - 1 ? "pb-6" : ""}`}
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-muted text-muted-foreground">
                    {setting.icon}
                  </div>
                  <div className="space-y-0.5">
                    <Label htmlFor={setting.id} className="text-base font-medium cursor-pointer">
                      {setting.label}
                    </Label>
                    <p className="text-sm text-muted-foreground">{setting.description}</p>
                  </div>
                </div>
                <Switch
                  id={setting.id}
                  checked={settings[setting.id]}
                  onCheckedChange={() => handleToggle(setting.id)}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Account Info */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Account Information</h2>
        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Agency ID</p>
                <p className="font-medium">AGN-2024-001</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Account Type</p>
                <p className="font-medium">Premium Partner</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Member Since</p>
                <p className="font-medium">January 15, 2024</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Subscription Status</p>
                <p className="font-medium text-success">Active</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Next Billing Date</p>
                <p className="font-medium">February 15, 2024</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Support Plan</p>
                <p className="font-medium">24/7 Priority Support</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
