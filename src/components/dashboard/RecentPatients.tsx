import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ChevronRight, Clock, Stethoscope } from "lucide-react";

interface Patient {
  id: string;
  name: string;
  age: number;
  gender: "M" | "F";
  mrn: string;
  department: string;
  doctor: string;
  status: "waiting" | "in-progress" | "completed";
  waitTime: string;
}

const patients: Patient[] = [
  {
    id: "1",
    name: "James Wilson",
    age: 45,
    gender: "M",
    mrn: "MRN-2024-0892",
    department: "Cardiology",
    doctor: "Dr. Sarah Chen",
    status: "in-progress",
    waitTime: "15 min",
  },
  {
    id: "2",
    name: "Emily Parker",
    age: 32,
    gender: "F",
    mrn: "MRN-2024-0893",
    department: "Orthopedics",
    doctor: "Dr. Michael Ross",
    status: "waiting",
    waitTime: "28 min",
  },
  {
    id: "3",
    name: "Robert Chen",
    age: 58,
    gender: "M",
    mrn: "MRN-2024-0894",
    department: "Neurology",
    doctor: "Dr. Lisa Wong",
    status: "waiting",
    waitTime: "42 min",
  },
  {
    id: "4",
    name: "Maria Garcia",
    age: 28,
    gender: "F",
    mrn: "MRN-2024-0895",
    department: "General Medicine",
    doctor: "Dr. James Miller",
    status: "completed",
    waitTime: "—",
  },
  {
    id: "5",
    name: "David Kim",
    age: 67,
    gender: "M",
    mrn: "MRN-2024-0896",
    department: "Cardiology",
    doctor: "Dr. Sarah Chen",
    status: "waiting",
    waitTime: "5 min",
  },
];

const statusStyles = {
  waiting: "bg-accent/15 text-amber-700 border-accent/30",
  "in-progress": "bg-info/10 text-info border-info/20",
  completed: "bg-success/10 text-success border-success/20",
};

const statusLabels = {
  waiting: "Waiting",
  "in-progress": "In Progress",
  completed: "Completed",
};

export function RecentPatients() {
  return (
    <div className="card-dashboard overflow-hidden">
      <div className="p-6 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-heading font-bold text-lg text-foreground">Recent Patients</h3>
            <p className="text-sm text-muted-foreground">Today's OPD queue</p>
          </div>
          <Button variant="ghost" size="sm" className="text-primary font-semibold">
            View All
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>

      <div className="divide-y divide-border/50">
        {patients.map((patient) => (
          <div
            key={patient.id}
            className="p-4 hover:bg-muted/30 transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <Avatar className="w-11 h-11 border-2 border-border">
                <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                  {patient.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>

              {/* Patient Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-sm text-foreground truncate">{patient.name}</h4>
                  <span className="text-xs text-muted-foreground font-mono">
                    {patient.age}{patient.gender} • {patient.mrn}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Stethoscope className="w-3 h-3" />
                    {patient.department}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {patient.doctor}
                  </span>
                </div>
              </div>

              {/* Status & Wait Time */}
              <div className="text-right">
                <Badge
                  variant="outline"
                  className={cn("text-[10px] font-semibold", statusStyles[patient.status])}
                >
                  {statusLabels[patient.status]}
                </Badge>
                {patient.status === "waiting" && (
                  <div className="flex items-center justify-end gap-1 mt-1.5">
                    <Clock className="w-3 h-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{patient.waitTime}</span>
                  </div>
                )}
              </div>

              {/* Arrow */}
              <ChevronRight className="w-4 h-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
