import { useState, useMemo } from 'react'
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
  Loader2,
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
import { useRoles, usePermissions, useUpdateRolePermissions } from '@/hooks/useSettings'

export default function RolePermissions() {
  // Fetch roles and permissions
  const { data: roles, isLoading: rolesLoading } = useRoles()
  const { data: permissions, isLoading: permissionsLoading } = usePermissions()
  const updateRolePermissions = useUpdateRolePermissions()

  const [selectedRoleId, setSelectedRoleId] = useState<string>('')
  const [expandedGroups, setExpandedGroups] = useState<string[]>([])
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])

  // Initialize selected role and permissions
  useState(() => {
    if (roles && roles.length > 0 && !selectedRoleId) {
      const firstRole = roles[0]
      setSelectedRoleId(firstRole.id)
      setSelectedPermissions(firstRole.permissions.map((p) => p.id))
    }
  })

  // Update selected permissions when role changes
  useState(() => {
    if (selectedRoleId && roles) {
      const role = roles.find((r) => r.id === selectedRoleId)
      if (role) {
        setSelectedPermissions(role.permissions.map((p) => p.id))
      }
    }
  })

  // Group permissions by resource
  const permissionGroups = useMemo(() => {
    if (!permissions) return []

    const groups: Record<string, typeof permissions> = {}
    permissions.forEach((permission) => {
      if (!groups[permission.resource]) {
        groups[permission.resource] = []
      }
      groups[permission.resource].push(permission)
    })

    return Object.entries(groups).map(([name, perms]) => ({
      name,
      permissions: perms,
    }))
  }, [permissions])

  // Initialize expanded groups
  useState(() => {
    if (permissionGroups.length > 0 && expandedGroups.length === 0) {
      setExpandedGroups(permissionGroups.map((g) => g.name))
    }
  })

  const toggleGroup = (groupName: string) => {
    setExpandedGroups((prev) =>
      prev.includes(groupName)
        ? prev.filter((g) => g !== groupName)
        : [...prev, groupName]
    )
  }

  const togglePermission = (permissionId: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permissionId)
        ? prev.filter((id) => id !== permissionId)
        : [...prev, permissionId]
    )
  }

  const hasPermission = (permissionId: string) => {
    return selectedPermissions.includes(permissionId)
  }

  const handleSavePermissions = () => {
    if (selectedRoleId) {
      updateRolePermissions.mutate({
        roleId: selectedRoleId,
        permissionIds: selectedPermissions,
      })
    }
  }

  const currentRole = roles?.find((r) => r.id === selectedRoleId)

  if (rolesLoading || permissionsLoading) {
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
              {roles?.map((role) => (
                <div
                  key={role.id}
                  className={cn(
                    'p-4 cursor-pointer transition-colors hover:bg-muted/50',
                    selectedRoleId === role.id && 'bg-primary/5 border-l-2 border-primary'
                  )}
                  onClick={() => setSelectedRoleId(role.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className={cn(
                        'h-4 w-4',
                        selectedRoleId === role.id ? 'text-primary' : 'text-muted-foreground'
                      )} />
                      <span className="font-medium">{role.name}</span>
                    </div>
                    {role.level <= 10 && (
                      <Badge variant="outline" className="text-xs">System</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{role.description || 'No description'}</p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                    <Shield className="h-3 w-3" />
                    Level {role.level}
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
              <div className="flex gap-2">
                {currentRole && currentRole.level > 10 && (
                  <>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" className="text-destructive">
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </>
                )}
                <Button
                  size="sm"
                  onClick={handleSavePermissions}
                  disabled={updateRolePermissions.isPending || (currentRole?.level || 0) <= 10}
                >
                  {updateRolePermissions.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </div>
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
                        <span className="font-medium capitalize">{group.name}</span>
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
                        const isSystemRole = (currentRole?.level || 0) <= 10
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
                              disabled={isSystemRole}
                              onCheckedChange={() => togglePermission(permission.id)}
                              className="mt-0.5"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm capitalize">{permission.action}</span>
                                {isActive ? (
                                  <Check className="h-3 w-3 text-success" />
                                ) : (
                                  <X className="h-3 w-3 text-muted-foreground" />
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {permission.description || `${permission.action} ${permission.resource}`}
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

            {currentRole && currentRole.level <= 10 && (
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
