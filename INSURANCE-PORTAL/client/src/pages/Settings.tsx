import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { usersService } from '@/services/users.service'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import {
  Settings as SettingsIcon,
  Building2,
  Users,
  Shield,
  Bell,
  Link,
  Save,
  Plus,
  Trash2,
  Edit,
  Check,
  Loader2,
} from 'lucide-react'
import type { User } from '@/types'

// Fallback data
const fallbackUsers = [
  { id: '1', firstName: 'Sarah', lastName: 'Johnson', email: 'sarah.j@globalhealth.com', role: 'admin' as const, isActive: true },
  { id: '2', firstName: 'Michael', lastName: 'Chen', email: 'michael.c@globalhealth.com', role: 'claims_processor' as const, isActive: true },
]

const verificationRules = [
  { id: '1', name: 'Auto-approve under $5,000', condition: 'amount < 5000', enabled: true },
  { id: '2', name: 'Auto-approve verified providers', condition: 'provider.verified && amount < 20000', enabled: true },
  { id: '3', name: 'Flag high-value claims', condition: 'amount > 50000', enabled: true },
  { id: '4', name: 'Flag unverified providers', condition: '!provider.verified', enabled: true },
]

const roleLabels: Record<string, string> = {
  admin: 'Admin',
  claims_processor: 'Claims Processor',
  fraud_analyst: 'Fraud Analyst',
  payment_processor: 'Payment Processor',
  auditor: 'Auditor',
}

export default function Settings() {
  const queryClient = useQueryClient()

  // Fetch users
  const { data: usersResponse, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await usersService.getUsers()
      return response
    },
  })

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: (id: string) => usersService.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('User removed')
    },
    onError: () => toast.error('Failed to remove user'),
  })

  // Toggle status mutation
  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      usersService.toggleUserStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('User status updated')
    },
    onError: () => toast.error('Failed to update status'),
  })

  const users: any[] = usersResponse?.data || fallbackUsers

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <SettingsIcon className="h-6 w-6 text-primary" />
          Settings
        </h1>
        <p className="text-muted-foreground">
          Manage your organization settings and preferences
        </p>
      </div>

      <Tabs defaultValue="company" className="space-y-6">
        <TabsList>
          <TabsTrigger value="company">Company Profile</TabsTrigger>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="rules">Verification Rules</TabsTrigger>
          <TabsTrigger value="api">API Integration</TabsTrigger>
        </TabsList>

        {/* Company Profile */}
        <TabsContent value="company">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Company Profile
              </CardTitle>
              <CardDescription>
                Update your organization's details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Company Name</label>
                  <Input defaultValue="Global Health Insurance" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Company ID</label>
                  <Input defaultValue="GHI-2024-001" disabled className="bg-muted" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input defaultValue="claims@globalhealth.com" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Phone</label>
                  <Input defaultValue="+1 (555) 123-4567" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">Address</label>
                  <Input defaultValue="123 Insurance Plaza, New York, NY 10001" />
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => toast.success('Profile saved')}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* User Management */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    User Management
                  </CardTitle>
                  <CardDescription>
                    Manage team members and their access
                  </CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add User
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="space-y-4">
                  {users.map((user: any) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-border/50"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="font-semibold text-primary">
                            {(user.firstName?.[0] || '')}{(user.lastName?.[0] || '')}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{user.firstName} {user.lastName}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant={user.role === 'admin' ? 'default' : 'outline'}>
                          {roleLabels[user.role] || user.role}
                        </Badge>
                        <Badge
                          variant={user.isActive ? 'success' : 'secondary'}
                          className="cursor-pointer"
                          onClick={() => toggleStatusMutation.mutate({ id: user.id, isActive: !user.isActive })}
                        >
                          {user.isActive ? 'active' : 'inactive'}
                        </Badge>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => deleteUserMutation.mutate(user.id)}
                            disabled={deleteUserMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {users.length === 0 && (
                    <p className="text-center py-8 text-muted-foreground">No users found.</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Verification Rules */}
        <TabsContent value="rules">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary" />
                    Verification Rules
                  </CardTitle>
                  <CardDescription>
                    Configure auto-approval and flagging rules
                  </CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Rule
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {verificationRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-border/50"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${rule.enabled ? 'bg-success' : 'bg-muted'}`} />
                      <div>
                        <p className="font-medium">{rule.name}</p>
                        <p className="text-sm text-muted-foreground font-mono">{rule.condition}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant={rule.enabled ? 'success' : 'secondary'}>
                        {rule.enabled ? 'Enabled' : 'Disabled'}
                      </Badge>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Integration */}
        <TabsContent value="api">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link className="h-5 w-5 text-primary" />
                API Integration
              </CardTitle>
              <CardDescription>
                Connect to your internal systems
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="font-medium">API Key</p>
                    <p className="text-sm text-muted-foreground">Use this key to authenticate API requests</p>
                  </div>
                  <Button variant="outline" size="sm">Regenerate</Button>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    value="sk_live_PLACEHOLDER_KEY"
                    readOnly
                    className="font-mono"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      navigator.clipboard.writeText('sk_live_PLACEHOLDER_KEY')
                      toast.success('API key copied!')
                    }}
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-semibold">Webhook Endpoints</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-4">
                    <Badge variant="success">Active</Badge>
                    <span className="font-mono text-sm">https://api.globalhealth.com/webhooks/claims</span>
                    <Button variant="ghost" size="sm">Edit</Button>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge variant="success">Active</Badge>
                    <span className="font-mono text-sm">https://api.globalhealth.com/webhooks/payments</span>
                    <Button variant="ghost" size="sm">Edit</Button>
                  </div>
                </div>
                <Button variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Webhook
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
