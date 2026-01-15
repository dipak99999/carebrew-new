import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Search,
  Plus,
  Calendar,
  Clock,
  Video,
  MapPin,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Phone,
  CheckCircle2,
  XCircle,
  Filter,
  CalendarDays,
  Users,
  Timer,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface Appointment {
  id: string;
  patientName: string;
  patientMrn: string;
  patientAge: number;
  patientGender: "M" | "F";
  patientPhone: string;
  doctor: string;
  department: string;
  date: string;
  time: string;
  duration: number;
  type: "in-person" | "video" | "phone";
  status: "scheduled" | "confirmed" | "completed" | "cancelled" | "no-show";
  purpose: string;
  isFirstVisit: boolean;
}

const appointments: Appointment[] = [
  {
    id: "1",
    patientName: "John Smith",
    patientMrn: "MRN-2024-0880",
    patientAge: 45,
    patientGender: "M",
    patientPhone: "+91 98765 43201",
    doctor: "Dr. Sarah Chen",
    department: "Cardiology",
    date: "2024-01-14",
    time: "09:00",
    duration: 30,
    type: "in-person",
    status: "completed",
    purpose: "Follow-up Consultation",
    isFirstVisit: false,
  },
  {
    id: "2",
    patientName: "Sarah Johnson",
    patientMrn: "MRN-2024-0881",
    patientAge: 32,
    patientGender: "F",
    patientPhone: "+91 98765 43202",
    doctor: "Dr. Sarah Chen",
    department: "Cardiology",
    date: "2024-01-14",
    time: "09:30",
    duration: 30,
    type: "video",
    status: "completed",
    purpose: "ECG Review",
    isFirstVisit: false,
  },
  {
    id: "3",
    patientName: "Michael Brown",
    patientMrn: "MRN-2024-0882",
    patientAge: 55,
    patientGender: "M",
    patientPhone: "+91 98765 43203",
    doctor: "Dr. Sarah Chen",
    department: "Cardiology",
    date: "2024-01-14",
    time: "10:00",
    duration: 45,
    type: "in-person",
    status: "confirmed",
    purpose: "New Patient - Chest Pain",
    isFirstVisit: true,
  },
  {
    id: "4",
    patientName: "Emma Davis",
    patientMrn: "MRN-2024-0883",
    patientAge: 28,
    patientGender: "F",
    patientPhone: "+91 98765 43204",
    doctor: "Dr. Michael Ross",
    department: "Orthopedics",
    date: "2024-01-14",
    time: "10:30",
    duration: 30,
    type: "in-person",
    status: "scheduled",
    purpose: "Post-Surgery Checkup",
    isFirstVisit: false,
  },
  {
    id: "5",
    patientName: "William Lee",
    patientMrn: "MRN-2024-0884",
    patientAge: 62,
    patientGender: "M",
    patientPhone: "+91 98765 43205",
    doctor: "Dr. James Miller",
    department: "General Medicine",
    date: "2024-01-14",
    time: "11:00",
    duration: 20,
    type: "video",
    status: "scheduled",
    purpose: "Medication Review",
    isFirstVisit: false,
  },
  {
    id: "6",
    patientName: "Olivia Wilson",
    patientMrn: "MRN-2024-0885",
    patientAge: 35,
    patientGender: "F",
    patientPhone: "+91 98765 43206",
    doctor: "Dr. Lisa Wong",
    department: "Neurology",
    date: "2024-01-14",
    time: "11:30",
    duration: 30,
    type: "in-person",
    status: "scheduled",
    purpose: "Annual Checkup",
    isFirstVisit: false,
  },
  {
    id: "7",
    patientName: "James Anderson",
    patientMrn: "MRN-2024-0886",
    patientAge: 48,
    patientGender: "M",
    patientPhone: "+91 98765 43207",
    doctor: "Dr. Sarah Chen",
    department: "Cardiology",
    date: "2024-01-14",
    time: "14:00",
    duration: 30,
    type: "phone",
    status: "cancelled",
    purpose: "Test Results Discussion",
    isFirstVisit: false,
  },
  {
    id: "8",
    patientName: "Sophia Martinez",
    patientMrn: "MRN-2024-0887",
    patientAge: 29,
    patientGender: "F",
    patientPhone: "+91 98765 43208",
    doctor: "Dr. Anjali Patel",
    department: "Gynecology",
    date: "2024-01-14",
    time: "14:30",
    duration: 30,
    type: "in-person",
    status: "scheduled",
    purpose: "Routine Consultation",
    isFirstVisit: true,
  },
];

