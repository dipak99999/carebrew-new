import { useState } from "react"
import { Link } from "react-router-dom"
import { usePartnerships, useCreatePartnership, useUpdatePartnership, useDeletePartnership } from "@/hooks/useSettings";
import { toast } from "sonner";
import {
  ArrowLeft,
  Plus,
  MoreHorizontal,
  Building2,
  Calendar,
  Percent,
  RefreshCw,
  XCircle,
  Search,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  History,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatDate } from "@/lib/utils"

type PartnershipStatus = "active" | "pending" | "expired"

interface Partnership {
  id: string
  hospitalName: string
  hospitalLocation: string
  hospitalLogo?: string
  status: PartnershipStatus
  commissionRate: number
  contractStartDate: string
  contractEndDate: string
  specialties: string[]
  patientsReferred: number
  totalRevenue: number
}

interface PartnershipHistory {
  id: string
  partnershipId: string
  action: string
  date: string
  details: string
}

const mockPartnerships: Partnership[] = [
  {
    id: "1",
    hospitalName: "Apollo Hospitals",
    hospitalLocation: "Chennai, India",
    status: "active",
    commissionRate: 12,
    contractStartDate: "2023-01-15",
    contractEndDate: "2025-01-14",
    specialties: ["Cardiology", "Oncology", "Orthopedics"],
    patientsReferred: 156,
    totalRevenue: 245000,
  },
  {
    id: "2",
    hospitalName: "Bumrungrad International",
    hospitalLocation: "Bangkok, Thailand",
    status: "active",
    commissionRate: 10,
    contractStartDate: "2023-06-01",
    contractEndDate: "2024-05-31",
    specialties: ["Cosmetic Surgery", "Dental", "Wellness"],
    patientsReferred: 89,
    totalRevenue: 178000,
  },
  {
    id: "3",
    hospitalName: "Fortis Healthcare",
    hospitalLocation: "Mumbai, India",
    status: "pending",
    commissionRate: 11,
    contractStartDate: "2024-02-01",
    contractEndDate: "2026-01-31",
    specialties: ["Neurology", "Cardiology"],
    patientsReferred: 0,
    totalRevenue: 0,
  },
  {
    id: "4",
    hospitalName: "Mount Elizabeth Hospital",
    hospitalLocation: "Singapore",
    status: "expired",
    commissionRate: 8,
    contractStartDate: "2022-03-15",
    contractEndDate: "2024-03-14",
    specialties: ["General Surgery", "Oncology"],
    patientsReferred: 45,
    totalRevenue: 89000,
  },
]

const mockHistory: PartnershipHistory[] = [
  {
    id: "1",
    partnershipId: "1",
    action: "Contract Renewed",
    date: "2023-12-15",
    details: "Partnership extended for 2 years with Apollo Hospitals",
  },
  {
    id: "2",
    partnershipId: "2",
    action: "Commission Rate Updated",
    date: "2023-09-01",
    details: "Commission rate increased from 8% to 10% with Bumrungrad",
  },
  {
    id: "3",
    partnershipId: "3",
    action: "Partnership Initiated",
    date: "2024-01-10",
    details: "New partnership agreement with Fortis Healthcare",
  },
  {
    id: "4",
    partnershipId: "4",
    action: "Contract Expired",
    date: "2024-03-14",
    details: "Partnership with Mount Elizabeth Hospital has expired",
  },
]

