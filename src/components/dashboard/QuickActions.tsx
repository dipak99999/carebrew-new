import { cn } from "@/lib/utils";
import {
  UserPlus,
  CalendarPlus,
  BedDouble,
  FlaskConical,
  FileText,
  Pill,
  CreditCard,
  Ambulance,
} from "lucide-react";

interface QuickAction {
  label: string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  href: string;
}

const actions: QuickAction[] = [
  {
    label: "New Patient",
    icon: UserPlus,
    color: "text-primary",
    bgColor: "bg-primary/10 hover:bg-primary/20",
    href: "/patients/new",
  },
  {
    label: "Book Appointment",
    icon: CalendarPlus,
    color: "text-info",
    bgColor: "bg-info/10 hover:bg-info/20",
    href: "/appointments/new",
  },
  {
    label: "Admit Patient",
    icon: BedDouble,
    color: "text-warning",
    bgColor: "bg-warning/10 hover:bg-warning/20",
    href: "/ipd/admit",
  },
  {
    label: "Lab Order",
    icon: FlaskConical,
    color: "text-violet-500",
    bgColor: "bg-violet-500/10 hover:bg-violet-500/20",
    href: "/lab/order",
  },
  {
    label: "Prescription",
    icon: Pill,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10 hover:bg-emerald-500/20",
    href: "/pharmacy/prescription",
  },
  {
    label: "Generate Bill",
    icon: CreditCard,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10 hover:bg-amber-500/20",
    href: "/billing/new",
  },
  {
    label: "Reports",
    icon: FileText,
    color: "text-slate-500",
    bgColor: "bg-slate-500/10 hover:bg-slate-500/20",
    href: "/reports",
  },
  {
    label: "Emergency",
    icon: Ambulance,
    color: "text-destructive",
    bgColor: "bg-destructive/10 hover:bg-destructive/20",
    href: "/emergency",
  },
];

export function QuickActions() {
  return (
    <div className="bg-card rounded-xl border border-border p-6">
      <h3 className="font-heading font-semibold text-lg mb-4">Quick Actions</h3>
      <div className="grid grid-cols-4 gap-3">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              className={cn(
                "flex flex-col items-center gap-2 p-4 rounded-xl transition-all duration-200",
                action.bgColor,
                "hover:scale-105 hover:shadow-md"
              )}
            >
              <Icon className={cn("w-6 h-6", action.color)} />
              <span className="text-xs font-medium text-foreground/80 text-center">
                {action.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