const statusStyles = {
  scheduled: {
    badge: "bg-muted text-foreground border-border",
    label: "Scheduled",
  },
  confirmed: {
    badge: "bg-primary/10 text-primary border-primary/20",
    label: "Confirmed",
  },
  completed: {
    badge: "bg-success/10 text-success border-success/20",
    label: "Completed",
  },
  cancelled: {
    badge: "bg-destructive/10 text-destructive border-destructive/20",
    label: "Cancelled",
  },
  "no-show": {
    badge: "bg-warning/10 text-warning border-warning/20",
    label: "No Show",
  },
};

const typeIcons = {
  "in-person": MapPin,
  video: Video,
  phone: Phone,
};

// Generate time slots
const timeSlots = Array.from({ length: 10 }, (_, i) => {
  const hour = 9 + i;
  return `${hour.toString().padStart(2, "0")}:00`;
});

export default function AppointmentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [view, setView] = useState<"list" | "calendar">("list");
  const [doctorFilter, setDoctorFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredAppointments = appointments.filter((apt) => {
    const matchesSearch =
      apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      apt.patientMrn.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDoctor = doctorFilter === "all" || apt.doctor === doctorFilter;
    const matchesStatus = statusFilter === "all" || apt.status === statusFilter;

    return matchesSearch && matchesDoctor && matchesStatus;
  });

  const doctors = [...new Set(appointments.map((a) => a.doctor))];

  const totalToday = appointments.length;
  const completedCount = appointments.filter((a) => a.status === "completed").length;
  const upcomingCount = appointments.filter((a) => ["scheduled", "confirmed"].includes(a.status)).length;
  const cancelledCount = appointments.filter((a) => a.status === "cancelled").length;

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight text-primary">
              Appointments
            </h1>
            <p className="text-muted-foreground mt-1">
              Schedule and manage patient appointments
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center border border-border rounded-lg overflow-hidden">
              <Button
                variant={view === "list" ? "default" : "ghost"}
                size="sm"
                className={cn("rounded-none", view === "list" && "bg-primary")}
                onClick={() => setView("list")}
              >
                <Filter className="w-4 h-4 mr-1" />
                List
              </Button>
              <Button
                variant={view === "calendar" ? "default" : "ghost"}
                size="sm"
                className={cn("rounded-none", view === "calendar" && "bg-primary")}
                onClick={() => setView("calendar")}
              >
                <CalendarDays className="w-4 h-4 mr-1" />
                Calendar
              </Button>
            </div>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" />
              New Appointment
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Today's Total</p>
                <p className="text-2xl font-heading font-bold">{totalToday}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <Timer className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Upcoming</p>
                <p className="text-2xl font-heading font-bold text-info">{upcomingCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Completed</p>
                <p className="text-2xl font-heading font-bold text-success">{completedCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Cancelled</p>
                <p className="text-2xl font-heading font-bold text-destructive">{cancelledCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Date Navigation */}
        <div className="bg-card rounded-xl border border-border p-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm">Today</Button>
              <h2 className="text-lg font-heading font-bold">
                Sunday, January 14, 2024
              </h2>
            </div>
            <Button variant="ghost" size="icon">
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Filters and List */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          {/* Filters */}
          <div className="flex items-center gap-4 p-4 border-b border-border bg-muted/30">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search appointments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={doctorFilter} onValueChange={setDoctorFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Doctors" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Doctors</SelectItem>
                {doctors.map((doctor) => (
                  <SelectItem key={doctor} value={doctor}>
                    {doctor}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Appointments List */}
          {view === "list" ? (
            <div className="divide-y divide-border">
              {filteredAppointments.length === 0 ? (
                <div className="p-12 text-center">
                  <Calendar className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-1">No appointments found</h3>
                  <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
                </div>
              ) : (
                filteredAppointments.map((apt) => {
                  const TypeIcon = typeIcons[apt.type];
                  return (
                    <div
                      key={apt.id}
                      className={cn(
                        "p-4 hover:bg-muted/30 transition-colors group",
                        apt.status === "cancelled" && "opacity-60"
                      )}
                    >
                      <div className="flex items-center gap-4">
                        {/* Time */}
                        <div className="w-20 text-center">
                          <p className="text-lg font-heading font-bold text-foreground">{apt.time}</p>
                          <p className="text-xs text-muted-foreground">{apt.duration} min</p>
                        </div>

                        <div className="w-px h-12 bg-border" />

                        {/* Patient Info */}
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <Avatar className="w-10 h-10 border-2 border-border">
                            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                              {apt.patientName.split(" ").map((n) => n[0]).join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-sm text-foreground truncate">
                                {apt.patientName}
                              </h4>
                              {apt.isFirstVisit && (
                                <Badge variant="outline" className="text-[9px] bg-info/10 text-info border-info/20">
                                  NEW
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {apt.patientMrn} • {apt.patientAge}{apt.patientGender}
                            </p>
                            <p className="text-xs text-muted-foreground/70 truncate mt-0.5">
                              {apt.purpose}
                            </p>
                          </div>
                        </div>

                        {/* Type */}
                        <div className="flex items-center gap-2">
                          <TypeIcon className={cn(
                            "w-4 h-4",
                            apt.type === "video" ? "text-info" : "text-muted-foreground"
                          )} />
                          <span className="text-sm capitalize">{apt.type}</span>
                        </div>

                        {/* Doctor */}
                        <div className="w-40">
                          <p className="text-sm font-medium">{apt.doctor}</p>
                          <p className="text-xs text-muted-foreground">{apt.department}</p>
                        </div>

                        {/* Status */}
                        <Badge
                          variant="outline"
                          className={cn("w-28 justify-center", statusStyles[apt.status].badge)}
                        >
                          {statusStyles[apt.status].label}
                        </Badge>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          {apt.status === "scheduled" && (
                            <Button size="sm" variant="outline" className="text-primary border-primary/30">
                              <CheckCircle2 className="w-4 h-4 mr-1" />
                              Confirm
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem>View Details</DropdownMenuItem>
                              <DropdownMenuItem>Reschedule</DropdownMenuItem>
                              <DropdownMenuItem>Send Reminder</DropdownMenuItem>
                              <DropdownMenuItem>
                                <Phone className="w-4 h-4 mr-2" />
                                Call Patient
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">
                                Cancel Appointment
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="p-4">
              {/* Simple Calendar View */}
              <div className="grid grid-cols-1 gap-2">
                {timeSlots.map((slot) => {
                  const slotAppointments = filteredAppointments.filter(
                    (apt) => apt.time.startsWith(slot.split(":")[0])
                  );

                  return (
                    <div key={slot} className="flex gap-4 py-2 border-b border-border last:border-0">
                      <div className="w-16 text-sm font-mono text-muted-foreground">
                        {slot}
                      </div>
                      <div className="flex-1 flex flex-wrap gap-2">
                        {slotAppointments.length === 0 ? (
                          <div className="text-sm text-muted-foreground/50 italic">No appointments</div>
                        ) : (
                          slotAppointments.map((apt) => (
                            <div
                              key={apt.id}
                              className={cn(
                                "px-3 py-2 rounded-lg text-sm flex items-center gap-2",
                                apt.status === "completed" ? "bg-success/10 text-success" :
                                apt.status === "cancelled" ? "bg-destructive/10 text-destructive line-through" :
                                apt.status === "confirmed" ? "bg-primary/10 text-primary" :
                                "bg-muted text-foreground"
                              )}
                            >
                              <span className="font-medium">{apt.patientName}</span>
                              <span className="text-xs opacity-70">• {apt.doctor}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
