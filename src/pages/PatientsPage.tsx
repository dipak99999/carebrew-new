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
  Filter,
  Download,
  ChevronRight,
  Phone,
  Mail,
  Calendar,
  MoreHorizontal,
  Users,
  Stethoscope,
  BedDouble,
  AlertTriangle,
  RefreshCw,
  SlidersHorizontal,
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

interface Patient {
  id: string;
  mrn: string;
  name: string;
  age: number;
  gender: "M" | "F";
  phone: string;
  email: string;
  address: string;
  bloodGroup: string;
  lastVisit: string;
  status: "active" | "inactive" | "critical";
  type: "opd" | "ipd" | "emergency";
  department: string;
  doctor: string;
  insuranceActive: boolean;
  roomNo?: string;
  admissionDate?: string;
}

const patients: Patient[] = [
  {
    id: "1",
    mrn: "MRN-2024-0892",
    name: "James Wilson",
    age: 45,
    gender: "M",
    phone: "+91 98765 43210",
    email: "james.wilson@email.com",
    address: "123 Oak Street, Mumbai",
    bloodGroup: "O+",
    lastVisit: "2024-01-12",
    status: "active",
    type: "opd",
    department: "Cardiology",
    doctor: "Dr. Sarah Chen",
    insuranceActive: true,
  },
  {
    id: "2",
    mrn: "MRN-2024-0893",
    name: "Emily Parker",
    age: 32,
    gender: "F",
    phone: "+91 98765 43211",
    email: "emily.parker@email.com",
    address: "456 Pine Avenue, Delhi",
    bloodGroup: "A+",
    lastVisit: "2024-01-10",
    status: "active",
    type: "ipd",
    department: "Orthopedics",
    doctor: "Dr. Michael Ross",
    insuranceActive: true,
    roomNo: "204-A",
    admissionDate: "2024-01-08",
  },
  {
    id: "3",
    mrn: "MRN-2024-0894",
    name: "Robert Chen",
    age: 58,
    gender: "M",
    phone: "+91 98765 43212",
    email: "robert.chen@email.com",
    address: "789 Maple Road, Bangalore",
    bloodGroup: "B+",
    lastVisit: "2024-01-14",
    status: "critical",
    type: "emergency",
    department: "Neurology",
    doctor: "Dr. Lisa Wong",
    insuranceActive: false,
    roomNo: "ICU-3",
    admissionDate: "2024-01-14",
  },
  {
    id: "4",
    mrn: "MRN-2024-0895",
    name: "Maria Garcia",
    age: 28,
    gender: "F",
    phone: "+91 98765 43213",
    email: "maria.garcia@email.com",
    address: "321 Elm Street, Chennai",
    bloodGroup: "AB+",
    lastVisit: "2024-01-08",
    status: "active",
    type: "opd",
    department: "General Medicine",
    doctor: "Dr. James Miller",
    insuranceActive: true,
  },
  {
    id: "5",
    mrn: "MRN-2024-0896",
    name: "David Kim",
    age: 67,
    gender: "M",
    phone: "+91 98765 43214",
    email: "david.kim@email.com",
    address: "654 Cedar Lane, Hyderabad",
    bloodGroup: "O-",
    lastVisit: "2024-01-05",
    status: "inactive",
    type: "opd",
    department: "Cardiology",
    doctor: "Dr. Sarah Chen",
    insuranceActive: false,
  },
  {
    id: "6",
    mrn: "MRN-2024-0897",
    name: "Priya Sharma",
    age: 35,
    gender: "F",
    phone: "+91 98765 43215",
    email: "priya.sharma@email.com",
    address: "987 Beach Road, Kolkata",
    bloodGroup: "B+",
    lastVisit: "2024-01-13",
    status: "active",
    type: "ipd",
    department: "Maternity",
    doctor: "Dr. Anjali Patel",
    insuranceActive: true,
    roomNo: "302-B",
    admissionDate: "2024-01-11",
  },
  {
    id: "7",
    mrn: "MRN-2024-0898",
    name: "Alex Thompson",
    age: 42,
    gender: "M",
    phone: "+91 98765 43216",
    email: "alex.thompson@email.com",
    address: "111 Park Street, Pune",
    bloodGroup: "A-",
    lastVisit: "2024-01-14",
    status: "active",
    type: "emergency",
    department: "Cardiology",
    doctor: "Dr. Sarah Chen",
    insuranceActive: true,
    roomNo: "ICU-1",
    admissionDate: "2024-01-14",
  },
];

const statusStyles = {
  active: "bg-success/10 text-success border-success/20",
  inactive: "bg-muted text-muted-foreground border-muted",
  critical: "bg-destructive/10 text-destructive border-destructive/20",
};

const typeStyles = {
  opd: { icon: Stethoscope, label: "OPD", color: "text-primary" },
  ipd: { icon: BedDouble, label: "IPD", color: "text-info" },
  emergency: { icon: AlertTriangle, label: "Emergency", color: "text-destructive" },
};

