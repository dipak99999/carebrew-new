import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Filter,
  Eye,
  UserCog,
  MessageSquare,
  Clock,
  Globe,
  DollarSign,
  Calendar,
  CheckCircle,
  XCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn, formatDate, formatCurrency, getRelativeTime, getInitials } from '@/lib/utils'

// Mock inquiries data
const mockInquiries = [
  {
    id: 'INQ-001',
    patient: {
      name: 'Emma Thompson',
      email: 'emma.t@email.com',
      phone: '+44 7700-123456',
      nationality: 'UK',
    },
    procedure: 'Cardiac Bypass Surgery',
    preferredDate: '2024-03-15',
    budget: 50000,
    source: 'website',
    status: 'new',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    notes: 'Requires urgent consultation. Has previous cardiac history.',
  },
  {
    id: 'INQ-002',
    patient: {
      name: 'Carlos Rodriguez',
      email: 'carlos.r@email.com',
      phone: '+52 55-1234-5678',
      nationality: 'Mexico',
    },
    procedure: 'Knee Replacement',
    preferredDate: '2024-04-01',
    budget: 25000,
    source: 'referral',
    status: 'contacted',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    notes: 'Referred by Dr. Martinez. Looking for bilateral knee replacement.',
  },
  {
    id: 'INQ-003',
    patient: {
      name: 'Yuki Tanaka',
      email: 'yuki.t@email.com',
      phone: '+81 90-1234-5678',
      nationality: 'Japan',
    },
    procedure: 'Spine Surgery',
    preferredDate: '2024-03-20',
    budget: 35000,
    source: 'partner',
    status: 'proposal_sent',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    notes: 'Came through Japan Medical Tourism partner. Requires interpreter.',
  },
  {
    id: 'INQ-004',
    patient: {
      name: 'Fatima Al-Hassan',
      email: 'fatima.h@email.com',
      phone: '+971 50-987-6543',
      nationality: 'UAE',
    },
    procedure: 'IVF Treatment',
    preferredDate: '2024-03-25',
    budget: 15000,
    source: 'direct',
    status: 'new',
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    notes: 'Previous unsuccessful IVF attempts. Looking for second opinion.',
  },
]

const statusConfig = {
  new: { label: 'New', className: 'bg-info/15 text-info' },
  contacted: { label: 'Contacted', className: 'bg-warning/15 text-warning' },
  proposal_sent: { label: 'Proposal Sent', className: 'bg-primary/15 text-primary' },
  converted: { label: 'Converted', className: 'bg-success/15 text-success' },
  declined: { label: 'Declined', className: 'bg-destructive/15 text-destructive' },
}

const sourceConfig = {
  website: { label: 'Website', icon: Globe },
  referral: { label: 'Referral', icon: UserCog },
  partner: { label: 'Partner', icon: Globe },
  direct: { label: 'Direct', icon: MessageSquare },
}

export default function NewInquiries() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredInquiries = mockInquiries.filter((inquiry) => {
    const matchesSearch =
      inquiry.patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inquiry.procedure.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || inquiry.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const newCount = mockInquiries.filter((i) => i.status === 'new').length

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">New Inquiries</h1>
          <p className="text-muted-foreground">
            {newCount} new inquiries awaiting response
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">New Today</p>
                <p className="text-2xl font-bold">8</p>
              </div>
              <div className="p-3 rounded-xl bg-info/10">
                <Clock className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Response</p>
                <p className="text-2xl font-bold">12</p>
              </div>
              <div className="p-3 rounded-xl bg-warning/10">
                <MessageSquare className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Proposals Sent</p>
                <p className="text-2xl font-bold">5</p>
              </div>
              <div className="p-3 rounded-xl bg-primary/10">
                <CheckCircle className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-stats">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Conversion Rate</p>
                <p className="text-2xl font-bold">68%</p>
              </div>
              <div className="p-3 rounded-xl bg-success/10">
                <DollarSign className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search inquiries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="contacted">Contacted</SelectItem>
            <SelectItem value="proposal_sent">Proposal Sent</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Inquiries Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredInquiries.map((inquiry) => {
          const SourceIcon = sourceConfig[inquiry.source as keyof typeof sourceConfig].icon
          return (
            <Card key={inquiry.id} className="card-dashboard hover:border-primary/30 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback>{getInitials(inquiry.patient.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{inquiry.patient.name}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Globe className="h-3 w-3" />
                        {inquiry.patient.nationality}
                      </div>
                    </div>
                  </div>
                  <Badge className={cn('font-medium', statusConfig[inquiry.status as keyof typeof statusConfig].className)}>
                    {statusConfig[inquiry.status as keyof typeof statusConfig].label}
                  </Badge>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Procedure</span>
                    <span className="font-medium">{inquiry.procedure}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Preferred Date</span>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(inquiry.preferredDate)}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Budget</span>
                    <span className="font-medium text-success">{formatCurrency(inquiry.budget)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Source</span>
                    <div className="flex items-center gap-1">
                      <SourceIcon className="h-3 w-3" />
                      {sourceConfig[inquiry.source as keyof typeof sourceConfig].label}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{inquiry.notes}</p>

                <div className="flex items-center justify-between pt-4 border-t border-border/50">
                  <span className="text-xs text-muted-foreground">
                    {getRelativeTime(inquiry.createdAt)}
                  </span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => navigate(`/patients/${inquiry.id}`)}>
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button size="sm">
                      Create Proposal
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
