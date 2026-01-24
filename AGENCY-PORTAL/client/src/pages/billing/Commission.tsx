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
import { useCommissions, useMarkCommissionPaid, useCommissionReport } from "@/hooks/useBilling";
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
  Search,
  Download,
  TrendingUp,
  Building2,
  DollarSign,
  Percent,
  Filter,
  Calendar,
  ArrowUpRight,
} from "lucide-react";

// Types
interface CommissionRecord {
  id: string;
  caseId: string;
  patientName: string;
  hospitalName: string;
  treatment: string;
  treatmentCost: number;
  commissionRate: number;
  commissionAmount: number;
  date: string;
  status: "paid" | "pending";
}

interface PeriodSummary {
  period: string;
  totalCases: number;
  totalTreatmentValue: number;
  totalCommission: number;
  avgCommissionRate: number;
}

// Mock Data
const mockCommissions: CommissionRecord[] = [
  {
    id: "1",
    caseId: "CASE-2024-0156",
    patientName: "Sarah Johnson",
    hospitalName: "Apollo Hospital",
    treatment: "Heart Bypass Surgery",
    treatmentCost: 45000.0,
    commissionRate: 10,
    commissionAmount: 4500.0,
    date: "2024-01-15",
    status: "paid",
  },
  {
    id: "2",
    caseId: "CASE-2024-0157",
    patientName: "Michael Chen",
    hospitalName: "Fortis Hospital",
    treatment: "Knee Replacement",
    treatmentCost: 28000.0,
    commissionRate: 12,
    commissionAmount: 3360.0,
    date: "2024-01-13",
    status: "paid",
  },
  {
    id: "3",
    caseId: "CASE-2024-0158",
    patientName: "Emma Williams",
    hospitalName: "Max Healthcare",
    treatment: "Dental Implants",
    treatmentCost: 15500.0,
    commissionRate: 8,
    commissionAmount: 1240.0,
    date: "2024-01-10",
    status: "pending",
  },
  {
    id: "4",
    caseId: "CASE-2024-0159",
    patientName: "Robert Davis",
    hospitalName: "Apollo Hospital",
    treatment: "Spinal Surgery",
    treatmentCost: 62000.0,
    commissionRate: 10,
    commissionAmount: 6200.0,
    date: "2024-01-16",
    status: "pending",
  },
  {
    id: "5",
    caseId: "CASE-2024-0160",
    patientName: "Lisa Anderson",
    hospitalName: "Fortis Hospital",
    treatment: "Cataract Surgery",
    treatmentCost: 8500.0,
    commissionRate: 12,
    commissionAmount: 1020.0,
    date: "2024-01-08",
    status: "paid",
  },
  {
    id: "6",
    caseId: "CASE-2024-0161",
    patientName: "James Wilson",
    hospitalName: "Max Healthcare",
    treatment: "Hip Replacement",
    treatmentCost: 35000.0,
    commissionRate: 8,
    commissionAmount: 2800.0,
    date: "2024-01-05",
    status: "paid",
  },
  {
    id: "7",
    caseId: "CASE-2024-0162",
    patientName: "Maria Garcia",
    hospitalName: "Apollo Hospital",
    treatment: "Gastric Bypass",
    treatmentCost: 19500.0,
    commissionRate: 10,
    commissionAmount: 1950.0,
    date: "2024-01-17",
    status: "pending",
  },
  {
    id: "8",
    caseId: "CASE-2024-0163",
    patientName: "David Brown",
    hospitalName: "Fortis Hospital",
    treatment: "Liver Transplant",
    treatmentCost: 85000.0,
    commissionRate: 12,
    commissionAmount: 10200.0,
    date: "2024-01-18",
    status: "pending",
  },
];

const periodSummaries: PeriodSummary[] = [
  {
    period: "January 2024",
    totalCases: 8,
    totalTreatmentValue: 298500,
    totalCommission: 31270,
    avgCommissionRate: 10.5,
  },
  {
    period: "December 2023",
    totalCases: 12,
    totalTreatmentValue: 425000,
    totalCommission: 44625,
    avgCommissionRate: 10.5,
  },
  {
    period: "November 2023",
    totalCases: 10,
    totalTreatmentValue: 312000,
    totalCommission: 32760,
    avgCommissionRate: 10.5,
  },
];

// Simple bar chart data for trends
const monthlyTrends = [
  { month: "Aug", value: 28500 },
  { month: "Sep", value: 32100 },
  { month: "Oct", value: 29800 },
  { month: "Nov", value: 32760 },
  { month: "Dec", value: 44625 },
  { month: "Jan", value: 31270 },
];

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
};

