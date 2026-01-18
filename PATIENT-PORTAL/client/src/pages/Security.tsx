import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { cn, formatDateTime, getRelativeTime } from '@/lib/utils'
import { profileService } from '@/services/profile.service'
import { authService } from '@/services/auth.service'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  Lock,
  Shield,
  Smartphone,
  Key,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Monitor,
  Globe,
  Trash2,
  Download,
  AlertTriangle,
  Fingerprint,
  Mail,
  MessageSquare,
} from 'lucide-react'

interface Session {
  id: string
  device: string
  browser: string
  location: string
  ip: string
  lastActive: string
  current: boolean
}

const mockSessions: Session[] = [
  {
    id: '1',
    device: 'Windows PC',
    browser: 'Chrome 120',
    location: 'New York, US',
    ip: '192.168.1.xxx',
    lastActive: new Date().toISOString(),
    current: true,
  },
  {
    id: '2',
    device: 'iPhone 15',
    browser: 'Safari Mobile',
    location: 'New York, US',
    ip: '192.168.1.xxx',
    lastActive: '2024-01-15T10:30:00',
    current: false,
  },
  {
    id: '3',
    device: 'MacBook Pro',
    browser: 'Firefox 121',
    location: 'Boston, US',
    ip: '10.0.0.xxx',
    lastActive: '2024-01-10T14:20:00',
    current: false,
  },
]

