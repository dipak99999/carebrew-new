import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useInvoices, usePayments, useCommissions } from "@/hooks/useBilling";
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
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  FileText,
  CreditCard,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

// Types
interface FinancialSummary {
  totalRevenue: number;
  outstanding: number;
  paid: number;
  commissionEarned: number;
  revenueChange: number;
  outstandingChange: number;
}

interface Transaction {
  id: string;
  type: "invoice" | "payment" | "commission";
  description: string;
  amount: number;
  date: string;
  status: "completed" | "pending" | "processing";
  relatedEntity: string;
}

// Mock Data
const financialSummary: FinancialSummary = {
  totalRevenue: 485750.0,
  outstanding: 67890.0,
  paid: 417860.0,
  commissionEarned: 48575.0,
  revenueChange: 12.5,
  outstandingChange: -8.3,
};

const recentTransactions: Transaction[] = [
  {
    id: "TXN-001",
    type: "invoice",
    description: "Invoice #INV-2024-0156 - Heart Surgery",
    amount: 45000.0,
    date: "2024-01-15",
    status: "completed",
    relatedEntity: "Sarah Johnson",
  },
  {
    id: "TXN-002",
    type: "payment",
    description: "Payment to Apollo Hospital",
    amount: -38500.0,
    date: "2024-01-14",
    status: "completed",
    relatedEntity: "Apollo Hospital",
  },
  {
    id: "TXN-003",
    type: "commission",
    description: "Commission - Orthopedic Treatment",
    amount: 3200.0,
    date: "2024-01-14",
    status: "completed",
    relatedEntity: "Max Healthcare",
  },
  {
    id: "TXN-004",
    type: "invoice",
    description: "Invoice #INV-2024-0157 - Knee Replacement",
    amount: 28000.0,
    date: "2024-01-13",
    status: "pending",
    relatedEntity: "Michael Chen",
  },
  {
    id: "TXN-005",
    type: "payment",
    description: "Payment to Fortis Hospital",
    amount: -22000.0,
    date: "2024-01-12",
    status: "processing",
    relatedEntity: "Fortis Hospital",
  },
  {
    id: "TXN-006",
    type: "commission",
    description: "Commission - Dental Implants",
    amount: 1500.0,
    date: "2024-01-11",
    status: "completed",
    relatedEntity: "Dental Care Clinic",
  },
];

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

const getTransactionStatusBadge = (status: Transaction["status"]) => {
  switch (status) {
    case "completed":
      return <Badge variant="success">Completed</Badge>;
    case "pending":
      return <Badge variant="warning">Pending</Badge>;
    case "processing":
      return <Badge variant="secondary">Processing</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const getTransactionTypeIcon = (type: Transaction["type"]) => {
  switch (type) {
    case "invoice":
      return <FileText className="h-4 w-4 text-blue-500" />;
    case "payment":
      return <CreditCard className="h-4 w-4 text-orange-500" />;
    case "commission":
      return <PieChart className="h-4 w-4 text-green-500" />;
    default:
      return <DollarSign className="h-4 w-4" />;
  }
};

export default function BillingOverview() {
  // API Integration
  const { data: invoicesData, isLoading: invoicesLoading } = useInvoices();
  const { data: paymentsData, isLoading: paymentsLoading } = usePayments();
  const { data: commissionsData, isLoading: commissionsLoading } = useCommissions();

  if (invoicesLoading || paymentsLoading || commissionsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Calculate financial summary from API data
  const invoices = invoicesData?.data || [];
  const payments = paymentsData?.data || [];
  const commissions = commissionsData?.data || [];

  const calculatedSummary: FinancialSummary = {
    totalRevenue: invoices.reduce((sum: number, inv: any) => sum + (inv.total || 0), 0),
    outstanding: invoices.filter((inv: any) => inv.status === 'pending').reduce((sum: number, inv: any) => sum + (inv.total || 0), 0),
    paid: payments.reduce((sum: number, pay: any) => sum + (pay.amount || 0), 0),
    commissionEarned: commissions.reduce((sum: number, com: any) => sum + (com.amount || 0), 0),
    revenueChange: 12.5,
    outstandingChange: -8.3,
  };

  // Combine recent transactions
  const combinedTransactions = [
    ...invoices.slice(0, 3).map((inv: any) => ({
      id: inv.id,
      type: 'invoice' as const,
      description: `Invoice #${inv.invoiceNumber} - ${inv.description || 'Treatment'}`,
      amount: inv.total || 0,
      date: inv.createdAt,
      status: inv.status === 'paid' ? 'completed' as const : 'pending' as const,
      relatedEntity: inv.patientName || 'Patient',
    })),
    ...payments.slice(0, 2).map((pay: any) => ({
      id: pay.id,
      type: 'payment' as const,
      description: pay.description || 'Payment',
      amount: -(pay.amount || 0),
      date: pay.createdAt,
      status: 'completed' as const,
      relatedEntity: pay.recipientName || 'Hospital',
    })),
    ...commissions.slice(0, 1).map((com: any) => ({
      id: com.id,
      type: 'commission' as const,
      description: `Commission - ${com.description || 'Treatment'}`,
      amount: com.amount || 0,
      date: com.createdAt,
      status: com.status === 'paid' ? 'completed' as const : 'pending' as const,
      relatedEntity: com.hospitalName || 'Hospital',
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Billing Overview</h1>
          <p className="text-muted-foreground">
            Monitor your financial performance and recent transactions
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <FileText className="mr-2 h-4 w-4" />
            Export Report
          </Button>
          <Button>
            <DollarSign className="mr-2 h-4 w-4" />
            New Transaction
          </Button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(calculatedSummary.totalRevenue)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
              <span className="text-green-500">
                +{calculatedSummary.revenueChange}%
              </span>
              <span className="ml-1">from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(calculatedSummary.outstanding)}
            </div>
            <div className="flex items-center text-xs text-muted-foreground">
              <ArrowDownRight className="mr-1 h-3 w-3 text-green-500" />
              <span className="text-green-500">
                {calculatedSummary.outstandingChange}%
              </span>
              <span className="ml-1">from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(calculatedSummary.paid)}
            </div>
            <div className="text-xs text-muted-foreground">
              {calculatedSummary.totalRevenue > 0 ? ((calculatedSummary.paid / calculatedSummary.totalRevenue) * 100).toFixed(1) : 0}% collection rate
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Commission Earned</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(calculatedSummary.commissionEarned)}
            </div>
            <div className="text-xs text-muted-foreground">
              10% average commission rate
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common billing operations at your fingertips</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <FileText className="h-6 w-6" />
              <span>Create Invoice</span>
            </Button>
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <CreditCard className="h-6 w-6" />
              <span>Record Payment</span>
            </Button>
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <PieChart className="h-6 w-6" />
              <span>View Commission</span>
            </Button>
            <Button variant="outline" className="h-auto flex-col gap-2 py-4">
              <TrendingUp className="h-6 w-6" />
              <span>Generate Report</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>Latest financial activities across all categories</CardDescription>
          </div>
          <Button variant="outline" size="sm">
            View All
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Related To</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {combinedTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getTransactionTypeIcon(transaction.type)}
                      <span className="capitalize">{transaction.type}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {transaction.description}
                  </TableCell>
                  <TableCell>{transaction.relatedEntity}</TableCell>
                  <TableCell>
                    {new Date(transaction.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell>{getTransactionStatusBadge(transaction.status)}</TableCell>
                  <TableCell
                    className={`text-right font-medium ${
                      transaction.amount >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {transaction.amount >= 0 ? "+" : ""}
                    {formatCurrency(Math.abs(transaction.amount))}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