const getStatusBadge = (status: CommissionRecord["status"]) => {
  switch (status) {
    case "paid":
      return <Badge variant="success">Paid</Badge>;
    case "pending":
      return <Badge variant="warning">Pending</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

export default function Commission() {
  const [searchQuery, setSearchQuery] = useState("");
  const [hospitalFilter, setHospitalFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // API Integration
  const filters = { search: searchQuery, status: statusFilter === 'all' ? undefined : statusFilter };
  const { data, isLoading, isError } = useCommissions(filters);
  const markPaid = useMarkCommissionPaid();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError) {
    return <div className="p-8 text-center text-red-500">Failed to load commissions</div>;
  }

  const mockCommissions = (data?.data || []) as unknown as CommissionRecord[];
  const hospitals = [...new Set(mockCommissions.map((c) => c.hospitalName))];

  const filteredCommissions = mockCommissions.filter((commission) => {
    const matchesSearch =
      commission.caseId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      commission.patientName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesHospital =
      hospitalFilter === "all" || commission.hospitalName === hospitalFilter;
    const matchesStatus =
      statusFilter === "all" || commission.status === statusFilter;
    return matchesSearch && matchesHospital && matchesStatus;
  });

  const totalCommission = mockCommissions.reduce(
    (sum, c) => sum + c.commissionAmount,
    0
  );
  const paidCommission = mockCommissions
    .filter((c) => c.status === "paid")
    .reduce((sum, c) => sum + c.commissionAmount, 0);
  const pendingCommission = mockCommissions
    .filter((c) => c.status === "pending")
    .reduce((sum, c) => sum + c.commissionAmount, 0);
  const avgCommissionRate =
    mockCommissions.reduce((sum, c) => sum + c.commissionRate, 0) /
    mockCommissions.length;

  const maxTrendValue = Math.max(...monthlyTrends.map((t) => t.value));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Commission Tracking</h1>
          <p className="text-muted-foreground">
            Track and manage your agency commissions
          </p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Commission</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalCommission)}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
              <span className="text-green-500">+8.2%</span>
              <span className="ml-1">from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid Commission</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(paidCommission)}
            </div>
            <p className="text-xs text-muted-foreground">
              {mockCommissions.filter((c) => c.status === "paid").length} cases
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Commission</CardTitle>
            <DollarSign className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {formatCurrency(pendingCommission)}
            </div>
            <p className="text-xs text-muted-foreground">
              {mockCommissions.filter((c) => c.status === "pending").length} cases awaiting
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Commission Rate</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgCommissionRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Across all hospitals</p>
          </CardContent>
        </Card>
      </div>

      {/* Commission Trends Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Commission Trends</CardTitle>
          <CardDescription>Monthly commission earnings over the past 6 months</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2 h-48">
            {monthlyTrends.map((trend) => (
              <div key={trend.month} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex flex-col items-center">
                  <span className="text-xs text-muted-foreground mb-1">
                    {formatCurrency(trend.value).replace(".00", "")}
                  </span>
                  <div
                    className="w-full bg-primary/80 rounded-t-md transition-all hover:bg-primary"
                    style={{
                      height: `${(trend.value / maxTrendValue) * 150}px`,
                    }}
                  />
                </div>
                <span className="text-sm font-medium">{trend.month}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Period Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Commission Summary by Period</CardTitle>
          <CardDescription>Overview of commission earnings by month</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Period</TableHead>
                <TableHead>Total Cases</TableHead>
                <TableHead>Treatment Value</TableHead>
                <TableHead>Commission Earned</TableHead>
                <TableHead>Avg. Rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {periodSummaries.map((summary) => (
                <TableRow key={summary.period}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      {summary.period}
                    </div>
                  </TableCell>
                  <TableCell>{summary.totalCases}</TableCell>
                  <TableCell>{formatCurrency(summary.totalTreatmentValue)}</TableCell>
                  <TableCell className="font-medium text-green-600">
                    {formatCurrency(summary.totalCommission)}
                  </TableCell>
                  <TableCell>{summary.avgCommissionRate}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Commission Details */}
      <Card>
        <CardHeader>
          <CardTitle>Commission Details</CardTitle>
          <CardDescription>Detailed breakdown of commission by case</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
            <div className="flex flex-1 gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by case ID or patient..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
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
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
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
                <TableHead>Case ID</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Hospital</TableHead>
                <TableHead>Treatment</TableHead>
                <TableHead>Treatment Cost</TableHead>
                <TableHead>Rate</TableHead>
                <TableHead>Commission</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCommissions.map((commission) => (
                <TableRow key={commission.id}>
                  <TableCell className="font-medium">{commission.caseId}</TableCell>
                  <TableCell>{commission.patientName}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      {commission.hospitalName}
                    </div>
                  </TableCell>
                  <TableCell>{commission.treatment}</TableCell>
                  <TableCell>{formatCurrency(commission.treatmentCost)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{commission.commissionRate}%</Badge>
                  </TableCell>
                  <TableCell className="font-medium text-green-600">
                    {formatCurrency(commission.commissionAmount)}
                  </TableCell>
                  <TableCell>{getStatusBadge(commission.status)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Total Calculation */}
          <div className="flex justify-end mt-4 pt-4 border-t">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">
                Total Commission ({filteredCommissions.length} cases)
              </p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(
                  filteredCommissions.reduce((sum, c) => sum + c.commissionAmount, 0)
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
