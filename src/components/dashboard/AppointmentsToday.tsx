import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight, Video, MapPin, Clock } from "lucide-react";

interface Appointment {
  id: string;
  time: string;
  patient: string;
  type: "in-person" | "video";
  purpose: string;
  status: "upcoming" | "ongoing" | "completed";
}

const appointments: Appointment[] = [
  {
    id: "1",
    time: "09:00 AM",
    patient: "John Smith",
    type: "in-person",
    purpose: "Follow-up Consultation",
    status: "completed",
  },
  {
    id: "2",
    time: "09:30 AM",
    patient: "Sarah Johnson",
    type: "video",
    purpose: "ECG Review",
    status: "completed",
  },
  {
    id: "3",
    time: "10:00 AM",
    patient: "Michael Brown",
    type: "in-person",
    purpose: "New Patient - Chest Pain",
    status: "ongoing",
  },
  {
    id: "4",
    time: "10:30 AM",
    patient: "Emma Davis",
    type: "in-person",
    purpose: "Post-Surgery Checkup",
    status: "upcoming",
  },
  {
    id: "5",
    time: "11:00 AM",
    patient: "William Lee",
    type: "video",
    purpose: "Medication Review",
    status: "upcoming",
  },
  {
    id: "6",
    time: "11:30 AM",
    patient: "Olivia Wilson",
    type: "in-person",
    purpose: "Annual Checkup",
    status: "upcoming",
  },
];

const statusStyles = {
  upcoming: "border-l-muted-foreground/30",
  ongoing: "border-l-primary bg-primary/5",
  completed: "border-l-success/50 opacity-60",
};

export function AppointmentsToday() {
  return (
    <div className="card-dashboard overflow-hidden">
      <div className="p-6 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading font-bold text-lg text-foreground">Today's Schedule</h3>
            <p className="text-sm text-muted-foreground">
              {appointments.length} appointments
            </p>
          </div>
          <Button variant="ghost" size="sm" className="text-primary font-semibold">
            Full Calendar
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-2 max-h-[400px] overflow-y-auto scrollbar-thin">
        {appointments.map((apt) => (
          <div
            key={apt.id}
            className={cn(
              "p-3 rounded-xl border-l-4 transition-all hover:shadow-sm cursor-pointer",
              statusStyles[apt.status]
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">{apt.patient}</span>
                  {apt.type === "video" ? (
                    <Video className="w-3.5 h-3.5 text-info" />
                  ) : (
                    <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {apt.purpose}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="flex items-center gap-1 text-sm font-mono font-semibold text-foreground">
                  <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                  {apt.time}
                </div>
                {apt.status === "ongoing" && (
                  <Badge className="mt-1 bg-primary/10 text-primary border-0 text-[10px] font-semibold">
                    In Session
                  </Badge>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="px-6 py-4 bg-muted/30 border-t border-border/50">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-success" />
              <span className="text-muted-foreground font-medium">Completed: 2</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-muted-foreground font-medium">Ongoing: 1</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-muted-foreground/30" />
              <span className="text-muted-foreground font-medium">Upcoming: 3</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