export default function PatientsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.mrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.phone.includes(searchQuery);

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "opd" && patient.type === "opd") ||
      (activeTab === "ipd" && patient.type === "ipd") ||
      (activeTab === "emergency" && patient.type === "emergency");

    const matchesDepartment =
      departmentFilter === "all" ||
      patient.department.toLowerCase() === departmentFilter.toLowerCase();

    const matchesStatus =
      statusFilter === "all" || patient.status === statusFilter;

    return matchesSearch && matchesTab && matchesDepartment && matchesStatus;
  });

  const departments = [...new Set(patients.map((p) => p.department))];

  const opdCount = patients.filter((p) => p.type === "opd").length;
  const ipdCount = patients.filter((p) => p.type === "ipd").length;
  const emergencyCount = patients.filter((p) => p.type === "emergency").length;
  const criticalCount = patients.filter((p) => p.status === "critical").length;

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight text-primary">
              Patient Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Comprehensive patient records and demographics
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Sync
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" />
              Register Patient
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Patients</p>
                <p className="text-2xl font-heading font-bold">12,847</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-success/10 flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">OPD Today</p>
                <p className="text-2xl font-heading font-bold text-success">+{opdCount * 28}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-info/10 flex items-center justify-center">
                <BedDouble className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">IPD Admitted</p>
                <p className="text-2xl font-heading font-bold">{ipdCount * 57}</p>
              </div>
            </div>
          </div>
          <div className="bg-card rounded-xl border border-border p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Critical Cases</p>
                <p className="text-2xl font-heading font-bold text-destructive">{criticalCount * 15}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs and Filters */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-b border-border">
              <TabsList className="bg-muted/50">
                <TabsTrigger value="all" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  All Patients
                </TabsTrigger>
                <TabsTrigger value="opd" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <Stethoscope className="w-4 h-4 mr-1.5" />
                  OPD ({opdCount})
                </TabsTrigger>
                <TabsTrigger value="ipd" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <BedDouble className="w-4 h-4 mr-1.5" />
                  IPD ({ipdCount})
                </TabsTrigger>
                <TabsTrigger value="emergency" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <AlertTriangle className="w-4 h-4 mr-1.5" />
                  Emergency ({emergencyCount})
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-3">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search patients..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            {/* Advanced Filters */}
            <div className="flex items-center gap-3 p-4 bg-muted/30 border-b border-border">
              <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">Filters:</span>

              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-40 h-8 text-xs">
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept.toLowerCase()}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32 h-8 text-xs">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="ghost" size="sm" className="text-xs h-8 ml-auto">
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Export
              </Button>
            </div>

            <TabsContent value="all" className="mt-0">
              <PatientTable patients={filteredPatients} />
            </TabsContent>
            <TabsContent value="opd" className="mt-0">
              <PatientTable patients={filteredPatients} />
            </TabsContent>
            <TabsContent value="ipd" className="mt-0">
              <PatientTable patients={filteredPatients} showRoomInfo />
            </TabsContent>
            <TabsContent value="emergency" className="mt-0">
              <PatientTable patients={filteredPatients} showRoomInfo />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}

function PatientTable({ patients, showRoomInfo = false }: { patients: Patient[]; showRoomInfo?: boolean }) {
  if (patients.length === 0) {
    return (
      <div className="p-12 text-center">
        <Users className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-1">No patients found</h3>
        <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/30">
              <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Patient
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Type
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Department
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Contact
              </th>
              {showRoomInfo && (
                <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Room/Bed
                </th>
              )}
              <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Blood Group
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Last Visit
              </th>
              <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Status
              </th>
              <th className="text-right py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {patients.map((patient) => {
              const TypeIcon = typeStyles[patient.type].icon;
              return (
                <tr
                  key={patient.id}
                  className="hover:bg-muted/30 transition-colors group cursor-pointer"
                >
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-sm">
                          {patient.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{patient.name}</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {patient.mrn} • {patient.age}{patient.gender}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1.5">
                      <TypeIcon className={cn("w-4 h-4", typeStyles[patient.type].color)} />
                      <span className="text-sm font-medium">{typeStyles[patient.type].label}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div>
                      <p className="text-sm">{patient.department}</p>
                      <p className="text-xs text-muted-foreground">{patient.doctor}</p>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="space-y-1">
                      <p className="flex items-center gap-1.5 text-sm">
                        <Phone className="w-3 h-3 text-muted-foreground" />
                        {patient.phone}
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Mail className="w-3 h-3" />
                        {patient.email}
                      </p>
                    </div>
                  </td>
                  {showRoomInfo && (
                    <td className="py-4 px-4">
                      {patient.roomNo ? (
                        <div>
                          <p className="text-sm font-mono font-semibold">{patient.roomNo}</p>
                          <p className="text-xs text-muted-foreground">
                            Since {new Date(patient.admissionDate!).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">-</span>
                      )}
                    </td>
                  )}
                  <td className="py-4 px-4">
                    <Badge variant="outline" className="font-mono font-semibold">
                      {patient.bloodGroup}
                    </Badge>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {new Date(patient.lastVisit).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <Badge
                      variant="outline"
                      className={cn("capitalize", statusStyles[patient.status])}
                    >
                      {patient.status}
                    </Badge>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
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
                          <DropdownMenuItem>View Profile</DropdownMenuItem>
                          <DropdownMenuItem>Book Appointment</DropdownMenuItem>
                          <DropdownMenuItem>View History</DropdownMenuItem>
                          <DropdownMenuItem>View Bills</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>Print Card</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/30">
        <p className="text-sm text-muted-foreground">
          Showing <span className="font-semibold">{patients.length}</span> of{" "}
          <span className="font-semibold">12,847</span> patients
        </p>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled>
            Previous
          </Button>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" className="w-8 bg-primary text-primary-foreground hover:bg-primary/90">
              1
            </Button>
            <Button variant="outline" size="sm" className="w-8">
              2
            </Button>
            <Button variant="outline" size="sm" className="w-8">
              3
            </Button>
            <span className="px-2 text-muted-foreground">...</span>
            <Button variant="outline" size="sm" className="w-8">
              128
            </Button>
          </div>
          <Button variant="outline" size="sm">
            Next
          </Button>
        </div>
      </div>
    </>
  );
}
