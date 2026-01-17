import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  Activity,
  FileText,
  Ban,
  CheckCircle2,
  Clock,
  CreditCard,
} from 'lucide-react'

// Mock user data
const mockUser = {
  id: '1',
  name: 'Ahmed Khalil',
  email: 'ahmed.k@email.com',
  phone: '+971 50 123 4567',
  type: 'Patient',
  country: 'UAE',
  city: 'Dubai',
  status: 'Active',
  verified: true,
  joinedAt: '2024-01-15',
  lastActive: '2 hours ago',
  avatar: null,
  nationality: 'UAE',
  dateOfBirth: '1985-06-15',
  treatments: 5,
  totalSpent: '$12,500',
  insuranceProvider: 'AXA Insurance',
}

const activityLog = [
  { action: 'Login', time: '2 hours ago', ip: '192.168.1.1', device: 'Chrome / Windows' },
  { action: 'View Treatment', time: '3 hours ago', ip: '192.168.1.1', device: 'Chrome / Windows' },
  { action: 'Update Profile', time: '1 day ago', ip: '192.168.1.1', device: 'Safari / iOS' },
  { action: 'Login', time: '1 day ago', ip: '192.168.1.1', device: 'Safari / iOS' },
  { action: 'Payment Made', time: '3 days ago', ip: '192.168.1.1', device: 'Chrome / Windows' },
]

export default function UserDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">User Details</h1>
          <p className="text-muted-foreground">View and manage user information</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* User Profile Card */}
        <Card className="lg:col-span-1">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center">
              <Avatar className="h-24 w-24 mb-4">
                <AvatarImage src={mockUser.avatar || undefined} />
                <AvatarFallback className="text-2xl">
                  {mockUser.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-bold">{mockUser.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline">{mockUser.type}</Badge>
                <Badge variant="success">{mockUser.status}</Badge>
              </div>
              {mockUser.verified && (
                <div className="flex items-center gap-1 mt-2 text-success text-sm">
                  <CheckCircle2 className="h-4 w-4" />
                  Verified Account
                </div>
              )}
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{mockUser.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{mockUser.phone}</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {mockUser.city}, {mockUser.country}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Joined {mockUser.joinedAt}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Last active {mockUser.lastActive}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <Button className="w-full">
                <Mail className="h-4 w-4 mr-2" />
                Send Email
              </Button>
              <Button variant="outline" className="w-full">
                <Shield className="h-4 w-4 mr-2" />
                Reset Password
              </Button>
              <Button variant="destructive" className="w-full">
                <Ban className="h-4 w-4 mr-2" />
                Suspend Account
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Activity className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xl font-bold">{mockUser.treatments}</p>
                    <p className="text-xs text-muted-foreground">Treatments</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xl font-bold">{mockUser.totalSpent}</p>
                    <p className="text-xs text-muted-foreground">Total Spent</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">{mockUser.insuranceProvider}</p>
                    <p className="text-xs text-muted-foreground">Insurance</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="activity">
            <TabsList>
              <TabsTrigger value="activity">Activity Log</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
              <TabsTrigger value="transactions">Transactions</TabsTrigger>
            </TabsList>

            <TabsContent value="activity" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {activityLog.map((log, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                      >
                        <div>
                          <p className="font-medium text-sm">{log.action}</p>
                          <p className="text-xs text-muted-foreground">
                            {log.device} • IP: {log.ip}
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground">{log.time}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Uploaded Documents</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-center h-32 text-muted-foreground">
                    <FileText className="h-8 w-8 mr-2" />
                    No documents uploaded
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="transactions" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Payment History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-center h-32 text-muted-foreground">
                    <CreditCard className="h-8 w-8 mr-2" />
                    No transactions found
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
