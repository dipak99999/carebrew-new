import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Download,
  Calendar,
  TrendingUp,
  Users,
  DollarSign,
  Activity,
  BarChart3,
  PieChart,
  LineChart,
  Clock,
  ChevronRight,
  Filter,
  Printer,
  Mail,
  RefreshCw,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface ReportCategory {
  id: string;
  name: string;
  icon: React.ElementType;
  color: string;
  reports: Report[];
}

interface Report {
  id: string;
  name: string;
  description: string;
  frequency: "daily" | "weekly" | "monthly" | "on-demand";
  lastGenerated?: string;
  format: "pdf" | "excel" | "csv";
}

const reportCategories: ReportCategory[] = [
  {
    id: "financial",
    name: "Financial Reports",
    icon: DollarSign,
    color: "text-success",
    reports: [
      {
        id: "1",
        name: "Daily Revenue Summary",
        description: "Consolidated revenue from all departments",
        frequency: "daily",
        lastGenerated: "2024-01-14 09:00 AM",
        format: "pdf",
      },
      {
        id: "2",
        name: "Outstanding Payments",
        description: "List of pending and overdue invoices",
        frequency: "daily",
        lastGenerated: "2024-01-14 08:00 AM",
        format: "excel",
      },
      {
        id: "3",
        name: "Department-wise Revenue",
        description: "Revenue breakdown by department",
        frequency: "monthly",
        lastGenerated: "2024-01-01",
        format: "pdf",
      },
      {
        id: "4",
        name: "Insurance Claims Report",
        description: "Status of insurance claims and settlements",
        frequency: "weekly",
        lastGenerated: "2024-01-12",
        format: "excel",
      },
    ],
  },
  {
    id: "clinical",
    name: "Clinical Reports",
    icon: Activity,
    color: "text-primary",
    reports: [
      {
        id: "5",
        name: "OPD Statistics",
        description: "Daily OPD patient count and trends",
        frequency: "daily",
        lastGenerated: "2024-01-14 06:00 AM",
        format: "pdf",
      },
      {
        id: "6",
        name: "IPD Census",
        description: "Current bed occupancy and admissions",
        frequency: "daily",
        lastGenerated: "2024-01-14 06:00 AM",
        format: "pdf",
      },
      {
        id: "7",
        name: "Surgery Statistics",
        description: "Operation theatre utilization report",
        frequency: "weekly",
        lastGenerated: "2024-01-12",
        format: "pdf",
      },
      {
        id: "8",
        name: "Emergency Department Report",
        description: "Emergency visits and triage statistics",
        frequency: "daily",
        lastGenerated: "2024-01-14 06:00 AM",
        format: "pdf",
      },
    ],
  },
  {
    id: "patient",
    name: "Patient Reports",
    icon: Users,
    color: "text-info",
    reports: [
      {
        id: "9",
        name: "New Patient Registrations",
        description: "List of newly registered patients",
        frequency: "daily",
        lastGenerated: "2024-01-14 07:00 AM",
        format: "excel",
      },
      {
        id: "10",
        name: "Patient Demographics",
        description: "Age, gender, and location distribution",
        frequency: "monthly",
        lastGenerated: "2024-01-01",
        format: "pdf",
      },
      {
        id: "11",
        name: "Discharge Summary Report",
        description: "List of discharged patients with details",
        frequency: "daily",
        lastGenerated: "2024-01-14 06:00 AM",
        format: "pdf",
      },
    ],
  },
  {
    id: "inventory",
    name: "Inventory Reports",
    icon: BarChart3,
    color: "text-warning",
    reports: [
      {
        id: "12",
        name: "Stock Status Report",
        description: "Current inventory levels across categories",
        frequency: "daily",
        lastGenerated: "2024-01-14 05:00 AM",
        format: "excel",
      },
      {
        id: "13",
        name: "Low Stock Alert",
        description: "Items below reorder level",
        frequency: "daily",
        lastGenerated: "2024-01-14 05:00 AM",
        format: "pdf",
      },
      {
        id: "14",
        name: "Expiry Report",
        description: "Items expiring in next 90 days",
        frequency: "weekly",
        lastGenerated: "2024-01-12",
        format: "excel",
      },
      {
        id: "15",
        name: "Pharmacy Sales Report",
        description: "Drug-wise sales and consumption",
        frequency: "monthly",
        lastGenerated: "2024-01-01",
        format: "excel",
      },
    ],
  },
  {
    id: "diagnostic",
    name: "Diagnostic Reports",
    icon: PieChart,
    color: "text-purple",
    reports: [
      {
        id: "16",
        name: "Lab Test Statistics",
        description: "Test-wise count and TAT analysis",
        frequency: "daily",
        lastGenerated: "2024-01-14 06:00 AM",
        format: "pdf",
      },
      {
        id: "17",
        name: "Radiology Workload",
        description: "Imaging study volumes by modality",
        frequency: "daily",
        lastGenerated: "2024-01-14 06:00 AM",
        format: "pdf",
      },
      {
        id: "18",
        name: "Critical Results Report",
        description: "Critical and abnormal test results",
        frequency: "daily",
        lastGenerated: "2024-01-14 06:00 AM",
        format: "pdf",
      },
    ],
  },
];

