import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Plus,
  Clock,
  ChevronRight,
  Stethoscope,
  Users,
  CheckCircle2,
  Timer,
  AlertCircle,
  MoreHorizontal,
  Phone,
  FileText,
  Pill,
  FlaskConical,
  PlayCircle,
  PauseCircle,
  CalendarCheck,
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

interface OPDPatient {
  id: string;
  tokenNo: number;
  name: string;
  age: number;
  gender: "M" | "F";
  mrn: string;
  phone: string;
  department: string;
  doctor: string;
  appointmentTime: string;
  status: "waiting" | "in-consultation" | "completed" | "no-show";
  waitTime: number;
  chiefComplaint: string;
  priority: "normal" | "urgent" | "emergency";
  isFirstVisit: boolean;
  vitalsRecorded: boolean;
}

const opdPatients: OPDPatient[] = [
  {
    id: "1",
    tokenNo: 1,
    name: "James Wilson",
    age: 45,
    gender: "M",
    mrn: "MRN-2024-0892",
    phone: "+91 98765 43210",
    department: "Cardiology",
    doctor: "Dr. Sarah Chen",
    appointmentTime: "09:00 AM",
    status: "completed",
    waitTime: 0,
    chiefComplaint: "Chest pain, shortness of breath",
    priority: "urgent",
    isFirstVisit: false,
    vitalsRecorded: true,
  },
  {
    id: "2",
    tokenNo: 2,
    name: "Emily Parker",
    age: 32,
    gender: "F",
    mrn: "MRN-2024-0893",
    phone: "+91 98765 43211",
    department: "Orthopedics",
    doctor: "Dr. Michael Ross",
    appointmentTime: "09:30 AM",
    status: "completed",
    waitTime: 0,
    chiefComplaint: "Lower back pain",
    priority: "normal",
    isFirstVisit: true,
    vitalsRecorded: true,
  },
  {
    id: "3",
    tokenNo: 3,
    name: "Robert Chen",
    age: 58,
    gender: "M",
    mrn: "MRN-2024-0894",
    phone: "+91 98765 43212",
    department: "Cardiology",
    doctor: "Dr. Sarah Chen",
    appointmentTime: "10:00 AM",
    status: "in-consultation",
    waitTime: 15,
    chiefComplaint: "Follow-up for hypertension",
    priority: "normal",
    isFirstVisit: false,
    vitalsRecorded: true,
  },
  {
    id: "4",
    tokenNo: 4,
    name: "Maria Garcia",
    age: 28,
    gender: "F",
    mrn: "MRN-2024-0895",
    phone: "+91 98765 43213",
    department: "General Medicine",
    doctor: "Dr. James Miller",
    appointmentTime: "10:15 AM",
    status: "waiting",
    waitTime: 25,
    chiefComplaint: "Fever, body aches",
    priority: "normal",
    isFirstVisit: false,
    vitalsRecorded: true,
  },
  {
    id: "5",
    tokenNo: 5,
    name: "David Kim",
    age: 67,
    gender: "M",
    mrn: "MRN-2024-0896",
    phone: "+91 98765 43214",
    department: "Cardiology",
    doctor: "Dr. Sarah Chen",
    appointmentTime: "10:30 AM",
    status: "waiting",
    waitTime: 18,
    chiefComplaint: "Palpitations, dizziness",
    priority: "urgent",
    isFirstVisit: false,
    vitalsRecorded: false,
  },
  {
    id: "6",
    tokenNo: 6,
    name: "Priya Sharma",
    age: 35,
    gender: "F",
    mrn: "MRN-2024-0897",
    phone: "+91 98765 43215",
    department: "Gynecology",
    doctor: "Dr. Anjali Patel",
    appointmentTime: "10:45 AM",
    status: "waiting",
    waitTime: 12,
    chiefComplaint: "Routine checkup",
    priority: "normal",
    isFirstVisit: false,
    vitalsRecorded: true,
  },
  {
    id: "7",
    tokenNo: 7,
    name: "Alex Thompson",
    age: 42,
    gender: "M",
    mrn: "MRN-2024-0898",
    phone: "+91 98765 43216",
    department: "Neurology",
    doctor: "Dr. Lisa Wong",
    appointmentTime: "11:00 AM",
    status: "no-show",
    waitTime: 0,
    chiefComplaint: "Migraine headaches",
    priority: "normal",
    isFirstVisit: true,
    vitalsRecorded: false,
  },
];

