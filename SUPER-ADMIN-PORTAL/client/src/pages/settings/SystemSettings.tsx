import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Settings, Globe, Mail, Shield, Database, Bell, Save } from 'lucide-react'

const settings = {
  general: [
    { name: 'Platform Name', value: 'MediBridge', type: 'text' },
    { name: 'Support Email', value: 'support@medibridge.com', type: 'email' },
    { name: 'Default Timezone', value: 'UTC', type: 'select' },
    { name: 'Default Language', value: 'English', type: 'select' },
  ],
  security: [
    { name: 'Two-Factor Authentication', value: true, type: 'toggle' },
    { name: 'Session Timeout (minutes)', value: '30', type: 'number' },
    { name: 'Password Expiry (days)', value: '90', type: 'number' },
    { name: 'Login Attempt Limit', value: '5', type: 'number' },
  ],
  notifications: [
    { name: 'Email Notifications', value: true, type: 'toggle' },
    { name: 'SMS Notifications', value: true, type: 'toggle' },
    { name: 'Security Alerts', value: true, type: 'toggle' },
    { name: 'Marketing Emails', value: false, type: 'toggle' },
  ],
}

export default function SystemSettings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">System Settings</h1>
          <p className="text-muted-foreground">Global platform configurations</p>
        </div>
        <Button>
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              General Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {settings.general.map((setting) => (
              <div key={setting.name} className="flex items-center justify-between">
                <label className="text-sm font-medium">{setting.name}</label>
                {setting.type === 'text' || setting.type === 'email' ? (
                  <Input className="max-w-xs" defaultValue={setting.value} type={setting.type} />
                ) : (
                  <Select defaultValue={setting.value}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={setting.value}>{setting.value}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {settings.security.map((setting) => (
              <div key={setting.name} className="flex items-center justify-between">
                <label className="text-sm font-medium">{setting.name}</label>
                {setting.type === 'toggle' ? (
                  <Switch defaultChecked={setting.value as boolean} />
                ) : (
                  <Input className="max-w-[100px]" defaultValue={setting.value as string} type="number" />
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notification Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {settings.notifications.map((setting) => (
              <div key={setting.name} className="flex items-center justify-between">
                <label className="text-sm font-medium">{setting.name}</label>
                <Switch defaultChecked={setting.value as boolean} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              System Info
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground">Version</p>
                <p className="font-medium">v2.5.1</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground">Environment</p>
                <Badge variant="success">Production</Badge>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground">Last Deploy</p>
                <p className="font-medium">2024-03-15 14:30 UTC</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm text-muted-foreground">Database</p>
                <Badge variant="success">Connected</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
