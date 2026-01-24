import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useInvoices, useCreateInvoice, useSendInvoice, useMarkInvoicePaid } from "@/hooks/useBilling";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  Download,
  Eye,
  Send,
  MoreHorizontal,
  FileText,
  Clock,
  AlertTriangle,
  Filter,
} from "lucide-react";

// Types
type InvoiceStatus = "draft" | "sent" | "paid" | "overdue";

interface Invoice {
  id: string;
  invoiceNumber: string;
  patientName: string;
  patientEmail: string;
  amount: number;
  date: string;
  dueDate: string;
  status: InvoiceStatus;
  treatment: string;
  hospital: string;
}

// Mock Data
const mockInvoices: Invoice[] = [
  {
    id: "1",
    invoiceNumber: "INV-2024-0156",
    patientName: "Sarah Johnson",
    patientEmail: "sarah.johnson@email.com",
    amount: 45000.0,
    date: "2024-01-15",
    dueDate: "2024-02-15",
    status: "paid",
    treatment: "Heart Bypass Surgery",
    hospital: "Apollo Hospital",
  },
  {
    id: "2",
    invoiceNumber: "INV-2024-0157",
    patientName: "Michael Chen",
    patientEmail: "m.chen@email.com",
    amount: 28000.0,
    date: "2024-01-13",
    dueDate: "2024-02-13",
    status: "sent",
    treatment: "Knee Replacement",
    hospital: "Fortis Hospital",
  },
  {
    id: "3",
    invoiceNumber: "INV-2024-0158",
    patientName: "Emma Williams",
    patientEmail: "emma.w@email.com",
    amount: 15500.0,
    date: "2024-01-10",
    dueDate: "2024-01-25",
    status: "overdue",
    treatment: "Dental Implants",
    hospital: "Max Healthcare",
  },
  {
    id: "4",
    invoiceNumber: "INV-2024-0159",
    patientName: "Robert Davis",
    patientEmail: "r.davis@email.com",
    amount: 62000.0,
    date: "2024-01-16",
    dueDate: "2024-02-16",
    status: "draft",
    treatment: "Spinal Surgery",
    hospital: "Apollo Hospital",
  },
  {
    id: "5",
    invoiceNumber: "INV-2024-0160",
    patientName: "Lisa Anderson",
    patientEmail: "lisa.a@email.com",
    amount: 8500.0,
    date: "2024-01-08",
    dueDate: "2024-02-08",
    status: "paid",
    treatment: "Cataract Surgery",
    hospital: "Fortis Hospital",
  },
  {
    id: "6",
    invoiceNumber: "INV-2024-0161",
    patientName: "James Wilson",
    patientEmail: "j.wilson@email.com",
    amount: 35000.0,
    date: "2024-01-05",
    dueDate: "2024-01-20",
    status: "overdue",
    treatment: "Hip Replacement",
    hospital: "Max Healthcare",
  },
  {
    id: "7",
    invoiceNumber: "INV-2024-0162",
    patientName: "Maria Garcia",
    patientEmail: "m.garcia@email.com",
    amount: 19500.0,
    date: "2024-01-17",
    dueDate: "2024-02-17",
    status: "sent",
    treatment: "Gastric Bypass",
    hospital: "Apollo Hospital",
  },
];

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