const statusStyles = {
  waiting: {
    badge: "bg-warning/10 text-warning border-warning/20",
    icon: Timer,
    label: "Waiting",
  },
  "in-consultation": {
    badge: "bg-primary/10 text-primary border-primary/20",
    icon: PlayCircle,
    label: "In Consultation",
  },
  completed: {
    badge: "bg-success/10 text-success border-success/20",
    icon: CheckCircle2,
    label: "Completed",
  },
  "no-show": {
    badge: "bg-muted text-muted-foreground border-muted",
    icon: AlertCircle,
    label: "No Show",
  },
};

const priorityStyles = {
  normal: "bg-muted text-muted-foreground",
  urgent: "bg-warning/10 text-warning",
  emergency: "bg-destructive/10 text-destructive",
};

export default function OPDPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [doctorFilter, setDoctorFilter] = useState("all");

  const filteredPatients = opdPatients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.mrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.tokenNo.toString().includes(searchQuery);

    const matchesTab =
      activeTab === "all" || patient.status === activeTab;

    const matchesDoctor =
      doctorFilter === "all" || patient.doctor === doctorFilter;

    return matchesSearch && matchesTab && matchesDoctor;
  });

  const doctors = [...new Set(opdPatients.map((p) => p.doctor))];

  const waitingCount = opdPatients.filter((p) => p.status === "waiting").length;
  const inConsultationCount = opdPatients.filter((p) => p.status === "in-consultation").length;
  const completedCount = opdPatients.filter((p) => p.status === "completed").length;
  const noShowCount = opdPatients.filter((p) => p.status === "no-show").length;

  const avgWaitTime = Math.round(
    opdPatients
      .filter((p) => p.status === "waiting")
      .reduce((sum, p) => sum + p.waitTime, 0) / Math.max(waitingCount, 1)
  );

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight text-primary">
              OPD Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Outpatient department queue and consultations
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <CalendarCheck className="w-4 h-4 mr-2" />
              Schedule
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" />
              Walk-in Patient
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Today</p>
                <p className="text-2xl font-heading font-bold">{opdPatients.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <Timer className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Waiting</p>
                <p className="text-2xl font-heading font-bold text-warning">{waitingCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">In Consult</p>
                <p className="text-2xl font-heading font-bold">{inConsultationCount}</p>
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
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Avg Wait</p>
                <p className="text-2xl font-heading font-bold">{avgWaitTime} min</p>
              </div>
            </div>
          </div>
        </div>

        {/* Queue Board */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-b border-border">
              <TabsList className="bg-muted/50">
                <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  All ({opdPatients.length})
                </TabsTrigger>
                <TabsTrigger value="waiting" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <Timer className="w-4 h-4 mr-1.5" />
                  Waiting ({waitingCount})
                </TabsTrigger>
                <TabsTrigger value="in-consultation" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <PlayCircle className="w-4 h-4 mr-1.5" />
                  In Consult ({inConsultationCount})
                </TabsTrigger>
                <TabsTrigger value="completed" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Completed ({completedCount})
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-3">
                <Select value={doctorFilter} onValueChange={setDoctorFilter}>
                  <SelectTrigger className="w-48 h-9">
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

                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, MRN, token..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <TabsContent value="all" className="mt-0">
              <OPDQueue patients={filteredPatients} />
            </TabsContent>
            <TabsContent value="waiting" className="mt-0">
              <OPDQueue patients={filteredPatients} />
            </TabsContent>
            <TabsContent value="in-consultation" className="mt-0">
              <OPDQueue patients={filteredPatients} />
            </TabsContent>
            <TabsContent value="completed" className="mt-0">
              <OPDQueue patients={filteredPatients} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}

function OPDQueue({ patients }: { patients: OPDPatient[] }) {
  if (patients.length === 0) {
    return (
      <div className="p-12 text-center">
        <Stethoscope className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-1">No patients found</h3>
        <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {patients.map((patient) => {
        const StatusIcon = statusStyles[patient.status].icon;

        return (
          <div
            key={patient.id}
            className={cn(
              "p-4 hover:bg-muted/30 transition-colors group",
              patient.status === "in-consultation" && "bg-primary/5"
            )}
          >
            <div className="flex items-center gap-4">
              {/* Token Number */}
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex flex-col items-center justify-center">
                <span className="text-[10px] text-muted-foreground font-medium">TOKEN</span>
                <span className="text-xl font-heading font-bold text-primary">
                  {patient.tokenNo.toString().padStart(2, "0")}
                </span>
              </div>

              {/* Patient Info */}
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Avatar className="w-11 h-11 border-2 border-border">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                    {patient.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-foreground truncate">
                      {patient.name}
                    </h4>
                    {patient.isFirstVisit && (
                      <Badge variant="outline" className="text-[9px] bg-info/10 text-info border-info/20">
                        NEW
                      </Badge>
                    )}
                    {patient.priority !== "normal" && (
                      <Badge className={cn("text-[9px]", priorityStyles[patient.priority])}>
                        {patient.priority.toUpperCase()}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {patient.mrn} • {patient.age}{patient.gender}
                  </p>
                  <p className="text-xs text-muted-foreground/70 truncate mt-0.5">
                    {patient.chiefComplaint}
                  </p>
                </div>
              </div>

              {/* Appointment Info */}
              <div className="text-center">
                <p className="text-sm font-mono font-semibold">{patient.appointmentTime}</p>
                <p className="text-xs text-muted-foreground">{patient.department}</p>
                <p className="text-[10px] text-muted-foreground/70">{patient.doctor}</p>
              </div>

              {/* Wait Time */}
              <div className="w-20 text-center">
                {patient.status === "waiting" && (
                  <>
                    <p className={cn(
                      "text-lg font-bold",
                      patient.waitTime > 20 ? "text-destructive" :
                      patient.waitTime > 10 ? "text-warning" : "text-muted-foreground"
                    )}>
                      {patient.waitTime} min
                    </p>
                    <p className="text-[10px] text-muted-foreground">wait time</p>
                  </>
                )}
              </div>

              {/* Vitals Status */}
              <div className="w-16 text-center">
                <div className={cn(
                  "w-8 h-8 mx-auto rounded-lg flex items-center justify-center",
                  patient.vitalsRecorded ? "bg-success/10" : "bg-warning/10"
                )}>
                  {patient.vitalsRecorded ? (
                    <CheckCircle2 className="w-4 h-4 text-success" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-warning" />
                  )}
                </div>
                <p className="text-[9px] text-muted-foreground mt-1">Vitals</p>
              </div>

              {/* Status */}
              <div className="w-32">
                <Badge
                  variant="outline"
                  className={cn("w-full justify-center", statusStyles[patient.status].badge)}
                >
                  <StatusIcon className="w-3 h-3 mr-1" />
                  {statusStyles[patient.status].label}
                </Badge>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                {patient.status === "waiting" && (
                  <Button size="sm" className="bg-primary hover:bg-primary/90">
                    <PlayCircle className="w-4 h-4 mr-1" />
                    Start
                  </Button>
                )}
                {patient.status === "in-consultation" && (
                  <Button size="sm" variant="outline" className="text-success border-success/30 hover:bg-success/10">
                    <CheckCircle2 className="w-4 h-4 mr-1" />
                    Complete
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
                    <DropdownMenuItem>
                      <FileText className="w-4 h-4 mr-2" />
                      View Record
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Pill className="w-4 h-4 mr-2" />
                      Prescription
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <FlaskConical className="w-4 h-4 mr-2" />
                      Order Lab
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Phone className="w-4 h-4 mr-2" />
                      Call Patient
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive">
                      <PauseCircle className="w-4 h-4 mr-2" />
                      Mark No Show
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