export default function Security() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true)
  const [biometricEnabled, setBiometricEnabled] = useState(false)
  const [loginAlerts, setLoginAlerts] = useState(true)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const passwordStrength = (() => {
    if (!newPassword) return null
    if (newPassword.length < 8) return { label: 'Weak', color: 'destructive', percent: 25 }
    if (newPassword.length < 12) return { label: 'Fair', color: 'warning', percent: 50 }
    if (/[A-Z]/.test(newPassword) && /[0-9]/.test(newPassword) && /[^A-Za-z0-9]/.test(newPassword)) {
      return { label: 'Strong', color: 'success', percent: 100 }
    }
    return { label: 'Good', color: 'info', percent: 75 }
  })()

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    if (!currentPassword || !newPassword) {
      toast.error('Please fill in all fields')
      return
    }

    try {
      await profileService.changePassword({
        currentPassword,
        newPassword,
      })
      toast.success('Password changed successfully')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error: any) {
      console.error('Failed to change password:', error)
      toast.error(error.response?.data?.message || 'Failed to change password')
    }
  }

  const handleEnable2FA = async () => {
    try {
      const response = await authService.enable2FA()
      // Show QR code from response
      setTwoFactorEnabled(true)
      toast.success('2FA enabled successfully')
    } catch (error: any) {
      console.error('Failed to enable 2FA:', error)
      toast.error('Failed to enable 2FA')
    }
  }

  const handleDisable2FA = async () => {
    try {
      await authService.disable2FA()
      setTwoFactorEnabled(false)
      toast.success('2FA disabled successfully')
    } catch (error: any) {
      console.error('Failed to disable 2FA:', error)
      toast.error('Failed to disable 2FA')
    }
  }

  const handleVerify2FA = async (code: string) => {
    try {
      await authService.verify2FA(code)
      toast.success('2FA verified successfully')
    } catch (error: any) {
      console.error('Failed to verify 2FA:', error)
      toast.error('Invalid verification code')
    }
  }

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await profileService.revokeSession(sessionId)
      toast.success('Session revoked successfully')
      // Reload sessions or update state
    } catch (error: any) {
      console.error('Failed to revoke session:', error)
      toast.error('Failed to revoke session')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/settings">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Security & Privacy</h1>
          <p className="text-muted-foreground">Manage your account security settings</p>
        </div>
      </div>

      {/* Security Score */}
      <div className="card-dashboard p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold">Security Score</h2>
            <p className="text-sm text-muted-foreground">Your account security level</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-success">85%</p>
            <Badge variant="success" className="gap-1">
              <Shield className="h-3 w-3" />
              Good
            </Badge>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-4">
          <div className="p-3 rounded-lg bg-success/10 text-center">
            <CheckCircle className="h-5 w-5 text-success mx-auto mb-1" />
            <p className="text-xs">Strong Password</p>
          </div>
          <div className="p-3 rounded-lg bg-success/10 text-center">
            <CheckCircle className="h-5 w-5 text-success mx-auto mb-1" />
            <p className="text-xs">2FA Enabled</p>
          </div>
          <div className="p-3 rounded-lg bg-warning/10 text-center">
            <AlertCircle className="h-5 w-5 text-warning mx-auto mb-1" />
            <p className="text-xs">Recovery Setup</p>
          </div>
          <div className="p-3 rounded-lg bg-muted text-center">
            <Fingerprint className="h-5 w-5 text-muted-foreground mx-auto mb-1" />
            <p className="text-xs">Biometric Off</p>
          </div>
        </div>
      </div>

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
              <Input
                type={showCurrentPassword ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">New Password</label>
            <div className="relative mt-1">
              <Input
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {passwordStrength && (
              <div className="mt-2">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Password strength</span>
                  <span className={`text-${passwordStrength.color}`}>{passwordStrength.label}</span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full bg-${passwordStrength.color} transition-all`}
                    style={{ width: `${passwordStrength.percent}%` }}
                  />
                </div>
              </div>
            )}
          </div>
          <div>
            <label className="text-sm font-medium">Confirm New Password</label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="mt-1"
            />
            {confirmPassword && newPassword !== confirmPassword && (
              <p className="text-xs text-destructive mt-1">Passwords do not match</p>
            )}
          </div>
          <Button disabled={!currentPassword || !newPassword || newPassword !== confirmPassword}>
            Update Password
          </Button>
        </div>
      </div>

      {/* Two-Factor Authentication */}
      <div className="card-dashboard p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-2">
            <Key className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-lg font-semibold">Two-Factor Authentication</h2>
              <p className="text-sm text-muted-foreground">
                Add an extra layer of security to your account
              </p>
            </div>
          </div>
          <button
            onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
            className={cn(
              'w-12 h-6 rounded-full transition-colors relative',
              twoFactorEnabled ? 'bg-primary' : 'bg-muted'
            )}
          >
            <span
              className={cn(
                'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                twoFactorEnabled ? 'translate-x-7' : 'translate-x-1'
              )}
            />
          </button>
        </div>
        {twoFactorEnabled && (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <Smartphone className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Authenticator App</p>
                  <p className="text-sm text-muted-foreground">Google Authenticator</p>
                </div>
              </div>
              <Badge variant="success" className="gap-1">
                <CheckCircle className="h-3 w-3" />
                Active
              </Badge>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex items-center gap-3">
                <MessageSquare className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">SMS Backup</p>
                  <p className="text-sm text-muted-foreground">+1 (555) ***-4567</p>
                </div>
              </div>
              <Badge variant="success" className="gap-1">
                <CheckCircle className="h-3 w-3" />
                Active
              </Badge>
            </div>
          </div>
        )}
      </div>

      {/* Biometric Authentication */}
      <div className="card-dashboard p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Fingerprint className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-lg font-semibold">Biometric Authentication</h2>
              <p className="text-sm text-muted-foreground">
                Use fingerprint or face recognition to sign in
              </p>
            </div>
          </div>
          <button
            onClick={() => setBiometricEnabled(!biometricEnabled)}
            className={cn(
              'w-12 h-6 rounded-full transition-colors relative',
              biometricEnabled ? 'bg-primary' : 'bg-muted'
            )}
          >
            <span
              className={cn(
                'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                biometricEnabled ? 'translate-x-7' : 'translate-x-1'
              )}
            />
          </button>
        </div>
      </div>

      {/* Active Sessions */}
      <div className="card-dashboard p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Monitor className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-lg font-semibold">Active Sessions</h2>
              <p className="text-sm text-muted-foreground">Devices logged into your account</p>
            </div>
          </div>
          <Button variant="outline" size="sm">
            Sign Out All
          </Button>
        </div>
        <div className="space-y-3">
          {mockSessions.map((session) => (
            <div
              key={session.id}
              className={cn(
                'flex items-center justify-between p-3 rounded-lg',
                session.current ? 'bg-primary/5 border border-primary/30' : 'bg-muted/50'
              )}
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted">
                  {session.device.includes('iPhone') ? (
                    <Smartphone className="h-5 w-5" />
                  ) : (
                    <Monitor className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{session.device}</p>
                    {session.current && (
                      <Badge variant="success" className="gap-1">
                        Current
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {session.browser} &bull; {session.location}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Last active: {session.current ? 'Now' : getRelativeTime(session.lastActive)}
                  </p>
                </div>
              </div>
              {!session.current && (
                <Button variant="ghost" size="sm" className="text-destructive">
                  Sign Out
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Login Alerts */}
      <div className="card-dashboard p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-lg font-semibold">Login Alerts</h2>
              <p className="text-sm text-muted-foreground">
                Get notified of new sign-ins to your account
              </p>
            </div>
          </div>
          <button
            onClick={() => setLoginAlerts(!loginAlerts)}
            className={cn(
              'w-12 h-6 rounded-full transition-colors relative',
              loginAlerts ? 'bg-primary' : 'bg-muted'
            )}
          >
            <span
              className={cn(
                'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                loginAlerts ? 'translate-x-7' : 'translate-x-1'
              )}
            />
          </button>
        </div>
      </div>

      {/* Data & Privacy */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          Data & Privacy
        </h2>
        <div className="space-y-3">
          <Button variant="outline" className="w-full justify-start gap-2">
            <Download className="h-4 w-4" />
            Download My Data
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start gap-2 border-destructive/30 text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-4 w-4" />
            Delete All My Data
          </Button>
        </div>
        <div className="mt-4 p-3 rounded-lg bg-warning/10 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-warning mt-0.5" />
          <p className="text-sm text-muted-foreground">
            Deleting your data is permanent and cannot be undone. This will remove all your medical
            records, treatment history, and account information.
          </p>
        </div>
      </div>
    </div>
  )
}
