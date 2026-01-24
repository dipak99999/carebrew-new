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
import { useRevenueReport, useCommissionReport } from "@/hooks/useBilling";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Receipt,
  PieChart,
  BarChart3,
  Calendar,
  FileSpreadsheet,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

// Types
interface MetricCard {
  title: string;
  value: number;
  change: number;
  changeLabel: string;
  icon: React.ElementType;
}

interface ChartDataPoint {
  label: string;
  revenue: number;
  expenses: number;
  profit: number;
  commission: number;
}

interface ExpenseCategory {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

// Mock Data
const monthlyData: ChartDataPoint[] = [
  { label: "Aug", revenue: 285000, expenses: 198000, profit: 87000, commission: 28500 },
  { label: "Sep", revenue: 321000, expenses: 215000, profit: 106000, commission: 32100 },
  { label: "Oct", revenue: 298000, expenses: 204000, profit: 94000, commission: 29800 },
  { label: "Nov", revenue: 327600, expenses: 221000, profit: 106600, commission: 32760 },
  { label: "Dec", revenue: 446250, expenses: 289000, profit: 157250, commission: 44625 },
  { label: "Jan", revenue: 312700, expenses: 208000, profit: 104700, commission: 31270 },
];

const expenseCategories: ExpenseCategory[] = [
  { category: "Hospital Payments", amount: 168000, percentage: 65, color: "bg-blue-500" },
  { category: "Operations", amount: 38500, percentage: 15, color: "bg-green-500" },
  { category: "Marketing", amount: 25750, percentage: 10, color: "bg-yellow-500" },
  { category: "Staff Salaries", amount: 20600, percentage: 8, color: "bg-purple-500" },
  { category: "Other", amount: 5150, percentage: 2, color: "bg-gray-500" },
];

const keyMetrics: MetricCard[] = [
  {
    title: "Total Revenue",
    value: 1990550,
    change: 15.3,
    changeLabel: "vs last period",
    icon: DollarSign,
  },
  {
    title: "Total Expenses",
    value: 1335000,
    change: 8.7,
    changeLabel: "vs last period",
    icon: Receipt,
  },
  {
    title: "Net Profit",
    value: 655550,
    change: 28.4,
    changeLabel: "vs last period",
    icon: TrendingUp,
  },
  {
    title: "Commission Earned",
    value: 199055,
    change: 12.1,
    changeLabel: "vs last period",
    icon: PieChart,
  },
];

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
};

