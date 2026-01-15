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
  Scissors,
  Clock,
  CheckCircle2,
  PlayCircle,
  Timer,
  MoreHorizontal,
  Calendar,
  Users,
  AlertTriangle,
  PauseCircle,
  Activity,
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

interface Surgery {
  id: string;
  patientName: string;
  patientMrn: string;
  patientAge: number;
  patientGender: "M" | "F";
  surgeryType: string;
  surgeryCategory: "major" | "minor" | "emergency";
  surgeon: string;
  anesthesiologist: string;
  otRoom: string;
  scheduledTime: string;
  estimatedDuration: number;
  status: "scheduled" | "preparing" | "in-progress" | "recovery" | "completed" | "cancelled";
  actualStart?: string;
  actualEnd?: string;
}

const surgeries: Surgery[] = [
  {
    id: "1",
    patientName: "William Johnson",
    patientMrn: "MRN-2024-0913",
    patientAge: 72,
    patientGender: "M",
    surgeryType: "Hip Replacement Surgery",
    surgeryCategory: "major",
    surgeon: "Dr. Michael Ross",
    anesthesiologist: "Dr. Anand Sharma",
    otRoom: "OT-1",
    scheduledTime: "08:00 AM",
    estimatedDuration: 180,
    status: "completed",
    actualStart: "08:15 AM",
    actualEnd: "11:30 AM",
  },
  {
    id: "2",
    patientName: "Robert Chen",
    patientMrn: "MRN-2024-0894",
    patientAge: 58,
    patientGender: "M",
    surgeryType: "Craniotomy - Emergency",
    surgeryCategory: "emergency",
    surgeon: "Dr. Lisa Wong",
    anesthesiologist: "Dr. Priya Mehta",
    otRoom: "OT-2",
    scheduledTime: "10:30 AM",
    estimatedDuration: 240,
    status: "in-progress",
    actualStart: "10:45 AM",
  },
  {
    id: "3",
    patientName: "Alex Thompson",
    patientMrn: "MRN-2024-0898",
    patientAge: 42,
    patientGender: "M",
    surgeryType: "Coronary Artery Bypass",
    surgeryCategory: "major",
    surgeon: "Dr. Sarah Chen",
    anesthesiologist: "Dr. Anand Sharma",
    otRoom: "OT-3",
    scheduledTime: "02:00 PM",
    estimatedDuration: 300,
    status: "preparing",
  },
  {
    id: "4",
    patientName: "Emily Parker",
    patientMrn: "MRN-2024-0893",
    patientAge: 32,
    patientGender: "F",
    surgeryType: "Knee Arthroscopy",
    surgeryCategory: "minor",
    surgeon: "Dr. Michael Ross",
    anesthesiologist: "Dr. Priya Mehta",
    otRoom: "OT-4",
    scheduledTime: "03:00 PM",
    estimatedDuration: 90,
    status: "scheduled",
  },
  {
    id: "5",
    patientName: "Maria Santos",
    patientMrn: "MRN-2024-0899",
    patientAge: 45,
    patientGender: "F",
    surgeryType: "Appendectomy",
    surgeryCategory: "minor",
    surgeon: "Dr. James Miller",
    anesthesiologist: "Dr. Anand Sharma",
    otRoom: "OT-1",
    scheduledTime: "04:30 PM",
    estimatedDuration: 60,
    status: "scheduled",
  },
  {
    id: "6",
    patientName: "Priya Sharma",
    patientMrn: "MRN-2024-0897",
    patientAge: 35,
    patientGender: "F",
    surgeryType: "C-Section Delivery",
    surgeryCategory: "major",
    surgeon: "Dr. Anjali Patel",
    anesthesiologist: "Dr. Priya Mehta",
    otRoom: "OT-5",
    scheduledTime: "11:00 AM",
    estimatedDuration: 60,
    status: "recovery",
    actualStart: "11:10 AM",
    actualEnd: "12:05 PM",
  },
];

