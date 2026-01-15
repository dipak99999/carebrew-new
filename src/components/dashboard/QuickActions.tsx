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
    bgColor: "bg-primary/10 hover:bg-primary/15 border-primary/20",
    href: "/patients/new",
  },
  {
    label: "Book Appointment",
    icon: CalendarPlus,
    color: "text-info",
    bgColor: "bg-info/10 hover:bg-info/15 border-info/20",
    href: "/appointments/new",
  },
  {
    label: "Admit Patient",
    icon: BedDouble,
    color: "text-primary",
    bgColor: "bg-primary/10 hover:bg-primary/15 border-primary/20",
    href: "/ipd/admit",
  },
  {
    label: "Lab Order",
    icon: FlaskConical,
    color: "text-purple",
    bgColor: "bg-purple/10 hover:bg-purple/15 border-purple/20",
    href: "/lab/order",
  },
  {
    label: "Prescription",
    icon: Pill,
    color: "text-success",
    bgColor: "bg-success/10 hover:bg-success/15 border-success/20",
    href: "/pharmacy/prescription",
  },
  {
    label: "Generate Bill",
    icon: CreditCard,
    color: "text-warning",
    bgColor: "bg-warning/10 hover:bg-warning/15 border-warning/20",
    href: "/billing/new",
  },
  {
    label: "Reports",
    icon: FileText,
    color: "text-muted-foreground",
    bgColor: "bg-muted hover:bg-muted/80 border-border",
    href: "/reports",
  },
  {
    label: "Emergency",
    icon: Ambulance,
    color: "text-destructive",
    bgColor: "bg-destructive/10 hover:bg-destructive/15 border-destructive/20",
    href: "/emergency",
  },
];

export function QuickActions() {
  return (
    <div className="card-dashboard p-6">
      <h3 className="font-heading font-bold text-lg text-foreground mb-5">Quick Actions</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              className={cn(
                "flex flex-col items-center gap-3 p-4 rounded-2xl transition-all duration-200 border",
                action.bgColor,
                "hover:scale-105 hover:shadow-lg"
              )}
            >
              <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center bg-white shadow-sm")}>
                <Icon className={cn("w-6 h-6", action.color)} />
              </div>
              <span className="text-xs font-semibold text-foreground/80 text-center">
                {action.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
