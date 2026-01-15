import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Settings,
  User,
  Building2,
  Bell,
  Shield,
  Palette,
  Database,
  Globe,
  Mail,
  Phone,
  MapPin,
  Save,
  Camera,
  Key,
  Smartphone,
  Monitor,
  Moon,
  Sun,
  Clock,
  Languages,
  CreditCard,
  FileText,
  Users,
  Lock,
  AlertTriangle,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useTheme } from "next-themes";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const { theme, setTheme } = useTheme();

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight text-primary">
              Settings
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage your account and system preferences
            </p>
          </div>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>

        {/* Settings Tabs */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="border-b border-border">
              <TabsList className="w-full justify-start rounded-none bg-transparent p-0 h-auto">
                <TabsTrigger
                  value="profile"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-4"
                >
                  <User className="w-4 h-4 mr-2" />
                  Profile
                </TabsTrigger>
                <TabsTrigger
                  value="hospital"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-4"
                >
                  <Building2 className="w-4 h-4 mr-2" />
                  Hospital
                </TabsTrigger>
                <TabsTrigger
                  value="notifications"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-4"
                >
                  <Bell className="w-4 h-4 mr-2" />
                  Notifications
                </TabsTrigger>
                <TabsTrigger
                  value="appearance"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-4"
                >
                  <Palette className="w-4 h-4 mr-2" />
                  Appearance
                </TabsTrigger>
                <TabsTrigger
                  value="security"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-4"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Security
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="profile" className="p-6 space-y-6">
              <ProfileSettings />
            </TabsContent>

            <TabsContent value="hospital" className="p-6 space-y-6">
              <HospitalSettings />
            </TabsContent>

            <TabsContent value="notifications" className="p-6 space-y-6">
              <NotificationSettings />
            </TabsContent>

            <TabsContent value="appearance" className="p-6 space-y-6">
              <AppearanceSettings theme={theme} setTheme={setTheme} />
            </TabsContent>

            <TabsContent value="security" className="p-6 space-y-6">
              <SecuritySettings />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}

function ProfileSettings() {
  return (
    <>
      <div className="flex items-start gap-6">
        <div className="relative">
          <div className="w-24 h-24 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold">
            SC
          </div>
          <Button size="icon" variant="outline" className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full">
            <Camera className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex-1 space-y-1">
          <h3 className="text-lg font-semibold">Dr. Sarah Chen</h3>
          <p className="text-sm text-muted-foreground">Senior Cardiologist</p>
          <Badge className="bg-success/10 text-success">Active</Badge>
        </div>
      </div>

      <div className="border-t border-border pt-6">
        <h4 className="font-semibold text-foreground mb-4">Personal Information</h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">First Name</label>
            <Input defaultValue="Sarah" />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Last Name</label>
            <Input defaultValue="Chen" />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Email</label>
            <Input defaultValue="sarah.chen@carebrew.com" type="email" />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Phone</label>
            <Input defaultValue="+91 98765 43210" type="tel" />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Department</label>
            <Select defaultValue="cardiology">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cardiology">Cardiology</SelectItem>
                <SelectItem value="neurology">Neurology</SelectItem>
                <SelectItem value="orthopedics">Orthopedics</SelectItem>
                <SelectItem value="general">General Medicine</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Employee ID</label>
            <Input defaultValue="EMP-2024-001" disabled />
          </div>
        </div>
      </div>
    </>
  );
}

function HospitalSettings() {
  return (
    <>
      <div className="space-y-2">
        <h4 className="font-semibold text-foreground">Hospital Information</h4>
        <p className="text-sm text-muted-foreground">Update your hospital details and contact information</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 space-y-2">
          <label className="text-sm text-muted-foreground">Hospital Name</label>
          <Input defaultValue="CareBrew+ Hospital" />
        </div>
        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">Registration Number</label>
          <Input defaultValue="HOSP-2024-00123" />
        </div>
        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">License Number</label>
          <Input defaultValue="LIC-MH-2024-5678" />
        </div>
        <div className="col-span-2 space-y-2">
          <label className="text-sm text-muted-foreground">Address</label>
          <Input defaultValue="123 Healthcare Avenue, Mumbai - 400001" />
        </div>
        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">Phone</label>
          <Input defaultValue="+91 22 1234 5678" />
        </div>
        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">Email</label>
          <Input defaultValue="contact@carebrew.com" />
        </div>
      </div>

      <div className="border-t border-border pt-6">
        <h4 className="font-semibold text-foreground mb-4">Certifications</h4>
        <div className="flex flex-wrap gap-3">
          <Badge variant="outline" className="bg-success/10 text-success border-success/20">
            <Shield className="w-3 h-3 mr-1" />
            HIPAA Compliant
          </Badge>
          <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
            <Shield className="w-3 h-3 mr-1" />
            ISO 27001
          </Badge>
          <Badge variant="outline" className="bg-info/10 text-info border-info/20">
            <Shield className="w-3 h-3 mr-1" />
            NABH Accredited
          </Badge>
        </div>
      </div>
    </>
  );
}

