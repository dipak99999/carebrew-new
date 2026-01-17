import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Shield, Plus, Edit2, Users, Eye, Settings, CreditCard, FileText } from 'lucide-react'

const roles = [
  {
    name: 'Super Admin',
    description: 'Full system access',
    users: 2,
    permissions: ['all'],
  },
  {
    name: 'Admin',
    description: 'System administration',
    users: 4,
    permissions: ['users', 'hospitals', 'analytics', 'billing'],
  },
  {
    name: 'Operations',
    description: 'Day-to-day operations',
    users: 3,
    permissions: ['users', 'hospitals', 'support'],
  },
  {
    name: 'Finance',
    description: 'Financial management',
    users: 2,
    permissions: ['billing', 'analytics', 'reports'],
  },
  {
    name: 'Support',
    description: 'Customer support',
    users: 5,
    permissions: ['users', 'support', 'view_only'],
  },
]

const permissionCategories = [
  { name: 'User Management', icon: Users, permissions: ['View Users', 'Edit Users', 'Delete Users', 'Approve Users'] },
  { name: 'Hospital Management', icon: Settings, permissions: ['View Hospitals', 'Approve Hospitals', 'Edit Settings'] },
  { name: 'Billing & Finance', icon: CreditCard, permissions: ['View Billing', 'Manage Subscriptions', 'Process Refunds'] },
  { name: 'Compliance & Audit', icon: FileText, permissions: ['View Audit Logs', 'Generate Reports', 'Export Data'] },
]

export default function RolesPermissions() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Roles & Permissions</h1>
          <p className="text-muted-foreground">Configure access roles and permissions</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Role
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {roles.map((role) => (
          <Card key={role.name}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">{role.name}</h3>
                </div>
                <Button variant="ghost" size="sm"><Edit2 className="h-4 w-4" /></Button>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{role.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{role.users} users</span>
                </div>
                <Badge variant="outline">{role.permissions.length} permissions</Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Permission Matrix</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {permissionCategories.map((category) => (
              <div key={category.name} className="space-y-3">
                <div className="flex items-center gap-2">
                  <category.icon className="h-5 w-5 text-primary" />
                  <h4 className="font-semibold">{category.name}</h4>
                </div>
                <div className="grid gap-2 pl-7">
                  {category.permissions.map((permission) => (
                    <div key={permission} className="flex items-center justify-between p-2 rounded bg-muted/50">
                      <span className="text-sm">{permission}</span>
                      <Switch defaultChecked />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