export default function Reports() {
  const [reportType, setReportType] = useState("revenue");
  const [dateRange, setDateRange] = useState("6months");
  const [startDate, setStartDate] = useState("2023-08-01");
  const [endDate, setEndDate] = useState("2024-01-31");

  // API Integration
  const { data: revenueData, isLoading: revenueLoading } = useRevenueReport({ startDate, endDate });
  const { data: commissionData, isLoading: commissionLoading } = useCommissionReport({ startDate, endDate });

  if (revenueLoading || commissionLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const monthlyData = (revenueData?.data || []) as unknown as ChartDataPoint[];

  const maxValue = Math.max(
    ...monthlyData.map((d) =>
      reportType === "revenue"
        ? d.revenue
        : reportType === "expenses"
        ? d.expenses
        : reportType === "profit"
        ? d.profit
        : d.commission
    )
  );

  const getDataValue = (d: ChartDataPoint) => {
    switch (reportType) {
      case "revenue":
        return d.revenue;
      case "expenses":
        return d.expenses;
      case "profit":
        return d.profit;
      case "commission":
        return d.commission;
      default:
        return d.revenue;
    }
  };

  const getChartColor = () => {
    switch (reportType) {
      case "revenue":
        return "bg-blue-500";
      case "expenses":
        return "bg-red-500";
      case "profit":
        return "bg-green-500";
      case "commission":
        return "bg-purple-500";
      default:
        return "bg-primary";
    }
  };

  const totalForPeriod = monthlyData.reduce((sum, d) => sum + getDataValue(d), 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Financial Reports</h1>
          <p className="text-muted-foreground">
            Analyze your financial performance with detailed reports
          </p>
        </div>
        <Button>
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Key Metrics Summary */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {keyMetrics.map((metric) => (
          <Card key={metric.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
              <metric.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(metric.value)}</div>
              <div className="flex items-center text-xs text-muted-foreground">
                {metric.change > 0 ? (
                  <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                ) : (
                  <ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
                )}
                <span className={metric.change > 0 ? "text-green-500" : "text-red-500"}>
                  {metric.change > 0 ? "+" : ""}
                  {metric.change}%
                </span>
                <span className="ml-1">{metric.changeLabel}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Report Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Report Configuration</CardTitle>
          <CardDescription>Select report type and date range</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-4">
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger className="w-[180px]">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Report Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue">Revenue</SelectItem>
                  <SelectItem value="expenses">Expenses</SelectItem>
                  <SelectItem value="profit">Profit</SelectItem>
                  <SelectItem value="commission">Commission</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-[180px]">
                  <Calendar className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Date Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30days">Last 30 Days</SelectItem>
                  <SelectItem value="3months">Last 3 Months</SelectItem>
                  <SelectItem value="6months">Last 6 Months</SelectItem>
                  <SelectItem value="1year">Last Year</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-[150px]"
              />
              <span className="flex items-center text-muted-foreground">to</span>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-[150px]"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="capitalize">{reportType} Overview</CardTitle>
              <CardDescription>
                Monthly {reportType} for the selected period
              </CardDescription>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Total for Period</p>
              <p className="text-2xl font-bold">{formatCurrency(totalForPeriod)}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-4 h-64">
            {monthlyData.map((data) => (
              <div key={data.label} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex flex-col items-center">
                  <span className="text-xs text-muted-foreground mb-1">
                    {formatCurrency(getDataValue(data))}
                  </span>
                  <div
                    className={`w-full ${getChartColor()} rounded-t-md transition-all hover:opacity-80`}
                    style={{
                      height: `${(getDataValue(data) / maxValue) * 200}px`,
                    }}
                  />
                </div>
                <span className="text-sm font-medium">{data.label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Reports Tabs */}
      <Tabs defaultValue="breakdown" className="space-y-4">
        <TabsList>
          <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
          <TabsTrigger value="comparison">Comparison</TabsTrigger>
          <TabsTrigger value="expenses">Expense Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="breakdown">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Breakdown</CardTitle>
              <CardDescription>Detailed view of financial metrics by month</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {monthlyData.map((data) => (
                  <div key={data.label} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{data.label} 2024</span>
                      <div className="flex gap-6 text-sm">
                        <span className="text-blue-600">
                          Revenue: {formatCurrency(data.revenue)}
                        </span>
                        <span className="text-red-600">
                          Expenses: {formatCurrency(data.expenses)}
                        </span>
                        <span className="text-green-600 font-medium">
                          Profit: {formatCurrency(data.profit)}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1 h-3">
                      <div
                        className="bg-blue-500 rounded-l"
                        style={{ width: `${(data.revenue / (data.revenue + data.expenses)) * 100}%` }}
                      />
                      <div
                        className="bg-red-400 rounded-r"
                        style={{ width: `${(data.expenses / (data.revenue + data.expenses)) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison">
          <Card>
            <CardHeader>
              <CardTitle>Period Comparison</CardTitle>
              <CardDescription>Compare performance across different periods</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="font-medium">Current Period (Aug - Jan)</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Revenue</span>
                      <span className="font-medium">{formatCurrency(1990550)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Expenses</span>
                      <span className="font-medium">{formatCurrency(1335000)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Net Profit</span>
                      <span className="font-medium text-green-600">{formatCurrency(655550)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Profit Margin</span>
                      <span className="font-medium">32.9%</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h4 className="font-medium">Previous Period (Feb - Jul)</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Revenue</span>
                      <span className="font-medium">{formatCurrency(1725000)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Expenses</span>
                      <span className="font-medium">{formatCurrency(1215000)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Net Profit</span>
                      <span className="font-medium text-green-600">{formatCurrency(510000)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Profit Margin</span>
                      <span className="font-medium">29.6%</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Period Over Period Change</h4>
                <div className="grid gap-4 md:grid-cols-4">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Revenue</p>
                    <p className="text-lg font-bold text-green-600">+15.4%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Expenses</p>
                    <p className="text-lg font-bold text-red-600">+9.9%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Profit</p>
                    <p className="text-lg font-bold text-green-600">+28.5%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Margin</p>
                    <p className="text-lg font-bold text-green-600">+3.3pp</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses">
          <Card>
            <CardHeader>
              <CardTitle>Expense Analysis</CardTitle>
              <CardDescription>Breakdown of expenses by category</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  {expenseCategories.map((expense) => (
                    <div key={expense.category} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded ${expense.color}`} />
                          <span className="font-medium">{expense.category}</span>
                        </div>
                        <span className="text-muted-foreground">
                          {formatCurrency(expense.amount)}
                        </span>
                      </div>
                      <Progress value={expense.percentage} className="h-2" />
                      <p className="text-xs text-muted-foreground text-right">
                        {expense.percentage}% of total
                      </p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-center">
                  {/* Simple pie chart representation */}
                  <div className="relative w-48 h-48">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                      {expenseCategories.reduce(
                        (acc, expense, index) => {
                          const startAngle = acc.currentAngle;
                          const angle = (expense.percentage / 100) * 360;
                          const endAngle = startAngle + angle;
                          const largeArc = angle > 180 ? 1 : 0;

                          const startX = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
                          const startY = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
                          const endX = 50 + 40 * Math.cos((endAngle * Math.PI) / 180);
                          const endY = 50 + 40 * Math.sin((endAngle * Math.PI) / 180);

                          const colors = ["#3b82f6", "#22c55e", "#eab308", "#a855f7", "#6b7280"];

                          acc.paths.push(
                            <path
                              key={expense.category}
                              d={`M 50 50 L ${startX} ${startY} A 40 40 0 ${largeArc} 1 ${endX} ${endY} Z`}
                              fill={colors[index]}
                              className="hover:opacity-80 transition-opacity"
                            />
                          );
                          acc.currentAngle = endAngle;
                          return acc;
                        },
                        { paths: [] as JSX.Element[], currentAngle: 0 }
                      ).paths}
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Total</p>
                        <p className="text-lg font-bold">
                          {formatCurrency(
                            expenseCategories.reduce((sum, e) => sum + e.amount, 0)
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle>Export Options</CardTitle>
          <CardDescription>Download reports in various formats</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button variant="outline">
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Export as Excel
            </Button>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export as PDF
            </Button>
            <Button variant="outline">
              <BarChart3 className="mr-2 h-4 w-4" />
              Export as CSV
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
