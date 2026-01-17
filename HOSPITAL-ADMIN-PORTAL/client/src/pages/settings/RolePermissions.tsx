import { useState } from 'react'
import {
  Shield,
  Plus,
  Edit,
  Trash2,
  Check,
  X,
  Users,
  ChevronDown,
  ChevronRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { cn } from '@/lib/utils'

// Mock roles and permissions
const roles = [
  {
    id: 'admin',
    name: 'Admin',
    description: 'Full system access with all permissions',
    users: 2,
    isSystem: true,
  },
  {
    id: 'doctor',
    name: 'Doctor',
    description: 'Medical staff with patient management access',
    users: 15,
    isSystem: true,
  },
  {
    id: 'nurse',
    name: 'Nurse',
    description: 'Nursing staff with limited patient access',
    users: 25,
    isSystem: true,
  },
  {
    id: 'finance',
    name: 'Finance',
    description: 'Financial management and billing access',
    users: 5,
    isSystem: true,
  },
  {
    id: 'staff',
    name: 'Staff',
    description: 'General staff with basic access',
    users: 10,
    isSystem: false,
  },
]

const permissionGroups = [
  {
    name: 'Patients',
    permissions: [
      { id: 'patients.view', name: 'View Patients', description: 'View patient list and details' },
      { id: 'patients.create', name: 'Create Patients', description: 'Add new patients' },
      { id: 'patients.edit', name: 'Edit Patients', description: 'Modify patient information' },
      { id: 'patients.delete', name: 'Delete Patients', description: 'Remove patient records' },
    ],
  },
  {
    name: 'Doctors',
    permissions: [
      { id: 'doctors.view', name: 'View Doctors', description: 'View doctor profiles' },
      { id: 'doctors.create', name: 'Add Doctors', description: 'Onboard new doctors' },
      { id: 'doctors.edit', name: 'Edit Doctors', description: 'Modify doctor information' },
      { id: 'doctors.credentials', name: 'Manage Credentials', description: 'Verify doctor credentials' },
    ],
  },
  {
    name: 'Treatments',
    permissions: [
      { id: 'treatments.view', name: 'View Proposals', description: 'View treatment proposals' },
      { id: 'treatments.create', name: 'Create Proposals', description: 'Create new proposals' },
      { id: 'treatments.approve', name: 'Approve Proposals', description: 'Approve/reject proposals' },
      { id: 'treatments.costs', name: 'Manage Costs', description: 'Configure treatment costs' },
    ],
  },
  {
    name: 'Billing',
    permissions: [
      { id: 'billing.view', name: 'View Invoices', description: 'View billing information' },
      { id: 'billing.create', name: 'Create Invoices', description: 'Generate new invoices' },
      { id: 'billing.payments', name: 'Record Payments', description: 'Process payments' },
      { id: 'billing.reports', name: 'Financial Reports', description: 'Access revenue reports' },
    ],
  },
  {
    name: 'Settings',
    permissions: [
      { id: 'settings.hospital', name: 'Hospital Settings', description: 'Modify hospital profile' },
      { id: 'settings.users', name: 'User Management', description: 'Manage users and roles' },
      { id: 'settings.integrations', name: 'Integrations', description: 'Configure integrations' },
    ],
  },
]

// Mock permission matrix (which roles have which permissions)
const permissionMatrix: Record<string, string[]> = {
  admin: permissionGroups.flatMap((g) => g.permissions.map((p) => p.id)),
  doctor: [
    'patients.view', 'patients.create', 'patients.edit',
    'doctors.view',
    'treatments.view', 'treatments.create',
    'billing.view',
  ],
  nurse: [
    'patients.view', 'patients.edit',
    'doctors.view',
    'treatments.view',
  ],
  finance: [
    'patients.view',
    'billing.view', 'billing.create', 'billing.payments', 'billing.reports',
  ],
  staff: [
    'patients.view',
    'doctors.view',
    'treatments.view',
  ],
}

export default function RolePermissions() {
  const [selectedRole, setSelectedRole] = useState('admin')
  const [expandedGroups, setExpandedGroups] = useState<string[]>(
    permissionGroups.map((g) => g.name)
  )

  const toggleGroup = (groupName: string) => {
    setExpandedGroups((prev) =>
      prev.includes(groupName)
        ? prev.filter((g) => g !== groupName)
        : [...prev, groupName]
    )
  }

  const hasPermission = (permissionId: string) => {
    return permissionMatrix[selectedRole]?.includes(permissionId)
  }

  const currentRole = roles.find((r) => r.id === selectedRole)

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Role Permissions</h1>
          <p className="text-muted-foreground">Configure role-based access control</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Role
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Roles List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Roles</CardTitle>
            <CardDescription>Select a role to edit permissions</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {roles.map((role) => (
                <div
                  key={role.id}
                  className={cn(
                    'p-4 cursor-pointer transition-colors hover:bg-muted/50',
                    selectedRole === role.id && 'bg-primary/5 border-l-2 border-primary'
                  )}
                  onClick={() => setSelectedRole(role.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className={cn(
                        'h-4 w-4',
                        selectedRole === role.id ? 'text-primary' : 'text-muted-foreground'
                      )} />
                      <span className="font-medium">{role.name}</span>
                    </div>
                    {role.isSystem && (
                      <Badge variant="outline" className="text-xs">System</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{role.description}</p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                    <Users className="h-3 w-3" />
                    {role.users} users
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Permissions Matrix */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  {currentRole?.name} Permissions
                </CardTitle>
                <CardDescription>{currentRole?.description}</CardDescription>
              </div>
              {!currentRole?.isSystem && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button variant="outline" size="sm" className="text-destructive">
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {permissionGroups.map((group) => {
              const isExpanded = expandedGroups.includes(group.name)
              const groupPermissions = group.permissions
              const activeCount = groupPermissions.filter((p) =>
                hasPermission(p.id)
              ).length

              return (
                <Collapsible
                  key={group.name}
                  open={isExpanded}
                  onOpenChange={() => toggleGroup(group.name)}
                >
                  <CollapsibleTrigger asChild>
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg cursor-pointer hover:bg-muted transition-colors">
                      <div className="flex items-center gap-2">
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                        <span className="font-medium">{group.name}</span>
                      </div>
                      <Badge variant="outline">
                        {activeCount}/{groupPermissions.length}
                      </Badge>
                    </div>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3">
                      {groupPermissions.map((permission) => {
                        const isActive = hasPermission(permission.id)
                        return (
                          <div
                            key={permission.id}
                            className={cn(
                              'flex items-start gap-3 p-3 rounded-lg border transition-colors',
                              isActive ? 'bg-success/5 border-success/20' : 'hover:bg-muted/50'
                            )}
                          >
                            <Checkbox
                              checked={isActive}
                              disabled={currentRole?.isSystem}
                              className="mt-0.5"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">{permission.name}</span>
                                {isActive ? (
                                  <Check className="h-3 w-3 text-success" />
                                ) : (
                                  <X className="h-3 w-3 text-muted-foreground" />
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {permission.description}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              )
            })}

            {currentRole?.isSystem && (
              <div className="p-4 bg-warning/10 rounded-lg border border-warning/20">
                <p className="text-sm text-warning">
                  System roles cannot be modified. Create a custom role if you need different permissions.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