function NotificationSettings() {
  return (
    <>
      <div className="space-y-2">
        <h4 className="font-semibold text-foreground">Notification Preferences</h4>
        <p className="text-sm text-muted-foreground">Choose how you want to be notified</p>
      </div>

      <div className="space-y-4">
        <SettingToggle
          title="Critical Alerts"
          description="Receive immediate notifications for critical patient alerts"
          defaultChecked={true}
        />
        <SettingToggle
          title="Appointment Reminders"
          description="Get notified about upcoming appointments"
          defaultChecked={true}
        />
        <SettingToggle
          title="Lab Results Ready"
          description="Notify when lab results are available"
          defaultChecked={true}
        />
        <SettingToggle
          title="New Messages"
          description="Receive notifications for new messages"
          defaultChecked={true}
        />
        <SettingToggle
          title="System Updates"
          description="Get notified about system maintenance and updates"
          defaultChecked={false}
        />
        <SettingToggle
          title="Email Notifications"
          description="Receive notifications via email"
          defaultChecked={true}
        />
        <SettingToggle
          title="SMS Notifications"
          description="Receive critical notifications via SMS"
          defaultChecked={false}
        />
      </div>
    </>
  );
}

function AppearanceSettings({ theme, setTheme }: { theme: string | undefined; setTheme: (theme: string) => void }) {
  return (
    <>
      <div className="space-y-2">
        <h4 className="font-semibold text-foreground">Appearance Settings</h4>
        <p className="text-sm text-muted-foreground">Customize the look and feel of your dashboard</p>
      </div>

      <div className="space-y-6">
        <div className="space-y-4">
          <label className="text-sm font-medium text-foreground">Theme</label>
          <div className="grid grid-cols-3 gap-4">
            <button
              onClick={() => setTheme("light")}
              className={cn(
                "p-4 rounded-xl border-2 transition-all",
                theme === "light" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
              )}
            >
              <Sun className="w-6 h-6 mx-auto mb-2 text-warning" />
              <span className="text-sm font-medium">Light</span>
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={cn(
                "p-4 rounded-xl border-2 transition-all",
                theme === "dark" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
              )}
            >
              <Moon className="w-6 h-6 mx-auto mb-2 text-purple" />
              <span className="text-sm font-medium">Dark</span>
            </button>
            <button
              onClick={() => setTheme("system")}
              className={cn(
                "p-4 rounded-xl border-2 transition-all",
                theme === "system" ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
              )}
            >
              <Monitor className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
              <span className="text-sm font-medium">System</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Language</label>
            <Select defaultValue="en">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="hi">Hindi</SelectItem>
                <SelectItem value="mr">Marathi</SelectItem>
                <SelectItem value="ta">Tamil</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Timezone</label>
            <Select defaultValue="ist">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ist">IST (UTC+5:30)</SelectItem>
                <SelectItem value="pst">PST (UTC-8)</SelectItem>
                <SelectItem value="est">EST (UTC-5)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Date Format</label>
            <Select defaultValue="dmy">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
                <SelectItem value="mdy">MM/DD/YYYY</SelectItem>
                <SelectItem value="ymd">YYYY-MM-DD</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Time Format</label>
            <Select defaultValue="12h">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="12h">12 Hour</SelectItem>
                <SelectItem value="24h">24 Hour</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <SettingToggle
          title="Compact Mode"
          description="Use compact layout for tables and lists"
          defaultChecked={false}
        />
        <SettingToggle
          title="Show Animations"
          description="Enable animations and transitions"
          defaultChecked={true}
        />
      </div>
    </>
  );
}

function SecuritySettings() {
  return (
    <>
      <div className="space-y-2">
        <h4 className="font-semibold text-foreground">Security Settings</h4>
        <p className="text-sm text-muted-foreground">Manage your account security preferences</p>
      </div>

      <div className="space-y-6">
        <div className="p-4 rounded-xl bg-muted/50 border border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Key className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">Password</p>
                <p className="text-xs text-muted-foreground">Last changed 30 days ago</p>
              </div>
            </div>
            <Button variant="outline" size="sm">Change Password</Button>
          </div>
        </div>

        <SettingToggle
          title="Two-Factor Authentication"
          description="Add an extra layer of security to your account"
          defaultChecked={true}
        />

        <SettingToggle
          title="Login Notifications"
          description="Get notified of new login attempts"
          defaultChecked={true}
        />

        <SettingToggle
          title="Session Timeout"
          description="Automatically log out after 30 minutes of inactivity"
          defaultChecked={true}
        />

        <div className="border-t border-border pt-6">
          <h4 className="font-semibold text-foreground mb-4">Active Sessions</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
              <div className="flex items-center gap-3">
                <Monitor className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Windows PC - Chrome</p>
                  <p className="text-xs text-muted-foreground">Mumbai, India • Current session</p>
                </div>
              </div>
              <Badge className="bg-success/10 text-success">Active</Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">iPhone 14 Pro - Safari</p>
                  <p className="text-xs text-muted-foreground">Mumbai, India • 2 hours ago</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" className="text-destructive">
                Revoke
              </Button>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
              <div>
                <h4 className="font-semibold text-destructive">Danger Zone</h4>
                <p className="text-sm text-destructive/70 mt-1">
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                <Button variant="outline" className="mt-3 border-destructive/30 text-destructive hover:bg-destructive/10">
                  Delete Account
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function SettingToggle({
  title,
  description,
  defaultChecked,
}: {
  title: string;
  description: string;
  defaultChecked: boolean;
}) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border">
      <div>
        <p className="font-medium text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch defaultChecked={defaultChecked} />
    </div>
  );
}
