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
  BedDouble,
  Users,
  AlertTriangle,
  CheckCircle2,
  MoreHorizontal,
  Clock,
  Activity,
  Thermometer,
  Heart,
  Droplets,
  FileText,
  Pill,
  ChevronRight,
  Calendar,
  LogOut,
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

interface IPDPatient {
  id: string;
  name: string;
  age: number;
  gender: "M" | "F";
  mrn: string;
  ward: string;
  roomNo: string;
  bedNo: string;
  admissionDate: string;
  doctor: string;
  diagnosis: string;
  status: "stable" | "critical" | "recovering" | "discharge-ready";
  daysAdmitted: number;
  vitals: {
    bp: string;
    pulse: number;
    temp: number;
    spo2: number;
  };
  insurance: boolean;
  estimatedDischarge: string;
}

const ipdPatients: IPDPatient[] = [
  {
    id: "1",
    name: "Emily Parker",
    age: 32,
    gender: "F",
    mrn: "MRN-2024-0893",
    ward: "General Ward",
    roomNo: "204",
    bedNo: "A",
    admissionDate: "2024-01-08",
    doctor: "Dr. Michael Ross",
    diagnosis: "Post-operative recovery - Knee replacement",
    status: "recovering",
    daysAdmitted: 6,
    vitals: { bp: "120/80", pulse: 72, temp: 98.6, spo2: 98 },
    insurance: true,
    estimatedDischarge: "2024-01-16",
  },
  {
    id: "2",
    name: "Robert Chen",
    age: 58,
    gender: "M",
    mrn: "MRN-2024-0894",
    ward: "ICU",
    roomNo: "ICU",
    bedNo: "3",
    admissionDate: "2024-01-14",
    doctor: "Dr. Lisa Wong",
    diagnosis: "Acute stroke - Under observation",
    status: "critical",
    daysAdmitted: 0,
    vitals: { bp: "180/120", pulse: 95, temp: 99.1, spo2: 88 },
    insurance: false,
    estimatedDischarge: "TBD",
  },
  {
    id: "3",
    name: "Priya Sharma",
    age: 35,
    gender: "F",
    mrn: "MRN-2024-0897",
    ward: "Maternity",
    roomNo: "302",
    bedNo: "B",
    admissionDate: "2024-01-11",
    doctor: "Dr. Anjali Patel",
    diagnosis: "Normal delivery - Post-partum care",
    status: "stable",
    daysAdmitted: 3,
    vitals: { bp: "118/76", pulse: 70, temp: 98.4, spo2: 99 },
    insurance: true,
    estimatedDischarge: "2024-01-15",
  },
  {
    id: "4",
    name: "Alex Thompson",
    age: 42,
    gender: "M",
    mrn: "MRN-2024-0898",
    ward: "Cardiac ICU",
    roomNo: "CICU",
    bedNo: "1",
    admissionDate: "2024-01-14",
    doctor: "Dr. Sarah Chen",
    diagnosis: "Acute MI - Post angioplasty",
    status: "critical",
    daysAdmitted: 0,
    vitals: { bp: "140/90", pulse: 88, temp: 98.8, spo2: 94 },
    insurance: true,
    estimatedDischarge: "TBD",
  },
  {
    id: "5",
    name: "Maria Santos",
    age: 45,
    gender: "F",
    mrn: "MRN-2024-0899",
    ward: "General Ward",
    roomNo: "108",
    bedNo: "C",
    admissionDate: "2024-01-05",
    doctor: "Dr. James Miller",
    diagnosis: "Pneumonia - Treatment complete",
    status: "discharge-ready",
    daysAdmitted: 9,
    vitals: { bp: "122/78", pulse: 68, temp: 98.2, spo2: 98 },
    insurance: true,
    estimatedDischarge: "2024-01-14",
  },
  {
    id: "6",
    name: "David Wilson",
    age: 55,
    gender: "M",
    mrn: "MRN-2024-0900",
    ward: "Orthopedics",
    roomNo: "405",
    bedNo: "A",
    admissionDate: "2024-01-12",
    doctor: "Dr. Michael Ross",
    diagnosis: "Hip fracture - Post-surgery",
    status: "stable",
    daysAdmitted: 2,
    vitals: { bp: "128/82", pulse: 74, temp: 98.5, spo2: 97 },
    insurance: true,
    estimatedDischarge: "2024-01-20",
  },
];