const statusStyles = {
  scheduled: { badge: "bg-muted text-foreground border-border", label: "Scheduled", icon: Clock },
  preparing: { badge: "bg-warning/10 text-warning border-warning/20", label: "Preparing", icon: Timer },
  "in-progress": { badge: "bg-primary/10 text-primary border-primary/20", label: "In Progress", icon: PlayCircle },
  recovery: { badge: "bg-info/10 text-info border-info/20", label: "In Recovery", icon: Activity },
  completed: { badge: "bg-success/10 text-success border-success/20", label: "Completed", icon: CheckCircle2 },
  cancelled: { badge: "bg-destructive/10 text-destructive border-destructive/20", label: "Cancelled", icon: PauseCircle },
};

const categoryStyles = {
  major: "bg-purple/10 text-purple border-purple/20",
  minor: "bg-info/10 text-info border-info/20",
  emergency: "bg-destructive/10 text-destructive border-destructive/20",
};

const otRooms = [
  { id: "OT-1", name: "Operation Theatre 1", status: "available", specialty: "General Surgery" },
  { id: "OT-2", name: "Operation Theatre 2", status: "in-use", specialty: "Neurosurgery" },
  { id: "OT-3", name: "Operation Theatre 3", status: "preparing", specialty: "Cardiac Surgery" },
  { id: "OT-4", name: "Operation Theatre 4", status: "available", specialty: "Orthopedics" },
  { id: "OT-5", name: "Operation Theatre 5", status: "cleaning", specialty: "Obstetrics" },
];

