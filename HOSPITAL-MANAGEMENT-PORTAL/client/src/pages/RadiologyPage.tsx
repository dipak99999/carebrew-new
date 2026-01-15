import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Plus,
  Activity,
  Clock,
  CheckCircle2,
  MoreHorizontal,
  FileImage,
  Printer,
  Download,
  Timer,
  RefreshCw,
  Eye,
  Scan,
  Radio,
  Zap,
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

interface ImagingOrder {
  id: string;
  orderId: string;
  patientName: string;
  patientMrn: string;
  patientAge: number;
  patientGender: "M" | "F";
  orderedBy: string;
  department: string;
  examType: string;
  modality: "xray" | "ct" | "mri" | "ultrasound" | "mammography";
  bodyPart: string;
  status: "scheduled" | "waiting" | "in-progress" | "completed" | "reported";
  priority: "routine" | "urgent" | "stat";
  scheduledTime: string;
  room: string;
  radiologist?: string;
  findings?: string;
}

const imagingOrders: ImagingOrder[] = [
  {
    id: "1",
    orderId: "RAD-2024-0501",
    patientName: "Robert Chen",
    patientMrn: "MRN-2024-0894",
    patientAge: 58,
    patientGender: "M",
    orderedBy: "Dr. Lisa Wong",
    department: "Emergency",
    examType: "CT Brain",
    modality: "ct",
    bodyPart: "Head",
    status: "completed",
    priority: "stat",
    scheduledTime: "10:25 AM",
    room: "CT-1",
    radiologist: "Dr. Ramesh Kumar",
    findings: "Acute ischemic changes noted",
  },
  {
    id: "2",
    orderId: "RAD-2024-0502",
    patientName: "Alex Thompson",
    patientMrn: "MRN-2024-0898",
    patientAge: 42,
    patientGender: "M",
    orderedBy: "Dr. Sarah Chen",
    department: "Emergency",
    examType: "Chest X-Ray",
    modality: "xray",
    bodyPart: "Chest",
    status: "reported",
    priority: "stat",
    scheduledTime: "10:40 AM",
    room: "X-Ray 2",
    radiologist: "Dr. Ramesh Kumar",
    findings: "Cardiomegaly with pulmonary congestion",
  },
  {
    id: "3",
    orderId: "RAD-2024-0503",
    patientName: "Emily Parker",
    patientMrn: "MRN-2024-0893",
    patientAge: 32,
    patientGender: "F",
    orderedBy: "Dr. Michael Ross",
    department: "Orthopedics",
    examType: "MRI Knee",
    modality: "mri",
    bodyPart: "Right Knee",
    status: "in-progress",
    priority: "urgent",
    scheduledTime: "11:00 AM",
    room: "MRI-1",
  },
  {
    id: "4",
    orderId: "RAD-2024-0504",
    patientName: "Maria Garcia",
    patientMrn: "MRN-2024-0895",
    patientAge: 28,
    patientGender: "F",
    orderedBy: "Dr. James Miller",
    department: "OPD",
    examType: "Abdominal Ultrasound",
    modality: "ultrasound",
    bodyPart: "Abdomen",
    status: "waiting",
    priority: "routine",
    scheduledTime: "11:30 AM",
    room: "USG-2",
  },
  {
    id: "5",
    orderId: "RAD-2024-0505",
    patientName: "David Kim",
    patientMrn: "MRN-2024-0896",
    patientAge: 67,
    patientGender: "M",
    orderedBy: "Dr. Sarah Chen",
    department: "Cardiology",
    examType: "CT Coronary Angiography",
    modality: "ct",
    bodyPart: "Heart",
    status: "scheduled",
    priority: "urgent",
    scheduledTime: "02:00 PM",
    room: "CT-1",
  },
  {
    id: "6",
    orderId: "RAD-2024-0506",
    patientName: "Jennifer Lee",
    patientMrn: "MRN-2024-0912",
    patientAge: 6,
    patientGender: "F",
    orderedBy: "Dr. Pediatric On-Call",
    department: "Emergency",
    examType: "Chest X-Ray",
    modality: "xray",
    bodyPart: "Chest",
    status: "completed",
    priority: "urgent",
    scheduledTime: "11:25 AM",
    room: "X-Ray 1",
    radiologist: "Dr. Ramesh Kumar",
    findings: "Bilateral infiltrates suggestive of pneumonia",
  },
  {
    id: "7",
    orderId: "RAD-2024-0507",
    patientName: "Priya Sharma",
    patientMrn: "MRN-2024-0897",
    patientAge: 35,
    patientGender: "F",
    orderedBy: "Dr. Anjali Patel",
    department: "Maternity",
    examType: "Obstetric Ultrasound",
    modality: "ultrasound",
    bodyPart: "Pelvis",
    status: "reported",
    priority: "routine",
    scheduledTime: "09:00 AM",
    room: "USG-1",
    radiologist: "Dr. Sunita Rao",
    findings: "Normal fetal development, 32 weeks",
  },
];

const statusStyles = {
  scheduled: { badge: "bg-muted text-foreground border-border", label: "Scheduled", icon: Clock },
  waiting: { badge: "bg-warning/10 text-warning border-warning/20", label: "Waiting", icon: Timer },
  "in-progress": { badge: "bg-primary/10 text-primary border-primary/20", label: "In Progress", icon: RefreshCw },
  completed: { badge: "bg-info/10 text-info border-info/20", label: "Completed", icon: CheckCircle2 },
  reported: { badge: "bg-success/10 text-success border-success/20", label: "Reported", icon: FileImage },
};

