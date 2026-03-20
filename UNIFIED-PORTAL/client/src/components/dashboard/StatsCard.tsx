import { cn } from "@/lib/utils";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: LucideIcon;
  variant?: "default" | "primary" | "success" | "warning" | "info" | "purple";
}

export function StatsCard({
  title,
  value,
  change,
  changeLabel = "vs last week",
  icon: Icon,
  variant = "default",
}: StatsCardProps) {
  const isPositive = change && change > 0;
  const isNegative = change && change < 0;

  const iconBgClasses = {
    default: "bg-muted",
    primary: "bg-primary/10",
    success: "bg-success/10",
    warning: "bg-warning/15",
    info: "bg-info/10",
    purple: "bg-purple/10",
  };

  const iconClasses = {
    default: "text-muted-foreground",
    primary: "text-primary",
    success: "text-success",
    warning: "text-warning",
    info: "text-info",
    purple: "text-purple",
  };

  return (
    <div className="card-stats group">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-3xl font-heading font-bold tracking-tight text-foreground animate-count-up">
            {value}
          </p>
        </div>
        <div
          className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110",
            iconBgClasses[variant]
          )}
        >
          <Icon className={cn("w-6 h-6", iconClasses[variant])} />
        </div>
      </div>
      {change !== undefined && (
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-border/50">
          <span
            className={cn(
              "flex items-center gap-1 text-sm font-semibold",
              isPositive && "text-success",
              isNegative && "text-destructive",
              !isPositive && !isNegative && "text-muted-foreground"
            )}
          >
            {isPositive ? (
              <TrendingUp className="w-4 h-4" />
            ) : isNegative ? (
              <TrendingDown className="w-4 h-4" />
            ) : null}
            {isPositive && "+"}
            {change}%
          </span>
          <span className="text-xs text-muted-foreground">{changeLabel}</span>
        </div>
      )}
    </div>
  );
}
