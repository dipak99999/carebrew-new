import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Plus,
  Pill,
  Clock,
  CheckCircle2,
  MoreHorizontal,
  Package,
  AlertTriangle,
  ShoppingCart,
  Printer,
  Timer,
  Users,
  TrendingDown,
  RefreshCw,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface Prescription {
  id: string;
  prescriptionId: string;
  patientName: string;
  patientMrn: string;
  prescribedBy: string;
  department: string;
  items: number;
  status: "pending" | "processing" | "ready" | "dispensed" | "cancelled";
  type: "opd" | "ipd" | "discharge";
  createdAt: string;
  totalAmount: number;
  isPaid: boolean;
}

const prescriptions: Prescription[] = [
  {
    id: "1",
    prescriptionId: "RX-2024-0892",
    patientName: "James Wilson",
    patientMrn: "MRN-2024-0892",
    prescribedBy: "Dr. Sarah Chen",
    department: "Cardiology",
    items: 4,
    status: "dispensed",
    type: "opd",
    createdAt: "09:30 AM",
    totalAmount: 1250,
    isPaid: true,
  },
  {
    id: "2",
    prescriptionId: "RX-2024-0893",
    patientName: "Emily Parker",
    patientMrn: "MRN-2024-0893",
    prescribedBy: "Dr. Michael Ross",
    department: "Orthopedics",
    items: 6,
    status: "ready",
    type: "ipd",
    createdAt: "10:15 AM",
    totalAmount: 2340,
    isPaid: false,
  },
  {
    id: "3",
    prescriptionId: "RX-2024-0894",
    patientName: "Robert Chen",
    patientMrn: "MRN-2024-0894",
    prescribedBy: "Dr. Lisa Wong",
    department: "Emergency",
    items: 8,
    status: "processing",
    type: "ipd",
    createdAt: "10:45 AM",
    totalAmount: 4580,
    isPaid: false,
  },
  {
    id: "4",
    prescriptionId: "RX-2024-0895",
    patientName: "Maria Garcia",
    patientMrn: "MRN-2024-0895",
    prescribedBy: "Dr. James Miller",
    department: "General Medicine",
    items: 3,
    status: "pending",
    type: "opd",
    createdAt: "11:00 AM",
    totalAmount: 680,
    isPaid: false,
  },
  {
    id: "5",
    prescriptionId: "RX-2024-0896",
    patientName: "David Kim",
    patientMrn: "MRN-2024-0896",
    prescribedBy: "Dr. Sarah Chen",
    department: "Cardiology",
    items: 5,
    status: "dispensed",
    type: "opd",
    createdAt: "09:00 AM",
    totalAmount: 1890,
    isPaid: true,
  },
  {
    id: "6",
    prescriptionId: "RX-2024-0897",
    patientName: "Priya Sharma",
    patientMrn: "MRN-2024-0897",
    prescribedBy: "Dr. Anjali Patel",
    department: "Maternity",
    items: 4,
    status: "ready",
    type: "discharge",
    createdAt: "11:30 AM",
    totalAmount: 1560,
    isPaid: true,
  },
];

const lowStockItems = [
  { name: "Paracetamol 500mg", stock: 45, reorderLevel: 100, unit: "strips" },
  { name: "Amoxicillin 250mg", stock: 28, reorderLevel: 50, unit: "strips" },
  { name: "Omeprazole 20mg", stock: 32, reorderLevel: 75, unit: "strips" },
  { name: "Insulin Glargine", stock: 8, reorderLevel: 20, unit: "vials" },
  { name: "Atorvastatin 10mg", stock: 18, reorderLevel: 50, unit: "strips" },
];

const statusStyles = {
  pending: { badge: "bg-muted text-foreground border-border", label: "Pending", icon: Clock },
  processing: { badge: "bg-warning/10 text-warning border-warning/20", label: "Processing", icon: RefreshCw },
  ready: { badge: "bg-info/10 text-info border-info/20", label: "Ready", icon: Package },
  dispensed: { badge: "bg-success/10 text-success border-success/20", label: "Dispensed", icon: CheckCircle2 },
  cancelled: { badge: "bg-destructive/10 text-destructive border-destructive/20", label: "Cancelled", icon: AlertTriangle },
};

const typeStyles = {
  opd: "bg-primary/10 text-primary",
  ipd: "bg-info/10 text-info",
  discharge: "bg-purple/10 text-purple",
};