const modalityIcons = {
  xray: Zap,
  ct: Scan,
  mri: Radio,
  ultrasound: Activity,
  mammography: Scan,
};

const modalityLabels = {
  xray: "X-Ray",
  ct: "CT Scan",
  mri: "MRI",
  ultrasound: "Ultrasound",
  mammography: "Mammography",
};

const priorityStyles = {
  routine: "bg-muted text-muted-foreground",
  urgent: "bg-warning/10 text-warning",
  stat: "bg-destructive/10 text-destructive",
};

export default function RadiologyPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [modalityFilter, setModalityFilter] = useState("all");

  const filteredOrders = imagingOrders.filter((order) => {
    const matchesSearch =
      order.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.patientMrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.examType.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "pending" && ["scheduled", "waiting"].includes(order.status)) ||
      (activeTab === "in-progress" && order.status === "in-progress") ||
      (activeTab === "completed" && ["completed", "reported"].includes(order.status));

    const matchesModality = modalityFilter === "all" || order.modality === modalityFilter;

    return matchesSearch && matchesTab && matchesModality;
  });

  const pendingCount = imagingOrders.filter((o) => ["scheduled", "waiting"].includes(o.status)).length;
  const inProgressCount = imagingOrders.filter((o) => o.status === "in-progress").length;
  const completedCount = imagingOrders.filter((o) => ["completed", "reported"].includes(o.status)).length;
  const statCount = imagingOrders.filter((o) => o.priority === "stat").length;

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight text-primary">
              Radiology
            </h1>
            <p className="text-muted-foreground mt-1">
              Imaging orders, scheduling, and reports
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
                <Scan className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Orders</p>
                <p className="text-2xl font-heading font-bold">{imagingOrders.length}</p>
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
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">In Progress</p>
                <p className="text-2xl font-heading font-bold">{inProgressCount}</p>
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
                <Zap className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">STAT Orders</p>
                <p className="text-2xl font-heading font-bold text-destructive">{statCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Orders List */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-b border-border">
              <TabsList className="bg-muted/50">
                <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  All Orders ({imagingOrders.length})
                </TabsTrigger>
                <TabsTrigger value="pending" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <Clock className="w-4 h-4 mr-1.5" />
                  Pending ({pendingCount})
                </TabsTrigger>
                <TabsTrigger value="in-progress" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <RefreshCw className="w-4 h-4 mr-1.5" />
                  In Progress ({inProgressCount})
                </TabsTrigger>
                <TabsTrigger value="completed" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Completed ({completedCount})
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-3">
                <Select value={modalityFilter} onValueChange={setModalityFilter}>
                  <SelectTrigger className="w-40 h-9">
                    <SelectValue placeholder="Modality" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Modalities</SelectItem>
                    <SelectItem value="xray">X-Ray</SelectItem>
                    <SelectItem value="ct">CT Scan</SelectItem>
                    <SelectItem value="mri">MRI</SelectItem>
                    <SelectItem value="ultrasound">Ultrasound</SelectItem>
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
              <ImagingOrdersList orders={filteredOrders} />
            </TabsContent>
            <TabsContent value="pending" className="mt-0">
              <ImagingOrdersList orders={filteredOrders} />
            </TabsContent>
            <TabsContent value="in-progress" className="mt-0">
              <ImagingOrdersList orders={filteredOrders} />
            </TabsContent>
            <TabsContent value="completed" className="mt-0">
              <ImagingOrdersList orders={filteredOrders} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}

function ImagingOrdersList({ orders }: { orders: ImagingOrder[] }) {
  if (orders.length === 0) {
    return (
      <div className="p-12 text-center">
        <Scan className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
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
              Exam
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Priority
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Time / Room
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Status
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Findings
            </th>
            <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {orders.map((order) => {
            const StatusIcon = statusStyles[order.status].icon;
            const ModalityIcon = modalityIcons[order.modality];

            return (
              <tr key={order.id} className="hover:bg-muted/30 transition-colors">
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
                    <ModalityIcon className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm">{order.examType}</p>
                      <p className="text-xs text-muted-foreground">{modalityLabels[order.modality]} • {order.bodyPart}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <Badge className={cn("uppercase text-[10px]", priorityStyles[order.priority])}>
                    {order.priority}
                  </Badge>
                </td>
                <td className="py-4 px-4">
                  <p className="text-sm font-medium">{order.scheduledTime}</p>
                  <p className="text-xs text-muted-foreground">{order.room}</p>
                </td>
                <td className="py-4 px-4">
                  <Badge variant="outline" className={cn("text-[10px]", statusStyles[order.status].badge)}>
                    <StatusIcon className="w-3 h-3 mr-1" />
                    {statusStyles[order.status].label}
                  </Badge>
                </td>
                <td className="py-4 px-4 max-w-48">
                  {order.findings ? (
                    <p className="text-xs text-foreground/80 truncate" title={order.findings}>
                      {order.findings}
                    </p>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </td>
                <td className="py-4 px-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {["completed", "reported"].includes(order.status) && (
                      <>
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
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
                        {order.status === "completed" && (
                          <DropdownMenuItem>Create Report</DropdownMenuItem>
                        )}
                        {order.status === "reported" && (
                          <>
                            <DropdownMenuItem>View Images</DropdownMenuItem>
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
