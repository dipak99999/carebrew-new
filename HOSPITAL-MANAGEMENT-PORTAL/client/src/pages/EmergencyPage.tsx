import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Search,
  Plus,
  Ambulance,
  AlertTriangle,
  Heart,
  Activity,
  Clock,
  MoreHorizontal,
  Phone,
  BedDouble,
  Siren,
  Users,
  Timer,
  ArrowUpRight,
  Thermometer,
  Droplets,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface EmergencyPatient {
  id: string;
  name: string;
  age: number;
  gender: "M" | "F";
  mrn: string;
  arrivalTime: string;
  chiefComplaint: string;
  triageLevel: 1 | 2 | 3 | 4 | 5;
  status: "triaging" | "waiting" | "in-treatment" | "admitted" | "discharged";
  assignedDoctor: string;
  vitals: {
    bp: string;
    pulse: number;
    temp: number;
    spo2: number;
  };
  arrivalMode: "walk-in" | "ambulance" | "referral";
  waitTime: number;
}

const emergencyPatients: EmergencyPatient[] = [
  {
    id: "1",
    name: "Robert Chen",
    age: 58,
    gender: "M",
    mrn: "MRN-2024-0894",
    arrivalTime: "10:15 AM",
    chiefComplaint: "Acute stroke symptoms - Left side weakness, slurred speech",
    triageLevel: 1,
    status: "in-treatment",
    assignedDoctor: "Dr. Lisa Wong",
    vitals: { bp: "180/120", pulse: 95, temp: 99.1, spo2: 88 },
    arrivalMode: "ambulance",
    waitTime: 0,
  },
  {
    id: "2",
    name: "Alex Thompson",
    age: 42,
    gender: "M",
    mrn: "MRN-2024-0898",
    arrivalTime: "10:30 AM",
    chiefComplaint: "Severe chest pain, radiating to left arm",
    triageLevel: 1,
    status: "in-treatment",
    assignedDoctor: "Dr. Sarah Chen",
    vitals: { bp: "145/95", pulse: 110, temp: 98.8, spo2: 94 },
    arrivalMode: "ambulance",
    waitTime: 0,
  },
  {
    id: "3",
    name: "Maria Santos",
    age: 35,
    gender: "F",
    mrn: "MRN-2024-0910",
    arrivalTime: "10:45 AM",
    chiefComplaint: "Severe abdominal pain, vomiting",
    triageLevel: 2,
    status: "waiting",
    assignedDoctor: "Dr. James Miller",
    vitals: { bp: "130/85", pulse: 88, temp: 100.2, spo2: 97 },
    arrivalMode: "walk-in",
    waitTime: 15,
  },
  {
    id: "4",
    name: "David Park",
    age: 28,
    gender: "M",
    mrn: "MRN-2024-0911",
    arrivalTime: "11:00 AM",
    chiefComplaint: "Deep laceration on right forearm",
    triageLevel: 3,
    status: "triaging",
    assignedDoctor: "Pending",
    vitals: { bp: "125/80", pulse: 78, temp: 98.4, spo2: 99 },
    arrivalMode: "walk-in",
    waitTime: 8,
  },
  {
    id: "5",
    name: "Jennifer Lee",
    age: 6,
    gender: "F",
    mrn: "MRN-2024-0912",
    arrivalTime: "11:15 AM",
    chiefComplaint: "High fever (103°F), difficulty breathing",
    triageLevel: 2,
    status: "waiting",
    assignedDoctor: "Dr. Pediatric On-Call",
    vitals: { bp: "100/65", pulse: 120, temp: 103.4, spo2: 95 },
    arrivalMode: "walk-in",
    waitTime: 5,
  },
  {
    id: "6",
    name: "William Johnson",
    age: 72,
    gender: "M",
    mrn: "MRN-2024-0913",
    arrivalTime: "09:30 AM",
    chiefComplaint: "Road traffic accident - Multiple injuries",
    triageLevel: 1,
    status: "admitted",
    assignedDoctor: "Dr. Michael Ross",
    vitals: { bp: "90/60", pulse: 115, temp: 97.8, spo2: 92 },
    arrivalMode: "ambulance",
    waitTime: 0,
  },
];

