import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Plus,
  DollarSign,
  Clock,
  CheckCircle2,
  MoreHorizontal,
  FileText,
  Printer,
  Download,
  CreditCard,
  Receipt,
  AlertCircle,
  TrendingUp,
  IndianRupee,
  Wallet,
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

interface Invoice {
  id: string;
  invoiceNo: string;
  patientName: string;
  patientMrn: string;
  type: "opd" | "ipd" | "pharmacy" | "lab" | "radiology";
  department: string;
  amount: number;
  discount: number;
  tax: number;
  total: number;
  paid: number;
  balance: number;
  status: "pending" | "partial" | "paid" | "overdue" | "cancelled";
  paymentMethod?: string;
  createdAt: string;
  dueDate: string;
  insuranceClaim?: boolean;
}

const invoices: Invoice[] = [
  {
    id: "1",
    invoiceNo: "INV-2024-0892",
    patientName: "James Wilson",
    patientMrn: "MRN-2024-0892",
    type: "opd",
    department: "Cardiology",
    amount: 2500,
    discount: 250,
    tax: 112.5,
    total: 2362.5,
    paid: 2362.5,
    balance: 0,
    status: "paid",
    paymentMethod: "UPI",
    createdAt: "2024-01-14",
    dueDate: "2024-01-14",
    insuranceClaim: false,
  },
  {
    id: "2",
    invoiceNo: "INV-2024-0893",
    patientName: "Emily Parker",
    patientMrn: "MRN-2024-0893",
    type: "ipd",
    department: "Orthopedics",
    amount: 125000,
    discount: 12500,
    tax: 5625,
    total: 118125,
    paid: 50000,
    balance: 68125,
    status: "partial",
    paymentMethod: "Insurance + Cash",
    createdAt: "2024-01-08",
    dueDate: "2024-01-20",
    insuranceClaim: true,
  },
  {
    id: "3",
    invoiceNo: "INV-2024-0894",
    patientName: "Robert Chen",
    patientMrn: "MRN-2024-0894",
    type: "ipd",
    department: "Neurology",
    amount: 250000,
    discount: 0,
    tax: 12500,
    total: 262500,
    paid: 0,
    balance: 262500,
    status: "pending",
    createdAt: "2024-01-14",
    dueDate: "2024-01-28",
    insuranceClaim: true,
  },
  {
    id: "4",
    invoiceNo: "INV-2024-0895",
    patientName: "Maria Garcia",
    patientMrn: "MRN-2024-0895",
    type: "lab",
    department: "Laboratory",
    amount: 3500,
    discount: 0,
    tax: 175,
    total: 3675,
    paid: 3675,
    balance: 0,
    status: "paid",
    paymentMethod: "Card",
    createdAt: "2024-01-14",
    dueDate: "2024-01-14",
    insuranceClaim: false,
  },
  {
    id: "5",
    invoiceNo: "INV-2024-0896",
    patientName: "David Kim",
    patientMrn: "MRN-2024-0896",
    type: "pharmacy",
    department: "Pharmacy",
    amount: 1890,
    discount: 189,
    tax: 85,
    total: 1786,
    paid: 1786,
    balance: 0,
    status: "paid",
    paymentMethod: "Cash",
    createdAt: "2024-01-14",
    dueDate: "2024-01-14",
    insuranceClaim: false,
  },
  {
    id: "6",
    invoiceNo: "INV-2024-0897",
    patientName: "Priya Sharma",
    patientMrn: "MRN-2024-0897",
    type: "ipd",
    department: "Maternity",
    amount: 85000,
    discount: 8500,
    tax: 3825,
    total: 80325,
    paid: 80325,
    balance: 0,
    status: "paid",
    paymentMethod: "Insurance",
    createdAt: "2024-01-11",
    dueDate: "2024-01-18",
    insuranceClaim: true,
  },
  {
    id: "7",
    invoiceNo: "INV-2024-0850",
    patientName: "William Brown",
    patientMrn: "MRN-2024-0850",
    type: "opd",
    department: "General Medicine",
    amount: 1500,
    discount: 0,
    tax: 75,
    total: 1575,
    paid: 0,
    balance: 1575,
    status: "overdue",
    createdAt: "2024-01-01",
    dueDate: "2024-01-08",
    insuranceClaim: false,
  },
];

const statusStyles = {
  pending: { badge: "bg-warning/10 text-warning border-warning/20", label: "Pending" },
  partial: { badge: "bg-info/10 text-info border-info/20", label: "Partial" },
  paid: { badge: "bg-success/10 text-success border-success/20", label: "Paid" },
  overdue: { badge: "bg-destructive/10 text-destructive border-destructive/20", label: "Overdue" },
  cancelled: { badge: "bg-muted text-muted-foreground border-muted", label: "Cancelled" },
};

const typeStyles = {
  opd: "bg-primary/10 text-primary",
  ipd: "bg-info/10 text-info",
  pharmacy: "bg-success/10 text-success",
  lab: "bg-purple/10 text-purple",
  radiology: "bg-warning/10 text-warning",
};

