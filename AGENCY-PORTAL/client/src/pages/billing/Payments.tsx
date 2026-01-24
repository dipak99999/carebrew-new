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
import { usePayments, useRecordPayment } from "@/hooks/useBilling";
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
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  Download,
  Eye,
  MoreHorizontal,
  Building2,
  CreditCard,
  Clock,
  CheckCircle,
  Loader2,
  Receipt,
  Filter,
} from "lucide-react";

// Types
type PaymentStatus = "pending" | "processing" | "completed";

interface Payment {
  id: string;
  paymentId: string;
  hospitalName: string;
  hospitalAccount: string;
  amount: number;
  treatment: string;
  patientName: string;
  date: string;
  status: PaymentStatus;
  referenceNumber?: string;
  method: string;
}

// Mock Data
const mockPayments: Payment[] = [
  {
    id: "1",
    paymentId: "PAY-2024-0089",
    hospitalName: "Apollo Hospital",
    hospitalAccount: "APOL****7823",
    amount: 38500.0,
    treatment: "Heart Bypass Surgery",
    patientName: "Sarah Johnson",
    date: "2024-01-14",
    status: "completed",
    referenceNumber: "REF-APL-78234",
    method: "Bank Transfer",
  },
  {
    id: "2",
    paymentId: "PAY-2024-0090",
    hospitalName: "Fortis Hospital",
    hospitalAccount: "FORT****4521",
    amount: 22000.0,
    treatment: "Knee Replacement",
    patientName: "Michael Chen",
    date: "2024-01-12",
    status: "processing",
    method: "Wire Transfer",
  },
  {
    id: "3",
    paymentId: "PAY-2024-0091",
    hospitalName: "Max Healthcare",
    hospitalAccount: "MAX****9087",
    amount: 12500.0,
    treatment: "Dental Implants",
    patientName: "Emma Williams",
    date: "2024-01-15",
    status: "pending",
    method: "Bank Transfer",
  },
  {
    id: "4",
    paymentId: "PAY-2024-0092",
    hospitalName: "Apollo Hospital",
    hospitalAccount: "APOL****7823",
    amount: 55000.0,
    treatment: "Spinal Surgery",
    patientName: "Robert Davis",
    date: "2024-01-16",
    status: "pending",
    method: "Wire Transfer",
  },
  {
    id: "5",
    paymentId: "PAY-2024-0093",
    hospitalName: "Fortis Hospital",
    hospitalAccount: "FORT****4521",
    amount: 7500.0,
    treatment: "Cataract Surgery",
    patientName: "Lisa Anderson",
    date: "2024-01-10",
    status: "completed",
    referenceNumber: "REF-FRT-45219",
    method: "Bank Transfer",
  },
  {
    id: "6",
    paymentId: "PAY-2024-0094",
    hospitalName: "Max Healthcare",
    hospitalAccount: "MAX****9087",
    amount: 31500.0,
    treatment: "Hip Replacement",
    patientName: "James Wilson",
    date: "2024-01-08",
    status: "completed",
    referenceNumber: "REF-MAX-90876",
    method: "Wire Transfer",
  },
  {
    id: "7",
    paymentId: "PAY-2024-0095",
    hospitalName: "Apollo Hospital",
    hospitalAccount: "APOL****7823",
    amount: 17500.0,
    treatment: "Gastric Bypass",
    patientName: "Maria Garcia",
    date: "2024-01-17",
    status: "processing",
    method: "Bank Transfer",
  },
];

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