export default function OperationTheatrePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");

  const filteredSurgeries = surgeries.filter((surgery) => {
    const matchesSearch =
      surgery.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      surgery.patientMrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      surgery.surgeryType.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "today" && true) ||
      surgery.status === activeTab;

    const matchesRoom = roomFilter === "all" || surgery.otRoom === roomFilter;

    return matchesSearch && matchesTab && matchesRoom;
  });

  const inProgressCount = surgeries.filter((s) => s.status === "in-progress").length;
  const scheduledCount = surgeries.filter((s) => ["scheduled", "preparing"].includes(s.status)).length;
  const completedCount = surgeries.filter((s) => s.status === "completed").length;
  const emergencyCount = surgeries.filter((s) => s.surgeryCategory === "emergency").length;

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight text-primary">
              Operation Theatre
            </h1>
            <p className="text-muted-foreground mt-1">
              Surgery scheduling and OT management
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Calendar className="w-4 h-4 mr-2" />
              View Schedule
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" />
              Schedule Surgery
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Scissors className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Today</p>
                <p className="text-2xl font-heading font-bold">{surgeries.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <PlayCircle className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">In Progress</p>
                <p className="text-2xl font-heading font-bold">{inProgressCount}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-warning/10 flex items-center justify-center">
                <Timer className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Scheduled</p>
                <p className="text-2xl font-heading font-bold text-warning">{scheduledCount}</p>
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
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Emergency</p>
                <p className="text-2xl font-heading font-bold text-destructive">{emergencyCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* OT Room Status */}
        <div className="bg-card rounded-xl border border-border p-6">
          <h3 className="font-heading font-bold text-lg text-foreground mb-4">OT Room Status</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {otRooms.map((room) => (
              <div
                key={room.id}
                className={cn(
                  "p-4 rounded-xl border transition-all",
                  room.status === "in-use" ? "bg-primary/10 border-primary/30" :
                  room.status === "preparing" ? "bg-warning/10 border-warning/30" :
                  room.status === "cleaning" ? "bg-info/10 border-info/30" :
                  "bg-success/10 border-success/30"
                )}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-foreground">{room.id}</span>
                  <span className={cn(
                    "w-3 h-3 rounded-full",
                    room.status === "in-use" ? "bg-primary animate-pulse" :
                    room.status === "preparing" ? "bg-warning" :
                    room.status === "cleaning" ? "bg-info" :
                    "bg-success"
                  )} />
                </div>
                <p className="text-xs text-muted-foreground">{room.specialty}</p>
                <p className="text-xs font-medium capitalize mt-1">
                  {room.status.replace("-", " ")}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Surgery List */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-b border-border">
              <TabsList className="bg-muted/50">
                <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  All Surgeries
                </TabsTrigger>
                <TabsTrigger value="in-progress" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <PlayCircle className="w-4 h-4 mr-1.5" />
                  In Progress
                </TabsTrigger>
                <TabsTrigger value="scheduled" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <Clock className="w-4 h-4 mr-1.5" />
                  Scheduled
                </TabsTrigger>
                <TabsTrigger value="completed" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Completed
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-3">
                <Select value={roomFilter} onValueChange={setRoomFilter}>
                  <SelectTrigger className="w-32 h-9">
                    <SelectValue placeholder="All OTs" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All OTs</SelectItem>
                    {otRooms.map((room) => (
                      <SelectItem key={room.id} value={room.id}>
                        {room.id}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search surgeries..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <TabsContent value="all" className="mt-0">
              <SurgeryList surgeries={filteredSurgeries} />
            </TabsContent>
            <TabsContent value="in-progress" className="mt-0">
              <SurgeryList surgeries={filteredSurgeries} />
            </TabsContent>
            <TabsContent value="scheduled" className="mt-0">
              <SurgeryList surgeries={filteredSurgeries} />
            </TabsContent>
            <TabsContent value="completed" className="mt-0">
              <SurgeryList surgeries={filteredSurgeries} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}

function SurgeryList({ surgeries }: { surgeries: Surgery[] }) {
  if (surgeries.length === 0) {
    return (
      <div className="p-12 text-center">
        <Scissors className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-1">No surgeries found</h3>
        <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {surgeries.map((surgery) => {
        const StatusIcon = statusStyles[surgery.status].icon;

        return (
          <div
            key={surgery.id}
            className={cn(
              "p-4 hover:bg-muted/30 transition-colors",
              surgery.status === "in-progress" && "bg-primary/5",
              surgery.surgeryCategory === "emergency" && "bg-destructive/5"
            )}
          >
            <div className="flex items-center gap-4">
              {/* OT Room */}
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex flex-col items-center justify-center border border-primary/20">
                <Scissors className="w-5 h-5 text-primary mb-1" />
                <span className="text-sm font-bold text-primary">{surgery.otRoom}</span>
              </div>

              {/* Patient & Surgery Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <Avatar className="w-9 h-9 border-2 border-border">
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                      {surgery.patientName.split(" ").map((n) => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-sm text-foreground">{surgery.patientName}</h4>
                      <Badge variant="outline" className={cn("text-[9px] capitalize", categoryStyles[surgery.surgeryCategory])}>
                        {surgery.surgeryCategory}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {surgery.patientMrn} • {surgery.patientAge}{surgery.patientGender}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-medium text-foreground">{surgery.surgeryType}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Surgeon: {surgery.surgeon} | Anesthesiologist: {surgery.anesthesiologist}
                </p>
              </div>

              {/* Time Info */}
              <div className="text-center w-32">
                <p className="text-lg font-heading font-bold text-foreground">{surgery.scheduledTime}</p>
                <p className="text-xs text-muted-foreground">~{surgery.estimatedDuration} min</p>
                {surgery.actualStart && (
                  <p className="text-[10px] text-muted-foreground/70 mt-1">
                    Started: {surgery.actualStart}
                  </p>
                )}
              </div>

              {/* Status */}
              <Badge variant="outline" className={cn("w-28 justify-center", statusStyles[surgery.status].badge)}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {statusStyles[surgery.status].label}
              </Badge>

              {/* Actions */}
              <div className="flex items-center gap-2">
                {surgery.status === "scheduled" && (
                  <Button size="sm" variant="outline">
                    Start Prep
                  </Button>
                )}
                {surgery.status === "preparing" && (
                  <Button size="sm" className="bg-primary hover:bg-primary/90">
                    <PlayCircle className="w-4 h-4 mr-1" />
                    Start
                  </Button>
                )}
                {surgery.status === "in-progress" && (
                  <Button size="sm" variant="outline" className="text-success border-success/30">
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
                    <DropdownMenuItem>View Details</DropdownMenuItem>
                    <DropdownMenuItem>Surgery Notes</DropdownMenuItem>
                    <DropdownMenuItem>Team Members</DropdownMenuItem>
                    <DropdownMenuItem>Equipment List</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Reschedule</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive">Cancel Surgery</DropdownMenuItem>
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