const triageLevels = {
  1: { label: "Resuscitation", color: "bg-destructive text-destructive-foreground", priority: "Immediate" },
  2: { label: "Emergent", color: "bg-red-500 text-white", priority: "< 15 min" },
  3: { label: "Urgent", color: "bg-warning text-white", priority: "< 30 min" },
  4: { label: "Less Urgent", color: "bg-info text-white", priority: "< 60 min" },
  5: { label: "Non-Urgent", color: "bg-success text-white", priority: "< 120 min" },
};

const statusStyles = {
  triaging: { badge: "bg-warning/10 text-warning border-warning/20", label: "Triaging" },
  waiting: { badge: "bg-muted text-foreground border-border", label: "Waiting" },
  "in-treatment": { badge: "bg-primary/10 text-primary border-primary/20", label: "In Treatment" },
  admitted: { badge: "bg-info/10 text-info border-info/20", label: "Admitted" },
  discharged: { badge: "bg-success/10 text-success border-success/20", label: "Discharged" },
};

export default function EmergencyPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPatients = emergencyPatients.filter((patient) =>
    patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    patient.mrn.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const level1Count = emergencyPatients.filter((p) => p.triageLevel === 1).length;
  const level2Count = emergencyPatients.filter((p) => p.triageLevel === 2).length;
  const inTreatmentCount = emergencyPatients.filter((p) => p.status === "in-treatment").length;
  const waitingCount = emergencyPatients.filter((p) => ["waiting", "triaging"].includes(p.status)).length;

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
              <Siren className="w-6 h-6 text-destructive animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-heading font-bold tracking-tight text-destructive">
                Emergency Department
              </h1>
              <p className="text-muted-foreground mt-1">
                Real-time emergency queue and triage management
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Phone className="w-4 h-4 mr-2" />
              Alert On-Call
            </Button>
            <Button className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
              <Plus className="w-4 h-4 mr-2" />
              New Emergency
            </Button>
          </div>
        </div>

        {/* Critical Alert Banner */}
        {level1Count > 0 && (
          <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-destructive animate-pulse" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-destructive">
                {level1Count} Critical Patient{level1Count > 1 ? "s" : ""} Requiring Immediate Attention
              </p>
              <p className="text-sm text-destructive/70">
                Resuscitation level patients in the emergency queue
              </p>
            </div>
            <Button variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/10">
              View Critical Cases
            </Button>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Critical (L1)</p>
                <p className="text-2xl font-heading font-bold text-destructive">{level1Count}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                <Activity className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Emergent (L2)</p>
                <p className="text-2xl font-heading font-bold">{level2Count}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Heart className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">In Treatment</p>
                <p className="text-2xl font-heading font-bold">{inTreatmentCount}</p>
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
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <BedDouble className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">ER Beds</p>
                <p className="text-2xl font-heading font-bold">8/12</p>
              </div>
            </div>
          </div>
        </div>

        {/* Triage Legend */}
        <div className="bg-card rounded-xl border border-border p-4">
          <h3 className="text-sm font-semibold text-foreground mb-3">Triage Levels</h3>
          <div className="flex flex-wrap gap-3">
            {Object.entries(triageLevels).map(([level, data]) => (
              <div key={level} className="flex items-center gap-2">
                <Badge className={data.color}>L{level}</Badge>
                <span className="text-sm text-muted-foreground">
                  {data.label} ({data.priority})
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Patient List */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h3 className="font-heading font-bold text-lg text-foreground">Emergency Queue</h3>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search patients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="divide-y divide-border">
            {filteredPatients.length === 0 ? (
              <div className="p-12 text-center">
                <Ambulance className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-1">No patients in queue</h3>
                <p className="text-sm text-muted-foreground">Emergency queue is currently empty</p>
              </div>
            ) : (
              filteredPatients.map((patient) => (
                <div
                  key={patient.id}
                  className={cn(
                    "p-4 transition-colors",
                    patient.triageLevel === 1 && "bg-destructive/5",
                    patient.triageLevel === 2 && "bg-red-500/5"
                  )}
                >
                  <div className="flex items-start gap-4">
                    {/* Triage Level */}
                    <div className={cn(
                      "w-14 h-14 rounded-2xl flex flex-col items-center justify-center",
                      triageLevels[patient.triageLevel].color
                    )}>
                      <span className="text-lg font-bold">L{patient.triageLevel}</span>
                    </div>

                    {/* Patient Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <Avatar className="w-10 h-10 border-2 border-border">
                          <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                            {patient.name.split(" ").map((n) => n[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-sm text-foreground">{patient.name}</h4>
                            <Badge variant="outline" className={cn("text-[10px]", statusStyles[patient.status].badge)}>
                              {statusStyles[patient.status].label}
                            </Badge>
                            {patient.arrivalMode === "ambulance" && (
                              <Ambulance className="w-4 h-4 text-destructive" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {patient.mrn} • {patient.age}{patient.gender} • Arrived: {patient.arrivalTime}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-foreground/80 mb-2">{patient.chiefComplaint}</p>
                      <p className="text-xs text-muted-foreground">
                        Assigned: {patient.assignedDoctor}
                        {patient.waitTime > 0 && (
                          <span className={cn(
                            "ml-3",
                            patient.waitTime > 15 ? "text-destructive" : "text-warning"
                          )}>
                            • Wait: {patient.waitTime} min
                          </span>
                        )}
                      </p>
                    </div>

                    {/* Vitals */}
                    <div className="flex items-center gap-2">
                      <VitalBadge
                        icon={Heart}
                        value={patient.vitals.bp}
                        alert={parseInt(patient.vitals.bp.split("/")[0]) > 140}
                      />
                      <VitalBadge
                        icon={Activity}
                        value={`${patient.vitals.pulse}`}
                        unit="bpm"
                        alert={patient.vitals.pulse > 100}
                      />
                      <VitalBadge
                        icon={Thermometer}
                        value={patient.vitals.temp.toFixed(1)}
                        unit="°F"
                        alert={patient.vitals.temp > 100}
                      />
                      <VitalBadge
                        icon={Droplets}
                        value={`${patient.vitals.spo2}`}
                        unit="%"
                        alert={patient.vitals.spo2 < 95}
                      />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {patient.status === "waiting" && (
                        <Button size="sm" className="bg-primary hover:bg-primary/90">
                          Start Treatment
                        </Button>
                      )}
                      {patient.status === "triaging" && (
                        <Button size="sm" variant="outline">
                          Complete Triage
                        </Button>
                      )}
                      {patient.status === "in-treatment" && (
                        <Button size="sm" variant="outline" className="text-info border-info/30">
                          <BedDouble className="w-4 h-4 mr-1" />
                          Admit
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
                          <DropdownMenuItem>Update Vitals</DropdownMenuItem>
                          <DropdownMenuItem>Order Lab</DropdownMenuItem>
                          <DropdownMenuItem>Order Imaging</DropdownMenuItem>
                          <DropdownMenuItem>Change Triage Level</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>Transfer to IPD</DropdownMenuItem>
                          <DropdownMenuItem>Discharge</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function VitalBadge({
  icon: Icon,
  value,
  unit = "",
  alert = false,
}: {
  icon: React.ElementType;
  value: string;
  unit?: string;
  alert?: boolean;
}) {
  return (
    <div className={cn(
      "flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs",
      alert ? "bg-destructive/10 text-destructive" : "bg-muted text-foreground"
    )}>
      <Icon className="w-3 h-3" />
      <span className="font-semibold">{value}{unit}</span>
    </div>
  );
}
