import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Search,
  Plus,
  Filter,
  Download,
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  Calendar,
  MoreHorizontal,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  insuranceActive: boolean;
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
    insuranceActive: true,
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
    insuranceActive: false,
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
    insuranceActive: false,
  },
];

const statusStyles = {
  active: "bg-success/10 text-success border-success/20",
  inactive: "bg-muted text-muted-foreground border-muted",
  critical: "bg-destructive/10 text-destructive border-destructive/20",
};

export default function PatientsPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPatients = patients.filter(
    (patient) =>
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.mrn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.phone.includes(searchQuery)
  );

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold tracking-tight">
              Patients
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage patient records and demographics
            </p>
          </div>
          <Button className="bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" />
            New Patient
          </Button>
        </div>

        {/* Search & Filters */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, MRN, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="icon">
            <Download className="w-4 h-4" />
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-card rounded-lg border border-border p-4">
            <p className="text-sm text-muted-foreground">Total Patients</p>
            <p className="text-2xl font-heading font-bold mt-1">12,847</p>
          </div>
          <div className="bg-card rounded-lg border border-border p-4">
            <p className="text-sm text-muted-foreground">New This Month</p>
            <p className="text-2xl font-heading font-bold mt-1 text-success">+284</p>
          </div>
          <div className="bg-card rounded-lg border border-border p-4">
            <p className="text-sm text-muted-foreground">Active Patients</p>
            <p className="text-2xl font-heading font-bold mt-1">10,523</p>
          </div>
          <div className="bg-card rounded-lg border border-border p-4">
            <p className="text-sm text-muted-foreground">Critical Cases</p>
            <p className="text-2xl font-heading font-bold mt-1 text-destructive">47</p>
          </div>
        </div>

        {/* Patient List */}
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Contact
                  </th>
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
                {filteredPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="hover:bg-muted/30 transition-colors group cursor-pointer"
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10 border-2 border-border">
                          <AvatarFallback className="bg-primary/10 text-primary font-medium text-sm">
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
                            <DropdownMenuItem>View Profile</DropdownMenuItem>
                            <DropdownMenuItem>Book Appointment</DropdownMenuItem>
                            <DropdownMenuItem>View History</DropdownMenuItem>
                            <DropdownMenuItem>Print Card</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/30">
            <p className="text-sm text-muted-foreground">
              Showing {filteredPatients.length} of {patients.length} patients
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled>
                Previous
              </Button>
              <Button variant="outline" size="sm">
                Next
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
