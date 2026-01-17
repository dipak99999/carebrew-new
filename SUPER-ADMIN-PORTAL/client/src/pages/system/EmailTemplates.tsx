import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Mail, MessageSquare, Search, Edit2, Eye, Copy } from 'lucide-react'

const templates = [
  { id: '1', name: 'Welcome Email', type: 'Email', category: 'Onboarding', lastModified: '2024-02-15', status: 'Active' },
  { id: '2', name: 'Appointment Reminder', type: 'Email', category: 'Notifications', lastModified: '2024-02-20', status: 'Active' },
  { id: '3', name: 'Treatment Confirmation', type: 'Email', category: 'Transactions', lastModified: '2024-01-10', status: 'Active' },
  { id: '4', name: 'Password Reset', type: 'Email', category: 'Security', lastModified: '2024-03-01', status: 'Active' },
  { id: '5', name: 'OTP Verification', type: 'SMS', category: 'Security', lastModified: '2024-02-28', status: 'Active' },
  { id: '6', name: 'Appointment Reminder', type: 'SMS', category: 'Notifications', lastModified: '2024-02-25', status: 'Active' },
  { id: '7', name: 'Payment Confirmation', type: 'Email', category: 'Transactions', lastModified: '2024-03-05', status: 'Draft' },
]

const stats = {
  emailTemplates: 15,
  smsTemplates: 8,
  active: 21,
  drafts: 2,
}

export default function EmailTemplates() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Email/SMS Templates</h1>
          <p className="text-muted-foreground">Manage communication templates</p>
        </div>
        <Button>
          <Mail className="h-4 w-4 mr-2" />
          Create Template
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.emailTemplates}</p>
                <p className="text-xs text-muted-foreground">Email Templates</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10">
                <MessageSquare className="h-5 w-5 text-info" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.smsTemplates}</p>
                <p className="text-xs text-muted-foreground">SMS Templates</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
                <Mail className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.active}</p>
                <p className="text-xs text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10">
                <Mail className="h-5 w-5 text-warning" />
              </div>
              <div>
                <p className="text-xl font-bold">{stats.drafts}</p>
                <p className="text-xs text-muted-foreground">Drafts</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search templates..." className="pl-10" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {templates.map((template) => (
              <div key={template.id} className="flex items-center justify-between p-4 hover:bg-muted/50">
                <div className="flex items-center gap-4">
                  {template.type === 'Email' ? (
                    <Mail className="h-5 w-5 text-primary" />
                  ) : (
                    <MessageSquare className="h-5 w-5 text-info" />
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{template.name}</h3>
                      <Badge variant="outline">{template.category}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">Last modified: {template.lastModified}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={template.status === 'Active' ? 'success' : 'warning'}>
                    {template.status}
                  </Badge>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="sm"><Edit2 className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="sm"><Copy className="h-4 w-4" /></Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