const frequencyStyles = {
  daily: "bg-success/10 text-success",
  weekly: "bg-info/10 text-info",
  monthly: "bg-purple/10 text-purple",
  "on-demand": "bg-muted text-muted-foreground",
};

export default function ReportsPage() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [dateRange, setDateRange] = useState("today");

  const filteredCategories = selectedCategory === "all"
    ? reportCategories
    : reportCategories.filter(c => c.id === selectedCategory);

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight text-primary">
              Reports & Analytics
            </h1>
            <p className="text-muted-foreground mt-1">
              Generate and download hospital reports
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh All
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <FileText className="w-4 h-4 mr-2" />
              Custom Report
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Reports</p>
                <p className="text-2xl font-heading font-bold">
                  {reportCategories.reduce((sum, c) => sum + c.reports.length, 0)}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Generated Today</p>
                <p className="text-2xl font-heading font-bold text-success">12</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Scheduled</p>
                <p className="text-2xl font-heading font-bold">8</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <Download className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Downloads</p>
                <p className="text-2xl font-heading font-bold">156</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center gap-4">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {reportCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Report Categories */}
        <div className="space-y-6">
          {filteredCategories.map((category) => {
            const Icon = category.icon;

            return (
              <div key={category.id} className="bg-card rounded-xl border border-border overflow-hidden">
                <div className="p-4 border-b border-border bg-muted/30">
                  <div className="flex items-center gap-3">
                    <Icon className={cn("w-5 h-5", category.color)} />
                    <h3 className="font-heading font-bold text-lg text-foreground">{category.name}</h3>
                    <Badge variant="outline" className="ml-auto">
                      {category.reports.length} reports
                    </Badge>
                  </div>
                </div>

                <div className="divide-y divide-border">
                  {category.reports.map((report) => (
                    <div
                      key={report.id}
                      className="p-4 hover:bg-muted/30 transition-colors group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                          <FileText className="w-5 h-5 text-muted-foreground" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-sm text-foreground">{report.name}</h4>
                            <Badge className={cn("text-[9px] capitalize", frequencyStyles[report.frequency])}>
                              {report.frequency}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{report.description}</p>
                          {report.lastGenerated && (
                            <p className="text-[10px] text-muted-foreground/70 mt-1">
                              Last generated: {report.lastGenerated}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button size="sm" variant="ghost">
                            <Mail className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost">
                            <Printer className="w-4 h-4" />
                          </Button>
                          <Button size="sm" className="bg-primary hover:bg-primary/90">
                            <Download className="w-4 h-4 mr-1" />
                            {report.format.toUpperCase()}
                          </Button>
                          <Button size="sm" variant="ghost">
                            <ChevronRight className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
