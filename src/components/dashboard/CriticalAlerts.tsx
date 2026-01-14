import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  Heart,
  Thermometer,
  Droplets,
  Clock,
  X,
} from "lucide-react";

interface Alert {
  id: string;
  type: "critical" | "warning" | "info";
  title: string;
  patient: string;
  mrn: string;
  value: string;
  unit: string;
  time: string;
  icon: React.ElementType;
}

const alerts: Alert[] = [
  {
    id: "1",
    type: "critical",
    title: "Critical BP Reading",
    patient: "Robert Chen",
    mrn: "MRN-2024-0894",
    value: "180/120",
    unit: "mmHg",
    time: "2 min ago",
    icon: Heart,
  },
  {
    id: "2",
    type: "critical",
    title: "Low SpO2 Level",
    patient: "Maria Santos",
    mrn: "MRN-2024-0901",
    value: "88",
    unit: "%",
    time: "5 min ago",
    icon: Droplets,
  },
  {
    id: "3",
    type: "warning",
    title: "High Temperature",
    patient: "David Wilson",
    mrn: "MRN-2024-0887",
    value: "103.4",
    unit: "°F",
    time: "12 min ago",
    icon: Thermometer,
  },
];

const alertStyles = {
  critical: {
    container: "border-l-destructive bg-destructive/5",
    badge: "bg-destructive text-destructive-foreground",
    icon: "text-destructive",
  },
  warning: {
    container: "border-l-warning bg-warning/5",
    badge: "bg-warning text-warning-foreground",
    icon: "text-warning",
  },
  info: {
    container: "border-l-info bg-info/5",
    badge: "bg-info text-info-foreground",
    icon: "text-info",
  },
};

export function CriticalAlerts() {
  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <div className="p-4 border-b border-border bg-destructive/5">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-destructive animate-pulse" />
          <h3 className="font-heading font-semibold">Critical Alerts</h3>
          <Badge variant="destructive" className="ml-auto">
            {alerts.filter((a) => a.type === "critical").length} Critical
          </Badge>
        </div>
      </div>

      <div className="divide-y divide-border">
        {alerts.map((alert) => {
          const styles = alertStyles[alert.type];
          const Icon = alert.icon;

          return (
            <div
              key={alert.id}
              className={cn(
                "p-4 border-l-4 transition-colors hover:bg-muted/30",
                styles.container
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center",
                    alert.type === "critical" ? "bg-destructive/10" : "bg-warning/10"
                  )}
                >
                  <Icon className={cn("w-5 h-5", styles.icon)} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold">{alert.title}</h4>
                    <Badge className={cn("text-[10px]", styles.badge)}>
                      {alert.type.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {alert.patient}{" "}
                    <span className="font-mono text-xs">({alert.mrn})</span>
                  </p>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-lg font-heading font-bold">
                      {alert.value}
                      <span className="text-xs font-normal text-muted-foreground ml-1">
                        {alert.unit}
                      </span>
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {alert.time}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button size="sm" variant="outline" className="h-8 text-xs">
                    View
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8">
                    <X className="w-4 h-4 text-muted-foreground" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 bg-muted/30 text-center">
        <Button variant="ghost" size="sm" className="text-xs text-primary">
          View All Alerts
        </Button>
      </div>
    </div>
  );
}
