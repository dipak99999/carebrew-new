import { cn } from "@/lib/utils";
import {
  Heart,
  Brain,
  Bone,
  Baby,
  Stethoscope,
  Activity,
  Users,
  ArrowUpRight,
} from "lucide-react";

interface DepartmentMetric {
  name: string;
  icon: React.ElementType;
  patients: number;
  change: number;
  color: string;
  bgColor: string;
}

const departments: DepartmentMetric[] = [
  {
    name: "Cardiology",
    icon: Heart,
    patients: 48,
    change: 12,
    color: "text-rose-500",
    bgColor: "bg-rose-500/10",
  },
  {
    name: "Neurology",
    icon: Brain,
    patients: 32,
    change: -5,
    color: "text-violet-500",
    bgColor: "bg-violet-500/10",
  },
  {
    name: "Orthopedics",
    icon: Bone,
    patients: 41,
    change: 8,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
  },
  {
    name: "Pediatrics",
    icon: Baby,
    patients: 27,
    change: 15,
    color: "text-sky-500",
    bgColor: "bg-sky-500/10",
  },
  {
    name: "General",
    icon: Stethoscope,
    patients: 56,
    change: 3,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
  },
  {
    name: "Emergency",
    icon: Activity,
    patients: 18,
    change: 22,
    color: "text-red-500",
    bgColor: "bg-red-500/10",
  },
];

export function DepartmentMetrics() {
  const totalPatients = departments.reduce((sum, d) => sum + d.patients, 0);

  return (
    <div className="bg-card rounded-xl border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-heading font-semibold text-lg">Department Overview</h3>
          <p className="text-sm text-muted-foreground">Patient distribution today</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Users className="w-4 h-4 text-muted-foreground" />
          <span className="font-semibold">{totalPatients}</span>
          <span className="text-muted-foreground">total</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {departments.map((dept) => {
          const Icon = dept.icon;
          const isPositive = dept.change > 0;

          return (
            <div
              key={dept.name}
              className="group p-4 rounded-xl border border-border hover:border-primary/30 hover:shadow-sm transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", dept.bgColor)}>
                  <Icon className={cn("w-5 h-5", dept.color)} />
                </div>
                <span
                  className={cn(
                    "flex items-center gap-0.5 text-xs font-medium",
                    isPositive ? "text-success" : "text-destructive"
                  )}
                >
                  {isPositive ? "+" : ""}
                  {dept.change}%
                  <ArrowUpRight
                    className={cn("w-3 h-3", !isPositive && "rotate-180")}
                  />
                </span>
              </div>
              <div>
                <p className="text-2xl font-heading font-bold">{dept.patients}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{dept.name}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