const getStatusBadge = (status: PaymentStatus) => {
  switch (status) {
    case "pending":
      return <Badge variant="warning">Pending</Badge>;
    case "processing":
      return <Badge variant="secondary">Processing</Badge>;
    case "completed":
      return <Badge variant="success">Completed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const getStatusIcon = (status: PaymentStatus) => {
  switch (status) {
    case "pending":
      return <Clock className="h-4 w-4 text-yellow-500" />;
    case "processing":
      return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
    case "completed":
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    default:
      return <CreditCard className="h-4 w-4" />;
  }
};

export default function Payments() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [hospitalFilter, setHospitalFilter] = useState<string>("all");
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [recordPaymentOpen, setRecordPaymentOpen] = useState(false);

  // API Integration
  const filters = { search: searchQuery, status: statusFilter === 'all' ? undefined : statusFilter };
  const { data, isLoading, isError } = usePayments(filters);
  const recordPayment = useRecordPayment();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError) {
    return <div className="p-8 text-center text-red-500">Failed to load payments</div>;
  }

  const mockPayments = (data?.data || []) as unknown as Payment[];
  const hospitals = [...new Set(mockPayments.map((p) => p.hospitalName))];

  const filteredPayments = mockPayments.filter((payment) => {
    const matchesSearch =
      payment.paymentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.hospitalName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      payment.patientName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || payment.status === statusFilter;
    const matchesHospital =
      hospitalFilter === "all" || payment.hospitalName === hospitalFilter;
    return matchesSearch && matchesStatus && matchesHospital;
  });

  const paymentStats = {
    total: mockPayments.length,
    pending: mockPayments.filter((p) => p.status === "pending").length,
    processing: mockPayments.filter((p) => p.status === "processing").length,
    completed: mockPayments.filter((p) => p.status === "completed").length,
  };

  const totalAmount = mockPayments.reduce((sum, p) => sum + p.amount, 0);
  const completedAmount = mockPayments
    .filter((p) => p.status === "completed")
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingAmount = mockPayments
    .filter((p) => p.status === "pending" || p.status === "processing")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payments</h1>
          <p className="text-muted-foreground">
            Manage payments to partner hospitals
          </p>
        </div>
        <Button onClick={() => setRecordPaymentOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Record Payment
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalAmount)}</div>
            <p className="text-xs text-muted-foreground">
              {paymentStats.total} payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(completedAmount)}
            </div>
            <p className="text-xs text-muted-foreground">
              {paymentStats.completed} payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Processing</CardTitle>
            <Loader2 className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {paymentStats.processing}
            </div>
            <p className="text-xs text-muted-foreground">
              In transit to hospitals
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {formatCurrency(pendingAmount)}
            </div>
            <p className="text-xs text-muted-foreground">
              {paymentStats.pending + paymentStats.processing} awaiting completion
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Payments List */}
      <Card>
        <CardHeader>
          <CardTitle>Payment List</CardTitle>
          <CardDescription>Track all payments made to hospitals</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
            <div className="flex flex-1 gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search payments..."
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
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={hospitalFilter} onValueChange={setHospitalFilter}>
                <SelectTrigger className="w-[180px]">
                  <Building2 className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Hospital" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Hospitals</SelectItem>
                  {hospitals.map((hospital) => (
                    <SelectItem key={hospital} value={hospital}>
                      {hospital}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Payment ID</TableHead>
                <TableHead>Hospital</TableHead>
                <TableHead>Treatment</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPayments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(payment.status)}
                      <span className="font-medium">{payment.paymentId}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <div className="font-medium">{payment.hospitalName}</div>
                        <div className="text-sm text-muted-foreground">
                          {payment.hospitalAccount}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{payment.treatment}</TableCell>
                  <TableCell>{payment.patientName}</TableCell>
                  <TableCell className="font-medium">
                    {formatCurrency(payment.amount)}
                  </TableCell>
                  <TableCell>
                    {new Date(payment.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell>{getStatusBadge(payment.status)}</TableCell>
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
                            setSelectedPayment(payment);
                            setReceiptOpen(true);
                          }}
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        {payment.status === "completed" && (
                          <DropdownMenuItem>
                            <Receipt className="mr-2 h-4 w-4" />
                            View Receipt
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem>
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Payment Receipt Dialog */}
      <Dialog open={receiptOpen} onOpenChange={setReceiptOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Payment Details</DialogTitle>
            <DialogDescription>{selectedPayment?.paymentId}</DialogDescription>
          </DialogHeader>
          {selectedPayment && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <span className="text-muted-foreground">Amount</span>
                <span className="text-2xl font-bold">
                  {formatCurrency(selectedPayment.amount)}
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Hospital</span>
                  <span className="font-medium">{selectedPayment.hospitalName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Account</span>
                  <span className="font-medium">{selectedPayment.hospitalAccount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Treatment</span>
                  <span className="font-medium">{selectedPayment.treatment}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Patient</span>
                  <span className="font-medium">{selectedPayment.patientName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date</span>
                  <span className="font-medium">
                    {new Date(selectedPayment.date).toLocaleDateString("en-US")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Method</span>
                  <span className="font-medium">{selectedPayment.method}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  {getStatusBadge(selectedPayment.status)}
                </div>
                {selectedPayment.referenceNumber && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reference</span>
                    <span className="font-medium font-mono text-sm">
                      {selectedPayment.referenceNumber}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setReceiptOpen(false)}>
              Close
            </Button>
            <Button>
              <Download className="mr-2 h-4 w-4" />
              Download Receipt
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Record Payment Dialog */}
      <Dialog open={recordPaymentOpen} onOpenChange={setRecordPaymentOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record New Payment</DialogTitle>
            <DialogDescription>
              Record a payment made to a hospital
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Hospital</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select hospital" />
                </SelectTrigger>
                <SelectContent>
                  {hospitals.map((hospital) => (
                    <SelectItem key={hospital} value={hospital}>
                      {hospital}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Patient Case</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select patient case" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="case1">Sarah Johnson - Heart Surgery</SelectItem>
                  <SelectItem value="case2">Michael Chen - Knee Replacement</SelectItem>
                  <SelectItem value="case3">Emma Williams - Dental Implants</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Amount</label>
              <Input type="number" placeholder="0.00" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Payment Method</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank">Bank Transfer</SelectItem>
                  <SelectItem value="wire">Wire Transfer</SelectItem>
                  <SelectItem value="check">Check</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Reference Number</label>
              <Input placeholder="Enter reference number" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Date</label>
              <Input type="date" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRecordPaymentOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setRecordPaymentOpen(false)}>
              Record Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