const statusStyles = {
  stable: {
    badge: "bg-success/10 text-success border-success/20",
    label: "Stable",
    dot: "bg-success",
  },
  critical: {
    badge: "bg-destructive/10 text-destructive border-destructive/20",
    label: "Critical",
    dot: "bg-destructive animate-pulse",
  },
  recovering: {
    badge: "bg-info/10 text-info border-info/20",
    label: "Recovering",
    dot: "bg-info",
  },
  "discharge-ready": {
    badge: "bg-primary/10 text-primary border-primary/20",
    label: "Ready to Discharge",
    dot: "bg-primary",
  },
};

const wardData = [
  { name: "General Ward", total: 50, occupied: 42, available: 8 },
  { name: "ICU", total: 20, occupied: 18, available: 2 },
  { name: "Cardiac ICU", total: 10, occupied: 8, available: 2 },
  { name: "Maternity", total: 25, occupied: 20, available: 5 },
  { name: "Orthopedics", total: 30, occupied: 24, available: 6 },
  { name: "Pediatric", total: 20, occupied: 15, available: 5 },
];

export default function IPDPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [wardFilter, setWardFilter] = useState("all");

  const filteredPatients = ipdPatients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.mrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.roomNo.includes(searchQuery);

    const matchesTab =
      activeTab === "all" || patient.status === activeTab;

    const matchesWard =
      wardFilter === "all" || patient.ward === wardFilter;

    return matchesSearch && matchesTab && matchesWard;
  });

  const wards = [...new Set(ipdPatients.map((p) => p.ward))];

  const criticalCount = ipdPatients.filter((p) => p.status === "critical").length;
  const stableCount = ipdPatients.filter((p) => p.status === "stable").length;
  const dischargeReadyCount = ipdPatients.filter((p) => p.status === "discharge-ready").length;

  const totalBeds = wardData.reduce((sum, w) => sum + w.total, 0);
  const occupiedBeds = wardData.reduce((sum, w) => sum + w.occupied, 0);
  const availableBeds = wardData.reduce((sum, w) => sum + w.available, 0);

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight text-primary">
              IPD Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Inpatient department - Bed management & patient care
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <BedDouble className="w-4 h-4 mr-2" />
              Bed Map
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" />
              New Admission
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <BedDouble className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Beds</p>
                <p className="text-2xl font-heading font-bold">{totalBeds}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Occupied</p>
                <p className="text-2xl font-heading font-bold text-warning">{occupiedBeds}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Available</p>
                <p className="text-2xl font-heading font-bold text-success">{availableBeds}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Critical</p>
                <p className="text-2xl font-heading font-bold text-destructive">{criticalCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <Activity className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Stable</p>
                <p className="text-2xl font-heading font-bold">{stableCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <LogOut className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Discharge</p>
                <p className="text-2xl font-heading font-bold text-primary">{dischargeReadyCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Ward Overview */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="font-heading font-bold text-lg text-foreground mb-4">Ward Occupancy</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {wardData.map((ward) => {
              const occupancyPercent = (ward.occupied / ward.total) * 100;
              return (
                <div key={ward.name} className="p-4 rounded-xl bg-muted/30 border border-border">
                  <p className="text-sm font-semibold text-foreground truncate">{ward.name}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-muted-foreground">
                      {ward.occupied}/{ward.total}
                    </span>
                    <span className={cn(
                      "text-xs font-bold",
                      occupancyPercent >= 90 ? "text-destructive" :
                      occupancyPercent >= 70 ? "text-warning" : "text-success"
                    )}>
                      {Math.round(occupancyPercent)}%
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full mt-2 overflow-hidden">
                    <div
                      className={cn(
                        "h-full transition-all",
                        occupancyPercent >= 90 ? "bg-destructive" :
                        occupancyPercent >= 70 ? "bg-warning" : "bg-success"
                      )}
                      style={{ width: `${occupancyPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Patient List */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-b border-border">
              <TabsList className="bg-muted/50">
                <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  All Patients ({ipdPatients.length})
                </TabsTrigger>
                <TabsTrigger value="critical" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <AlertTriangle className="w-4 h-4 mr-1.5" />
                  Critical ({criticalCount})
                </TabsTrigger>
                <TabsTrigger value="discharge-ready" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <LogOut className="w-4 h-4 mr-1.5" />
                  Discharge ({dischargeReadyCount})
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-3">
                <Select value={wardFilter} onValueChange={setWardFilter}>
                  <SelectTrigger className="w-40 h-9">
                    <SelectValue placeholder="All Wards" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Wards</SelectItem>
                    {wards.map((ward) => (
                      <SelectItem key={ward} value={ward}>
                        {ward}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name, MRN, room..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <TabsContent value="all" className="mt-0">
              <IPDPatientList patients={filteredPatients} />
            </TabsContent>
            <TabsContent value="critical" className="mt-0">
              <IPDPatientList patients={filteredPatients} />
            </TabsContent>
            <TabsContent value="discharge-ready" className="mt-0">
              <IPDPatientList patients={filteredPatients} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}

function IPDPatientList({ patients }: { patients: IPDPatient[] }) {
  if (patients.length === 0) {
    return (
      <div className="p-12 text-center">
        <BedDouble className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-1">No patients found</h3>
        <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {patients.map((patient) => (
        <div
          key={patient.id}
          className={cn(
            "p-4 hover:bg-muted/30 transition-colors group",
            patient.status === "critical" && "bg-destructive/5"
          )}
        >
          <div className="flex items-start gap-4">
            {/* Room/Bed Info */}
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex flex-col items-center justify-center border border-primary/20">
              <span className="text-[10px] text-muted-foreground font-medium">ROOM</span>
              <span className="text-lg font-heading font-bold text-primary">{patient.roomNo}</span>
              <span className="text-xs font-semibold text-muted-foreground">Bed {patient.bedNo}</span>
            </div>

            {/* Patient Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <Avatar className="w-10 h-10 border-2 border-border">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                    {patient.name.split(" ").map((n) => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-foreground">{patient.name}</h4>
                    <span className={cn(
                      "w-2 h-2 rounded-full",
                      statusStyles[patient.status].dot
                    )} />
                    <Badge variant="outline" className={cn("text-[10px]", statusStyles[patient.status].badge)}>
                      {statusStyles[patient.status].label}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {patient.mrn} • {patient.age}{patient.gender} • {patient.ward}
                  </p>
                </div>
              </div>
              <p className="text-sm text-foreground/80 mb-2">{patient.diagnosis}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Admitted: {new Date(patient.admissionDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
                <span>{patient.doctor}</span>
                <span>{patient.daysAdmitted} days</span>
              </div>
            </div>

            {/* Vitals */}
            <div className="flex items-center gap-3">
              <VitalCard icon={Heart} value={patient.vitals.bp} label="BP" />
              <VitalCard icon={Activity} value={patient.vitals.pulse.toString()} label="Pulse" unit="bpm" />
              <VitalCard icon={Thermometer} value={patient.vitals.temp.toFixed(1)} label="Temp" unit="°F" />
              <VitalCard
                icon={Droplets}
                value={patient.vitals.spo2.toString()}
                label="SpO2"
                unit="%"
                alert={patient.vitals.spo2 < 95}
              />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {patient.status === "discharge-ready" && (
                <Button size="sm" className="bg-primary hover:bg-primary/90">
                  <LogOut className="w-4 h-4 mr-1" />
                  Discharge
                </Button>
              )}
              <Button variant="ghost" size="sm">
                View
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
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
                    View Chart
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Activity className="w-4 h-4 mr-2" />
                    Update Vitals
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Pill className="w-4 h-4 mr-2" />
                    Medications
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Clock className="w-4 h-4 mr-2" />
                    Nursing Notes
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function VitalCard({
  icon: Icon,
  value,
  label,
  unit = "",
  alert = false,
}: {
  icon: React.ElementType;
  value: string;
  label: string;
  unit?: string;
  alert?: boolean;
}) {
  return (
    <div className={cn(
      "text-center p-2 rounded-lg",
      alert ? "bg-destructive/10" : "bg-muted/50"
    )}>
      <Icon className={cn("w-4 h-4 mx-auto mb-1", alert ? "text-destructive" : "text-muted-foreground")} />
      <p className={cn("text-sm font-bold", alert ? "text-destructive" : "text-foreground")}>
        {value}
        <span className="text-[10px] font-normal">{unit}</span>
      </p>
      <p className="text-[9px] text-muted-foreground">{label}</p>
    </div>
  );
}