const getStatusBadge = (status: InvoiceStatus) => {
  switch (status) {
    case "draft":
      return <Badge variant="secondary">Draft</Badge>;
    case "sent":
      return <Badge variant="default">Sent</Badge>;
    case "paid":
      return <Badge variant="success">Paid</Badge>;
    case "overdue":
      return <Badge variant="destructive">Overdue</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const getStatusIcon = (status: InvoiceStatus) => {
  switch (status) {
    case "draft":
      return <FileText className="h-4 w-4 text-gray-500" />;
    case "sent":
      return <Send className="h-4 w-4 text-blue-500" />;
    case "paid":
      return <FileText className="h-4 w-4 text-green-500" />;
    case "overdue":
      return <AlertTriangle className="h-4 w-4 text-red-500" />;
    default:
      return <FileText className="h-4 w-4" />;
  }
};

export default function Invoices() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  // API Integration
  const filters = { search: searchQuery, status: statusFilter === 'all' ? undefined : statusFilter };
  const { data, isLoading, isError } = useInvoices(filters);
  const createInvoice = useCreateInvoice();
  const sendInvoice = useSendInvoice();
  const markPaid = useMarkInvoicePaid();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError) {
    return <div className="p-8 text-center text-red-500">Failed to load invoices</div>;
  }

  const mockInvoices = (data?.data || []) as unknown as Invoice[];

  const filteredInvoices = mockInvoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.patientName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const invoiceStats = {
    total: mockInvoices.length,
    draft: mockInvoices.filter((i) => i.status === "draft").length,
    sent: mockInvoices.filter((i) => i.status === "sent").length,
    paid: mockInvoices.filter((i) => i.status === "paid").length,
    overdue: mockInvoices.filter((i) => i.status === "overdue").length,
  };

  const totalAmount = mockInvoices.reduce((sum, inv) => sum + inv.amount, 0);
  const paidAmount = mockInvoices
    .filter((i) => i.status === "paid")
    .reduce((sum, inv) => sum + inv.amount, 0);
  const overdueAmount = mockInvoices
    .filter((i) => i.status === "overdue")
    .reduce((sum, inv) => sum + inv.amount, 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
          <p className="text-muted-foreground">
            Manage and track patient invoices
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Invoice
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invoiced</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalAmount)}</div>
            <p className="text-xs text-muted-foreground">
              {invoiceStats.total} invoices
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid</CardTitle>
            <FileText className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(paidAmount)}
            </div>
            <p className="text-xs text-muted-foreground">
              {invoiceStats.paid} invoices
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {invoiceStats.sent + invoiceStats.draft}
            </div>
            <p className="text-xs text-muted-foreground">
              {invoiceStats.draft} drafts, {invoiceStats.sent} sent
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {formatCurrency(overdueAmount)}
            </div>
            <p className="text-xs text-muted-foreground">
              {invoiceStats.overdue} invoices need attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Invoice List</CardTitle>
          <CardDescription>View and manage all patient invoices</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
            <div className="flex flex-1 gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search invoices..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Input type="date" className="w-[150px]" />
              <Input type="date" className="w-[150px]" />
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice #</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Treatment</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(invoice.status)}
                      <span className="font-medium">{invoice.invoiceNumber}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{invoice.patientName}</div>
                      <div className="text-sm text-muted-foreground">
                        {invoice.patientEmail}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div>{invoice.treatment}</div>
                      <div className="text-sm text-muted-foreground">
                        {invoice.hospital}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {formatCurrency(invoice.amount)}
                  </TableCell>
                  <TableCell>
                    {new Date(invoice.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell>
                    {new Date(invoice.dueDate).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedInvoice(invoice);
                            setPreviewOpen(true);
                          }}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          Preview
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Download className="mr-2 h-4 w-4" />
                          Download PDF
                        </DropdownMenuItem>
                        {invoice.status === "draft" && (
                          <DropdownMenuItem>
                            <Send className="mr-2 h-4 w-4" />
                            Send Invoice
                          </DropdownMenuItem>
                        )}
                        {invoice.status === "overdue" && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-orange-600">
                              <AlertTriangle className="mr-2 h-4 w-4" />
                              Send Reminder
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Invoice Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Invoice Preview</DialogTitle>
            <DialogDescription>
              {selectedInvoice?.invoiceNumber}
            </DialogDescription>
          </DialogHeader>
          {selectedInvoice && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground">
                    Bill To
                  </h4>
                  <p className="font-medium">{selectedInvoice.patientName}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedInvoice.patientEmail}
                  </p>
                </div>
                <div className="text-right">
                  <h4 className="text-sm font-medium text-muted-foreground">
                    Invoice Details
                  </h4>
                  <p className="font-medium">{selectedInvoice.invoiceNumber}</p>
                  <p className="text-sm text-muted-foreground">
                    Date:{" "}
                    {new Date(selectedInvoice.date).toLocaleDateString("en-US")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Due:{" "}
                    {new Date(selectedInvoice.dueDate).toLocaleDateString("en-US")}
                  </p>
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Description</TableHead>
                      <TableHead>Hospital</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">
                        {selectedInvoice.treatment}
                      </TableCell>
                      <TableCell>{selectedInvoice.hospital}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(selectedInvoice.amount)}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                <div className="flex justify-end border-t pt-4 mt-4">
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Total Amount</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(selectedInvoice.amount)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>{getStatusBadge(selectedInvoice.status)}</div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>
              Close
            </Button>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Download
            </Button>
            {selectedInvoice?.status === "draft" && (
              <Button>
                <Send className="mr-2 h-4 w-4" />
                Send Invoice
              </Button>
            )}
            {selectedInvoice?.status === "overdue" && (
              <Button variant="destructive">
                <AlertTriangle className="mr-2 h-4 w-4" />
                Send Reminder
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