export default function BillingPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.patientMrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "pending" && ["pending", "partial"].includes(inv.status)) ||
      (activeTab === "paid" && inv.status === "paid") ||
      (activeTab === "overdue" && inv.status === "overdue");

    const matchesType = typeFilter === "all" || inv.type === typeFilter;

    return matchesSearch && matchesTab && matchesType;
  });

  const totalRevenue = invoices.filter((i) => i.status === "paid").reduce((sum, i) => sum + i.total, 0);
  const pendingAmount = invoices.filter((i) => ["pending", "partial", "overdue"].includes(i.status)).reduce((sum, i) => sum + i.balance, 0);
  const paidCount = invoices.filter((i) => i.status === "paid").length;
  const overdueCount = invoices.filter((i) => i.status === "overdue").length;

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight text-primary">
              Billing & Payments
            </h1>
            <p className="text-muted-foreground mt-1">
              Invoice management and payment tracking
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" />
              Create Invoice
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Today's Revenue</p>
                <p className="text-2xl font-heading font-bold text-success">₹{(totalRevenue / 1000).toFixed(0)}K</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-2xl font-heading font-bold text-warning">₹{(pendingAmount / 1000).toFixed(0)}K</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Receipt className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Invoices</p>
                <p className="text-2xl font-heading font-bold">{invoices.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Paid</p>
                <p className="text-2xl font-heading font-bold text-success">{paidCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Overdue</p>
                <p className="text-2xl font-heading font-bold text-destructive">{overdueCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Invoice List */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-b border-border">
              <TabsList className="bg-muted/50">
                <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  All ({invoices.length})
                </TabsTrigger>
                <TabsTrigger value="pending" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <Clock className="w-4 h-4 mr-1.5" />
                  Pending
                </TabsTrigger>
                <TabsTrigger value="paid" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Paid ({paidCount})
                </TabsTrigger>
                <TabsTrigger value="overdue" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <AlertCircle className="w-4 h-4 mr-1.5" />
                  Overdue ({overdueCount})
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
                    <SelectItem value="pharmacy">Pharmacy</SelectItem>
                    <SelectItem value="lab">Laboratory</SelectItem>
                    <SelectItem value="radiology">Radiology</SelectItem>
                  </SelectContent>
                </Select>

                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search invoices..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <TabsContent value="all" className="mt-0">
              <InvoiceList invoices={filteredInvoices} />
            </TabsContent>
            <TabsContent value="pending" className="mt-0">
              <InvoiceList invoices={filteredInvoices} />
            </TabsContent>
            <TabsContent value="paid" className="mt-0">
              <InvoiceList invoices={filteredInvoices} />
            </TabsContent>
            <TabsContent value="overdue" className="mt-0">
              <InvoiceList invoices={filteredInvoices} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}

function InvoiceList({ invoices }: { invoices: Invoice[] }) {
  if (invoices.length === 0) {
    return (
      <div className="p-12 text-center">
        <Receipt className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-1">No invoices found</h3>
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
              Invoice
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Patient
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Type
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Amount
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Paid
            </th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Balance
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
          {invoices.map((inv) => (
            <tr
              key={inv.id}
              className={cn(
                "hover:bg-muted/30 transition-colors",
                inv.status === "overdue" && "bg-destructive/5"
              )}
            >
              <td className="py-4 px-4">
                <p className="text-sm font-mono font-semibold">{inv.invoiceNo}</p>
                <p className="text-xs text-muted-foreground">{inv.createdAt}</p>
              </td>
              <td className="py-4 px-4">
                <p className="text-sm font-medium">{inv.patientName}</p>
                <p className="text-xs text-muted-foreground">{inv.patientMrn}</p>
              </td>
              <td className="py-4 px-4">
                <Badge className={cn("uppercase text-[10px]", typeStyles[inv.type])}>
                  {inv.type}
                </Badge>
                {inv.insuranceClaim && (
                  <Badge variant="outline" className="ml-1 text-[9px]">
                    Insurance
                  </Badge>
                )}
              </td>
              <td className="py-4 px-4">
                <p className="text-sm font-semibold flex items-center">
                  <IndianRupee className="w-3 h-3" />
                  {inv.total.toLocaleString()}
                </p>
              </td>
              <td className="py-4 px-4">
                <p className="text-sm text-success font-semibold flex items-center">
                  <IndianRupee className="w-3 h-3" />
                  {inv.paid.toLocaleString()}
                </p>
                {inv.paymentMethod && (
                  <p className="text-[10px] text-muted-foreground">{inv.paymentMethod}</p>
                )}
              </td>
              <td className="py-4 px-4">
                <p className={cn(
                  "text-sm font-semibold flex items-center",
                  inv.balance > 0 ? "text-warning" : "text-success"
                )}>
                  <IndianRupee className="w-3 h-3" />
                  {inv.balance.toLocaleString()}
                </p>
              </td>
              <td className="py-4 px-4">
                <Badge variant="outline" className={cn("text-[10px]", statusStyles[inv.status].badge)}>
                  {statusStyles[inv.status].label}
                </Badge>
              </td>
              <td className="py-4 px-4 text-right">
                <div className="flex items-center justify-end gap-2">
                  {inv.balance > 0 && inv.status !== "cancelled" && (
                    <Button size="sm" className="bg-primary hover:bg-primary/90">
                      <CreditCard className="w-4 h-4 mr-1" />
                      Pay
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Printer className="w-4 h-4" />
                  </Button>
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
                      <DropdownMenuItem>Download PDF</DropdownMenuItem>
                      <DropdownMenuItem>Send to Email</DropdownMenuItem>
                      <DropdownMenuItem>Payment History</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive">Void Invoice</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