const statusConfig: Record<PartnershipStatus, { color: string; icon: React.ReactNode }> = {
  active: {
    color: "bg-success/15 text-success",
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  pending: {
    color: "bg-warning/15 text-warning",
    icon: <Clock className="h-4 w-4" />,
  },
  expired: {
    color: "bg-destructive/15 text-destructive",
    icon: <AlertCircle className="h-4 w-4" />,
  },
}

interface NewPartnershipForm {
  hospitalName: string
  hospitalLocation: string
  commissionRate: string
  contractStartDate: string
  contractEndDate: string
  specialties: string
}

export default function Partnerships() {
  const [partnerships, setPartnerships] = useState<Partnership[]>(mockPartnerships)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<PartnershipStatus | "all">("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [selectedPartnership, setSelectedPartnership] = useState<Partnership | null>(null)
  const [newPartnership, setNewPartnership] = useState<NewPartnershipForm>({
    hospitalName: "",
    hospitalLocation: "",
    commissionRate: "",
    contractStartDate: "",
    contractEndDate: "",
    specialties: "",
  })

  const filteredPartnerships = partnerships.filter((partnership) => {
    const matchesSearch =
      partnership.hospitalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      partnership.hospitalLocation.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || partnership.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleAddPartnership = () => {
    const newPartnershipData: Partnership = {
      id: Date.now().toString(),
      hospitalName: newPartnership.hospitalName,
      hospitalLocation: newPartnership.hospitalLocation,
      status: "pending",
      commissionRate: parseFloat(newPartnership.commissionRate) || 10,
      contractStartDate: newPartnership.contractStartDate,
      contractEndDate: newPartnership.contractEndDate,
      specialties: newPartnership.specialties.split(",").map((s) => s.trim()),
      patientsReferred: 0,
      totalRevenue: 0,
    }
    setPartnerships((prev) => [...prev, newPartnershipData])
    setNewPartnership({
      hospitalName: "",
      hospitalLocation: "",
      commissionRate: "",
      contractStartDate: "",
      contractEndDate: "",
      specialties: "",
    })
    setIsAddDialogOpen(false)
  }

  const handleRenewPartnership = (id: string) => {
    setPartnerships((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const currentEnd = new Date(p.contractEndDate)
          const newEnd = new Date(currentEnd)
          newEnd.setFullYear(newEnd.getFullYear() + 1)
          return {
            ...p,
            status: "active" as PartnershipStatus,
            contractEndDate: newEnd.toISOString().split("T")[0],
          }
        }
        return p
      })
    )
  }

  const handleTerminatePartnership = (id: string) => {
    setPartnerships((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, status: "expired" as PartnershipStatus } : p
      )
    )
  }

  const activeCount = partnerships.filter((p) => p.status === "active").length
  const pendingCount = partnerships.filter((p) => p.status === "pending").length
  const expiredCount = partnerships.filter((p) => p.status === "expired").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/settings">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Partnerships</h1>
            <p className="text-muted-foreground">
              Manage your hospital partnerships and agreements
            </p>
          </div>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Partnership
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>New Partnership</DialogTitle>
              <DialogDescription>
                Add a new hospital partnership to your network.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="hospital-name">Hospital Name</Label>
                <Input
                  id="hospital-name"
                  placeholder="Enter hospital name"
                  value={newPartnership.hospitalName}
                  onChange={(e) =>
                    setNewPartnership((prev) => ({
                      ...prev,
                      hospitalName: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="hospital-location">Location</Label>
                <Input
                  id="hospital-location"
                  placeholder="City, Country"
                  value={newPartnership.hospitalLocation}
                  onChange={(e) =>
                    setNewPartnership((prev) => ({
                      ...prev,
                      hospitalLocation: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="commission-rate">Commission Rate (%)</Label>
                <Input
                  id="commission-rate"
                  type="number"
                  placeholder="10"
                  value={newPartnership.commissionRate}
                  onChange={(e) =>
                    setNewPartnership((prev) => ({
                      ...prev,
                      commissionRate: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start-date">Start Date</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={newPartnership.contractStartDate}
                    onChange={(e) =>
                      setNewPartnership((prev) => ({
                        ...prev,
                        contractStartDate: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={newPartnership.contractEndDate}
                    onChange={(e) =>
                      setNewPartnership((prev) => ({
                        ...prev,
                        contractEndDate: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="specialties">Specialties (comma-separated)</Label>
                <Input
                  id="specialties"
                  placeholder="Cardiology, Oncology, etc."
                  value={newPartnership.specialties}
                  onChange={(e) =>
                    setNewPartnership((prev) => ({
                      ...prev,
                      specialties: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleAddPartnership}
                disabled={!newPartnership.hospitalName || !newPartnership.hospitalLocation}
              >
                Add Partnership
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-success/10">
                <CheckCircle2 className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{activeCount}</p>
                <p className="text-sm text-muted-foreground">Active Partnerships</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-warning/10">
                <Clock className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingCount}</p>
                <p className="text-sm text-muted-foreground">Pending Approval</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-destructive/10">
                <AlertCircle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{expiredCount}</p>
                <p className="text-sm text-muted-foreground">Expired Contracts</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="partnerships" className="space-y-4">
        <TabsList>
          <TabsTrigger value="partnerships">Partnerships</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="partnerships" className="space-y-4">
          {/* Search and Filter */}
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by hospital name or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(value: PartnershipStatus | "all") => setStatusFilter(value)}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Partnerships List */}
          <div className="grid gap-4">
            {filteredPartnerships.map((partnership) => (
              <Card key={partnership.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Building2 className="h-7 w-7 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-lg">{partnership.hospitalName}</h3>
                          <div
                            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                              statusConfig[partnership.status].color
                            }`}
                          >
                            {statusConfig[partnership.status].icon}
                            {partnership.status.charAt(0).toUpperCase() +
                              partnership.status.slice(1)}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {partnership.hospitalLocation}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {partnership.specialties.map((specialty) => (
                            <Badge key={specialty} variant="secondary" className="text-xs">
                              {specialty}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedPartnership(partnership)
                            setIsDetailsDialogOpen(true)
                          }}
                        >
                          <FileText className="h-4 w-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        {partnership.status !== "active" && (
                          <DropdownMenuItem
                            onClick={() => handleRenewPartnership(partnership.id)}
                          >
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Renew Contract
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        {partnership.status === "active" && (
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleTerminatePartnership(partnership.id)}
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Terminate Partnership
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-4 border-t">
                    <div>
                      <div className="flex items-center gap-2 text-muted-foreground text-sm">
                        <Percent className="h-4 w-4" />
                        Commission Rate
                      </div>
                      <p className="font-semibold mt-1">{partnership.commissionRate}%</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-muted-foreground text-sm">
                        <Calendar className="h-4 w-4" />
                        Contract Period
                      </div>
                      <p className="font-semibold mt-1">
                        {formatDate(partnership.contractStartDate)} -{" "}
                        {formatDate(partnership.contractEndDate)}
                      </p>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-sm">Patients Referred</div>
                      <p className="font-semibold mt-1">{partnership.patientsReferred}</p>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-sm">Total Revenue</div>
                      <p className="font-semibold mt-1">
                        ${partnership.totalRevenue.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredPartnerships.length === 0 && (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No partnerships found matching your criteria.
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                Partnership History
              </CardTitle>
              <CardDescription>
                Recent activities and changes in your partnerships
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockHistory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-4 p-4 rounded-lg border bg-card"
                  >
                    <div className="p-2 rounded-full bg-muted">
                      <History className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{item.action}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(item.date)}
                        </p>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{item.details}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Partnership Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Partnership Details</DialogTitle>
            <DialogDescription>
              Complete information about this partnership agreement.
            </DialogDescription>
          </DialogHeader>
          {selectedPartnership && (
            <div className="space-y-6 py-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Building2 className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-xl">{selectedPartnership.hospitalName}</h3>
                  <p className="text-muted-foreground">
                    {selectedPartnership.hospitalLocation}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Status</p>
                  <div
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm font-medium ${
                      statusConfig[selectedPartnership.status].color
                    }`}
                  >
                    {statusConfig[selectedPartnership.status].icon}
                    {selectedPartnership.status.charAt(0).toUpperCase() +
                      selectedPartnership.status.slice(1)}
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Commission Rate</p>
                  <p className="font-semibold">{selectedPartnership.commissionRate}%</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Contract Start</p>
                  <p className="font-semibold">
                    {formatDate(selectedPartnership.contractStartDate)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Contract End</p>
                  <p className="font-semibold">
                    {formatDate(selectedPartnership.contractEndDate)}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Patients Referred</p>
                  <p className="font-semibold">{selectedPartnership.patientsReferred}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="font-semibold">
                    ${selectedPartnership.totalRevenue.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Specialties</p>
                <div className="flex flex-wrap gap-2">
                  {selectedPartnership.specialties.map((specialty) => (
                    <Badge key={specialty} variant="secondary">
                      {specialty}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
              Close
            </Button>
            {selectedPartnership?.status === "active" && (
              <Button
                variant="destructive"
                onClick={() => {
                  handleTerminatePartnership(selectedPartnership.id)
                  setIsDetailsDialogOpen(false)
                }}
              >
                <XCircle className="h-4 w-4 mr-2" />
                Terminate
              </Button>
            )}
            {selectedPartnership?.status !== "active" && (
              <Button
                onClick={() => {
                  handleRenewPartnership(selectedPartnership!.id)
                  setIsDetailsDialogOpen(false)
                }}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Renew Contract
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
