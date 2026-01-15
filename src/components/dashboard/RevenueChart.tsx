import { cn } from "@/lib/utils";
import { TrendingUp, ArrowUpRight, IndianRupee } from "lucide-react";

interface RevenueData {
  month: string;
  amount: number;
  target: number;
}

const revenueData: RevenueData[] = [
  { month: "Jan", amount: 42000, target: 45000 },
  { month: "Feb", amount: 48000, target: 45000 },
  { month: "Mar", amount: 51000, target: 50000 },
  { month: "Apr", amount: 47000, target: 50000 },
  { month: "May", amount: 55000, target: 52000 },
  { month: "Jun", amount: 58000, target: 55000 },
];

const maxAmount = Math.max(...revenueData.map(d => Math.max(d.amount, d.target)));

export function RevenueChart() {
  const totalRevenue = revenueData.reduce((sum, d) => sum + d.amount, 0);
  const totalTarget = revenueData.reduce((sum, d) => sum + d.target, 0);
  const percentageVsTarget = ((totalRevenue / totalTarget) * 100).toFixed(1);

  return (
    <div className="card-dashboard p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-heading font-bold text-lg text-foreground">Revenue Overview</h3>
          <p className="text-sm text-muted-foreground">Monthly revenue vs target</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-success/10 text-success text-sm font-semibold">
          <TrendingUp className="w-4 h-4" />
          {percentageVsTarget}% of target
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-primary/5 rounded-xl p-3 border border-primary/10">
          <p className="text-xs text-muted-foreground font-medium">This Month</p>
          <p className="text-xl font-heading font-bold text-foreground flex items-center gap-1">
            <IndianRupee className="w-4 h-4" />
            58K
          </p>
          <span className="flex items-center gap-0.5 text-xs font-bold text-success mt-1">
            +12% <ArrowUpRight className="w-3 h-3" />
          </span>
        </div>
        <div className="bg-muted/50 rounded-xl p-3 border border-border">
          <p className="text-xs text-muted-foreground font-medium">Last Month</p>
          <p className="text-xl font-heading font-bold text-foreground flex items-center gap-1">
            <IndianRupee className="w-4 h-4" />
            55K
          </p>
          <span className="text-xs text-muted-foreground mt-1">May 2024</span>
        </div>
        <div className="bg-muted/50 rounded-xl p-3 border border-border">
          <p className="text-xs text-muted-foreground font-medium">Quarterly</p>
          <p className="text-xl font-heading font-bold text-foreground flex items-center gap-1">
            <IndianRupee className="w-4 h-4" />
            160K
          </p>
          <span className="text-xs text-muted-foreground mt-1">Q2 2024</span>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="space-y-4">
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-primary" />
            <span className="text-muted-foreground">Revenue</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-muted-foreground/30 border border-dashed border-muted-foreground" />
            <span className="text-muted-foreground">Target</span>
          </div>
        </div>

        <div className="flex items-end justify-between gap-3 h-32">
          {revenueData.map((data, index) => {
            const revenueHeight = (data.amount / maxAmount) * 100;
            const targetHeight = (data.target / maxAmount) * 100;
            const metTarget = data.amount >= data.target;

            return (
              <div key={data.month} className="flex-1 flex flex-col items-center gap-2">
                <div className="relative w-full h-full flex items-end justify-center gap-1">
                  {/* Revenue Bar */}
                  <div
                    className={cn(
                      "w-6 rounded-t-md transition-all duration-500 hover:opacity-80",
                      metTarget ? "bg-primary" : "bg-primary/60"
                    )}
                    style={{ height: `${revenueHeight}%` }}
                  />
                  {/* Target Line Indicator */}
                  <div
                    className="absolute w-full border-t-2 border-dashed border-muted-foreground/40"
                    style={{ bottom: `${targetHeight}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground font-medium">{data.month}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Revenue Breakdown */}
      <div className="mt-6 pt-6 border-t border-border/50">
        <h4 className="text-sm font-semibold text-foreground mb-3">Revenue Sources</h4>
        <div className="space-y-3">
          <RevenueSource label="OPD Consultations" amount={28500} percentage={49} color="bg-primary" />
          <RevenueSource label="IPD Services" amount={18200} percentage={31} color="bg-info" />
          <RevenueSource label="Laboratory" amount={7800} percentage={13} color="bg-purple" />
          <RevenueSource label="Pharmacy" amount={3500} percentage={7} color="bg-success" />
        </div>
      </div>
    </div>
  );
}

function RevenueSource({
  label,
  amount,
  percentage,
  color
}: {
  label: string;
  amount: number;
  percentage: number;
  color: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className={cn("w-2 h-2 rounded-full", color)} />
      <span className="flex-1 text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold text-foreground">₹{(amount / 1000).toFixed(1)}K</span>
      <span className="text-xs text-muted-foreground w-8 text-right">{percentage}%</span>
    </div>
  );
}
