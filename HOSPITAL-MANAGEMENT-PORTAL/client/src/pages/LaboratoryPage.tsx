import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Plus,
  FlaskConical,
  Clock,
  CheckCircle2,
  AlertTriangle,
  MoreHorizontal,
  FileText,
  Printer,
  Download,
  Timer,
  TestTube,
  Microscope,
  Beaker,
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

interface LabOrder {
  id: string;
  orderId: string;
  patientName: string;
  patientMrn: string;
  patientAge: number;
  patientGender: "M" | "F";
  orderedBy: string;
  department: string;
  testName: string;
  testCategory: "hematology" | "biochemistry" | "microbiology" | "pathology" | "radiology";
  status: "pending" | "sample-collected" | "processing" | "completed" | "critical";
  priority: "routine" | "urgent" | "stat";
  orderDate: string;
  orderTime: string;
  expectedTime: string;
  result?: string;
  isCritical?: boolean;
}

const labOrders: LabOrder[] = [
  {
    id: "1",
    orderId: "LAB-2024-0892",
    patientName: "Robert Chen",
    patientMrn: "MRN-2024-0894",
    patientAge: 58,
    patientGender: "M",
    orderedBy: "Dr. Lisa Wong",
    department: "Emergency",
    testName: "Complete Blood Count (CBC)",
    testCategory: "hematology",
    status: "completed",
    priority: "stat",
    orderDate: "2024-01-14",
    orderTime: "10:20 AM",
    expectedTime: "10:50 AM",
    result: "Abnormal",
    isCritical: true,
  },
  {
    id: "2",
    orderId: "LAB-2024-0893",
    patientName: "Robert Chen",
    patientMrn: "MRN-2024-0894",
    patientAge: 58,
    patientGender: "M",
    orderedBy: "Dr. Lisa Wong",
    department: "Emergency",
    testName: "Troponin I",
    testCategory: "biochemistry",
    status: "processing",
    priority: "stat",
    orderDate: "2024-01-14",
    orderTime: "10:20 AM",
    expectedTime: "11:00 AM",
  },
  {
    id: "3",
    orderId: "LAB-2024-0894",
    patientName: "Emily Parker",
    patientMrn: "MRN-2024-0893",
    patientAge: 32,
    patientGender: "F",
    orderedBy: "Dr. Michael Ross",
    department: "Orthopedics",
    testName: "Prothrombin Time (PT)",
    testCategory: "hematology",
    status: "sample-collected",
    priority: "urgent",
    orderDate: "2024-01-14",
    orderTime: "09:30 AM",
    expectedTime: "11:30 AM",
  },
  {
    id: "4",
    orderId: "LAB-2024-0895",
    patientName: "Maria Garcia",
    patientMrn: "MRN-2024-0895",
    patientAge: 28,
    patientGender: "F",
    orderedBy: "Dr. James Miller",
    department: "OPD",
    testName: "Thyroid Function Test (TFT)",
    testCategory: "biochemistry",
    status: "pending",
    priority: "routine",
    orderDate: "2024-01-14",
    orderTime: "10:45 AM",
    expectedTime: "02:00 PM",
  },
  {
    id: "5",
    orderId: "LAB-2024-0896",
    patientName: "David Kim",
    patientMrn: "MRN-2024-0896",
    patientAge: 67,
    patientGender: "M",
    orderedBy: "Dr. Sarah Chen",
    department: "Cardiology",
    testName: "Lipid Profile",
    testCategory: "biochemistry",
    status: "completed",
    priority: "routine",
    orderDate: "2024-01-14",
    orderTime: "09:00 AM",
    expectedTime: "01:00 PM",
    result: "Normal",
  },
  {
    id: "6",
    orderId: "LAB-2024-0897",
    patientName: "Priya Sharma",
    patientMrn: "MRN-2024-0897",
    patientAge: 35,
    patientGender: "F",
    orderedBy: "Dr. Anjali Patel",
    department: "Maternity",
    testName: "Blood Glucose (Fasting)",
    testCategory: "biochemistry",
    status: "completed",
    priority: "routine",
    orderDate: "2024-01-14",
    orderTime: "08:30 AM",
    expectedTime: "10:30 AM",
    result: "Normal",
  },
  {
    id: "7",
    orderId: "LAB-2024-0898",
    patientName: "Alex Thompson",
    patientMrn: "MRN-2024-0898",
    patientAge: 42,
    patientGender: "M",
    orderedBy: "Dr. Sarah Chen",
    department: "Emergency",
    testName: "Cardiac Enzyme Panel",
    testCategory: "biochemistry",
    status: "processing",
    priority: "stat",
    orderDate: "2024-01-14",
    orderTime: "10:35 AM",
    expectedTime: "11:05 AM",
  },
  {
    id: "8",
    orderId: "LAB-2024-0899",
    patientName: "Jennifer Lee",
    patientMrn: "MRN-2024-0912",
    patientAge: 6,
    patientGender: "F",
    orderedBy: "Dr. Pediatric On-Call",
    department: "Emergency",
    testName: "Blood Culture",
    testCategory: "microbiology",
    status: "sample-collected",
    priority: "urgent",
    orderDate: "2024-01-14",
    orderTime: "11:20 AM",
    expectedTime: "11:20 AM (48h)",
  },
];