export default function PharmacyPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const filteredPrescriptions = prescriptions.filter((rx) => {
    const matchesSearch =
      rx.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rx.patientMrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rx.prescriptionId.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "pending" && ["pending", "processing"].includes(rx.status)) ||
      (activeTab === "ready" && rx.status === "ready") ||
      (activeTab === "dispensed" && rx.status === "dispensed");

    const matchesType = typeFilter === "all" || rx.type === typeFilter;

    return matchesSearch && matchesTab && matchesType;
  });

  const pendingCount = prescriptions.filter((rx) => ["pending", "processing"].includes(rx.status)).length;
  const readyCount = prescriptions.filter((rx) => rx.status === "ready").length;
  const dispensedCount = prescriptions.filter((rx) => rx.status === "dispensed").length;
  const totalRevenue = prescriptions.filter((rx) => rx.isPaid).reduce((sum, rx) => sum + rx.totalAmount, 0);

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight text-primary">
              Pharmacy
            </h1>
            <p className="text-muted-foreground mt-1">
              Prescription management and dispensing
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Package className="w-4 h-4 mr-2" />
              Inventory
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" />
              New Prescription
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Pill className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Today</p>
                <p className="text-2xl font-heading font-bold">{prescriptions.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <Timer className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-2xl font-heading font-bold text-warning">{pendingCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <Package className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Ready</p>
                <p className="text-2xl font-heading font-bold">{readyCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Dispensed</p>
                <p className="text-2xl font-heading font-bold text-success">{dispensedCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple/10 flex items-center justify-center">
                <ShoppingCart className="w-5 h-5 text-purple" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Revenue</p>
                <p className="text-2xl font-heading font-bold">₹{(totalRevenue / 1000).toFixed(1)}K</p>
              </div>
            </div>
          </div>
        </div>

        {/* Low Stock Alert */}
        <div className="bg-warning/10 border border-warning/30 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <TrendingDown className="w-5 h-5 text-warning" />
            <h3 className="font-semibold text-warning">Low Stock Items ({lowStockItems.length})</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStockItems.map((item, index) => (
              <Badge key={index} variant="outline" className="bg-white border-warning/30 text-foreground">
                {item.name}: <span className="text-destructive font-bold ml-1">{item.stock}</span>/{item.reorderLevel} {item.unit}
              </Badge>
            ))}
          </div>
        </div>

        {/* Prescriptions List */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-b border-border">
              <TabsList className="bg-muted/50">
                <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  All ({prescriptions.length})
                </TabsTrigger>
                <TabsTrigger value="pending" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <Timer className="w-4 h-4 mr-1.5" />
                  Pending ({pendingCount})
                </TabsTrigger>
                <TabsTrigger value="ready" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <Package className="w-4 h-4 mr-1.5" />
                  Ready ({readyCount})
                </TabsTrigger>
                <TabsTrigger value="dispensed" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Dispensed ({dispensedCount})
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-3">
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-32 h-9">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="opd">OPD</SelectItem>
                    <SelectItem value="ipd">IPD</SelectItem>
                    <SelectItem value="discharge">Discharge</SelectItem>
                  </SelectContent>
                </Select>

                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search prescriptions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <TabsContent value="all" className="mt-0">
              <PrescriptionList prescriptions={filteredPrescriptions} />
            </TabsContent>
            <TabsContent value="pending" className="mt-0">
              <PrescriptionList prescriptions={filteredPrescriptions} />
            </TabsContent>
            <TabsContent value="ready" className="mt-0">
              <PrescriptionList prescriptions={filteredPrescriptions} />
            </TabsContent>
            <TabsContent value="dispensed" className="mt-0">
              <PrescriptionList prescriptions={filteredPrescriptions} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}

function PrescriptionList({ prescriptions }: { prescriptions: Prescription[] }) {
  if (prescriptions.length === 0) {
    return (
      <div className="p-12 text-center">
        <Pill className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-1">No prescriptions found</h3>
        <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-muted/30">
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Prescription
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Patient
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Doctor
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Type
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Items
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Amount
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Status
            </th>
            <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {prescriptions.map((rx) => {
            const StatusIcon = statusStyles[rx.status].icon;

            return (
              <tr key={rx.id} className="hover:bg-muted/30 transition-colors">
                <td className="py-4 px-4">
                  <p className="text-sm font-mono font-semibold">{rx.prescriptionId}</p>
                  <p className="text-xs text-muted-foreground">{rx.createdAt}</p>
                </td>
                <td className="py-4 px-4">
                  <p className="text-sm font-medium">{rx.patientName}</p>
                  <p className="text-xs text-muted-foreground">{rx.patientMrn}</p>
                </td>
                <td className="py-4 px-4">
                  <p className="text-sm">{rx.prescribedBy}</p>
                  <p className="text-xs text-muted-foreground">{rx.department}</p>
                </td>
                <td className="py-4 px-4">
                  <Badge className={cn("uppercase text-[10px]", typeStyles[rx.type])}>
                    {rx.type}
                  </Badge>
                </td>
                <td className="py-4 px-4">
                  <p className="text-sm font-semibold">{rx.items} items</p>
                </td>
                <td className="py-4 px-4">
                  <p className="text-sm font-semibold">₹{rx.totalAmount}</p>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[9px] mt-1",
                      rx.isPaid ? "bg-success/10 text-success" : "bg-warning/10 text-warning"
                    )}
                  >
                    {rx.isPaid ? "Paid" : "Unpaid"}
                  </Badge>
                </td>
                <td className="py-4 px-4">
                  <Badge variant="outline" className={cn("text-[10px]", statusStyles[rx.status].badge)}>
                    <StatusIcon className="w-3 h-3 mr-1" />
                    {statusStyles[rx.status].label}
                  </Badge>
                </td>
                <td className="py-4 px-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {rx.status === "pending" && (
                      <Button size="sm" variant="outline">
                        Process
                      </Button>
                    )}
                    {rx.status === "processing" && (
                      <Button size="sm" className="bg-info hover:bg-info/90 text-white">
                        Mark Ready
                      </Button>
                    )}
                    {rx.status === "ready" && (
                      <Button size="sm" className="bg-success hover:bg-success/90 text-white">
                        Dispense
                      </Button>
                    )}
                    {rx.status === "dispensed" && (
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Printer className="w-4 h-4" />
                      </Button>
                    )}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>View Details</DropdownMenuItem>
                        <DropdownMenuItem>Edit Items</DropdownMenuItem>
                        <DropdownMenuItem>Print Label</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">Cancel</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
