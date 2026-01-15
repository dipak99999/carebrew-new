import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Phone, MessageCircle, ChevronRight } from "lucide-react";

interface StaffMember {
  id: string;
  name: string;
  role: string;
  department: string;
  status: "available" | "busy" | "on-break";
  avatar?: string;
  shift: string;
}

const staffMembers: StaffMember[] = [
  {
    id: "1",
    name: "Dr. Sarah Chen",
    role: "Senior Cardiologist",
    department: "Cardiology",
    status: "available",
    shift: "8:00 AM - 4:00 PM",
  },
  {
    id: "2",
    name: "Dr. Michael Ross",
    role: "Orthopedic Surgeon",
    department: "Orthopedics",
    status: "busy",
    shift: "9:00 AM - 5:00 PM",
  },
  {
    id: "3",
    name: "Nurse Priya Sharma",
    role: "Head Nurse",
    department: "ICU",
    status: "available",
    shift: "6:00 AM - 2:00 PM",
  },
  {
    id: "4",
    name: "Dr. Lisa Wong",
    role: "Neurologist",
    department: "Neurology",
    status: "on-break",
    shift: "10:00 AM - 6:00 PM",
  },
  {
    id: "5",
    name: "Dr. James Miller",
    role: "General Physician",
    department: "OPD",
    status: "available",
    shift: "8:00 AM - 4:00 PM",
  },
];

const statusStyles = {
  available: {
    dot: "bg-success",
    label: "Available",
    badge: "bg-success/10 text-success border-success/20",
  },
  busy: {
    dot: "bg-destructive",
    label: "In Consultation",
    badge: "bg-destructive/10 text-destructive border-destructive/20",
  },
  "on-break": {
    dot: "bg-warning",
    label: "On Break",
    badge: "bg-warning/10 text-warning border-warning/20",
  },
};

export function StaffOnDuty() {
  const availableCount = staffMembers.filter(s => s.status === "available").length;
  const busyCount = staffMembers.filter(s => s.status === "busy").length;

  return (
    <div className="card-dashboard overflow-hidden">
      <div className="p-6 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading font-bold text-lg text-foreground">Staff On Duty</h3>
            <p className="text-sm text-muted-foreground">Current shift personnel</p>
          </div>
          <Button variant="ghost" size="sm" className="text-primary font-semibold">
            View All
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-4 mt-4 text-sm">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-success" />
            <span className="text-muted-foreground font-medium">{availableCount} Available</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-destructive" />
            <span className="text-muted-foreground font-medium">{busyCount} Busy</span>
          </span>
        </div>
      </div>

      <div className="divide-y divide-border/50">
        {staffMembers.map((staff) => {
          const styles = statusStyles[staff.status];

          return (
            <div
              key={staff.id}
              className="p-4 hover:bg-muted/30 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                {/* Avatar with status */}
                <div className="relative">
                  <Avatar className="w-11 h-11 border-2 border-border">
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                      {staff.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <span className={cn(
                    "absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-card",
                    styles.dot
                  )} />
                </div>

                {/* Staff Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-foreground truncate">{staff.name}</h4>
                    <Badge
                      variant="outline"
                      className={cn("text-[10px] font-semibold", styles.badge)}
                    >
                      {styles.label}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {staff.role} • {staff.department}
                  </p>
                  <p className="text-[10px] text-muted-foreground/70 mt-0.5">
                    Shift: {staff.shift}
                  </p>
                </div>

                {/* Quick Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button size="icon" variant="ghost" className="h-8 w-8">
                    <Phone className="w-4 h-4 text-primary" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8">
                    <MessageCircle className="w-4 h-4 text-muted-foreground" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