const statusStyles = {
  pending: { badge: "bg-muted text-foreground border-border", label: "Pending", icon: Clock },
  "sample-collected": { badge: "bg-info/10 text-info border-info/20", label: "Sample Collected", icon: TestTube },
  processing: { badge: "bg-warning/10 text-warning border-warning/20", label: "Processing", icon: RefreshCw },
  completed: { badge: "bg-success/10 text-success border-success/20", label: "Completed", icon: CheckCircle2 },
  critical: { badge: "bg-destructive/10 text-destructive border-destructive/20", label: "Critical", icon: AlertTriangle },
};

const priorityStyles = {
  routine: "bg-muted text-muted-foreground",
  urgent: "bg-warning/10 text-warning",
  stat: "bg-destructive/10 text-destructive",
};

const categoryIcons = {
  hematology: TestTube,
  biochemistry: Beaker,
  microbiology: Microscope,
  pathology: FlaskConical,
  radiology: FileText,
};

export default function LaboratoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const filteredOrders = labOrders.filter((order) => {
    const matchesSearch =
      order.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.patientMrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.testName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "pending" && ["pending", "sample-collected"].includes(order.status)) ||
      (activeTab === "processing" && order.status === "processing") ||
      (activeTab === "completed" && order.status === "completed") ||
      (activeTab === "critical" && order.isCritical);

    const matchesCategory = categoryFilter === "all" || order.testCategory === categoryFilter;

    return matchesSearch && matchesTab && matchesCategory;
  });

  const pendingCount = labOrders.filter((o) => ["pending", "sample-collected"].includes(o.status)).length;
  const processingCount = labOrders.filter((o) => o.status === "processing").length;
  const completedCount = labOrders.filter((o) => o.status === "completed").length;
  const criticalCount = labOrders.filter((o) => o.isCritical).length;
  const statCount = labOrders.filter((o) => o.priority === "stat").length;

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight text-primary">
              Laboratory Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Lab orders, sample tracking, and test results
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" />
              New Order
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <FlaskConical className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Orders</p>
                <p className="text-2xl font-heading font-bold">{labOrders.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-warning" />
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
                <RefreshCw className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Processing</p>
                <p className="text-2xl font-heading font-bold">{processingCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Completed</p>
                <p className="text-2xl font-heading font-bold text-success">{completedCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">STAT Orders</p>
                <p className="text-2xl font-heading font-bold text-destructive">{statCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Critical Results Alert */}
        {criticalCount > 0 && (
          <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-destructive animate-pulse" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-destructive">
                {criticalCount} Critical Result{criticalCount > 1 ? "s" : ""} Require Attention
              </p>
              <p className="text-sm text-destructive/70">
                Abnormal values detected - immediate physician notification required
              </p>
            </div>
            <Button variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/10">
              View Critical Results
            </Button>
          </div>
        )}

        {/* Orders List */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-b border-border">
              <TabsList className="bg-muted/50">
                <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  All Orders ({labOrders.length})
                </TabsTrigger>
                <TabsTrigger value="pending" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <Clock className="w-4 h-4 mr-1.5" />
                  Pending ({pendingCount})
                </TabsTrigger>
                <TabsTrigger value="processing" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <RefreshCw className="w-4 h-4 mr-1.5" />
                  Processing ({processingCount})
                </TabsTrigger>
                <TabsTrigger value="completed" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Completed ({completedCount})
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-3">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-40 h-9">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="hematology">Hematology</SelectItem>
                    <SelectItem value="biochemistry">Biochemistry</SelectItem>
                    <SelectItem value="microbiology">Microbiology</SelectItem>
                    <SelectItem value="pathology">Pathology</SelectItem>
                  </SelectContent>
                </Select>

                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search orders..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <TabsContent value="all" className="mt-0">
              <LabOrdersList orders={filteredOrders} />
            </TabsContent>
            <TabsContent value="pending" className="mt-0">
              <LabOrdersList orders={filteredOrders} />
            </TabsContent>
            <TabsContent value="processing" className="mt-0">
              <LabOrdersList orders={filteredOrders} />
            </TabsContent>
            <TabsContent value="completed" className="mt-0">
              <LabOrdersList orders={filteredOrders} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}

function LabOrdersList({ orders }: { orders: LabOrder[] }) {
  if (orders.length === 0) {
    return (
      <div className="p-12 text-center">
        <FlaskConical className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-1">No orders found</h3>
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
              Order
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Patient
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Test
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Priority
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Time
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Status
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Result
            </th>
            <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {orders.map((order) => {
            const StatusIcon = statusStyles[order.status].icon;
            const CategoryIcon = categoryIcons[order.testCategory];

            return (
              <tr
                key={order.id}
                className={cn(
                  "hover:bg-muted/30 transition-colors",
                  order.isCritical && "bg-destructive/5"
                )}
              >
                <td className="py-4 px-4">
                  <p className="text-sm font-mono font-semibold">{order.orderId}</p>
                  <p className="text-xs text-muted-foreground">{order.department}</p>
                </td>
                <td className="py-4 px-4">
                  <p className="text-sm font-medium">{order.patientName}</p>
                  <p className="text-xs text-muted-foreground">
                    {order.patientMrn} • {order.patientAge}{order.patientGender}
                  </p>
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <CategoryIcon className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm">{order.testName}</p>
                      <p className="text-xs text-muted-foreground capitalize">{order.testCategory}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <Badge className={cn("uppercase text-[10px]", priorityStyles[order.priority])}>
                    {order.priority}
                  </Badge>
                </td>
                <td className="py-4 px-4">
                  <p className="text-sm">{order.orderTime}</p>
                  <p className="text-xs text-muted-foreground">ETA: {order.expectedTime}</p>
                </td>
                <td className="py-4 px-4">
                  <Badge variant="outline" className={cn("text-[10px]", statusStyles[order.status].badge)}>
                    <StatusIcon className="w-3 h-3 mr-1" />
                    {statusStyles[order.status].label}
                  </Badge>
                </td>
                <td className="py-4 px-4">
                  {order.result ? (
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px]",
                        order.result === "Normal"
                          ? "bg-success/10 text-success border-success/20"
                          : "bg-destructive/10 text-destructive border-destructive/20"
                      )}
                    >
                      {order.result}
                    </Badge>
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </td>
                <td className="py-4 px-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {order.status === "completed" && (
                      <>
                        <Button variant="ghost" size="sm">
                          <FileText className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Printer className="w-4 h-4" />
                        </Button>
                      </>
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
                        <DropdownMenuItem>Track Sample</DropdownMenuItem>
                        {order.status !== "completed" && (
                          <DropdownMenuItem>Update Status</DropdownMenuItem>
                        )}
                        {order.status === "completed" && (
                          <>
                            <DropdownMenuItem>Print Report</DropdownMenuItem>
                            <DropdownMenuItem>Send to Doctor</DropdownMenuItem>
                          </>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">Cancel Order</DropdownMenuItem>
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
