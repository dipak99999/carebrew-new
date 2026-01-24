import { useState } from "react";
import { useTravelItems, useUpdateTravelItem, useCreateTravelItem } from '@/hooks/useTravel';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FileCheck,
  Search,
  Filter,
  Plus,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileText,
  Upload,
  Eye,
  MoreHorizontal,
  Building2,
  User,
  Phone,
  Mail,
} from "lucide-react";

// Types
type VisaStatus = "not_started" | "documents_submitted" | "processing" | "approved" | "rejected";

interface RequiredDocument {
  id: string;
  name: string;
  required: boolean;
  submitted: boolean;
  verified: boolean;
  expiryDate?: string;
}

interface EmbassyAppointment {
  id: string;
  date: string;
  time: string;
  location: string;
  purpose: string;
  status: "scheduled" | "completed" | "cancelled" | "rescheduled";
}

interface VisaApplication {
  id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  nationality: string;
  visaType: string;
  destinationCountry: string;
  status: VisaStatus;
  applicationDate: string;
  expiryDate?: string;
  approvalDate?: string;
  processingTime: number; // days
  documents: RequiredDocument[];
  appointments: EmbassyAppointment[];
  notes?: string;
}

// Mock Data
const visaApplications: VisaApplication[] = [
  {
    id: "VISA-001",
    patientId: "PAT-001",
    patientName: "Ahmed Al-Rashid",
    patientEmail: "ahmed.rashid@email.com",
    patientPhone: "+971 50 123 4567",
    nationality: "United Arab Emirates",
    visaType: "Medical Visa",
    destinationCountry: "India",
    status: "approved",
    applicationDate: "2024-01-05",
    expiryDate: "2024-07-05",
    approvalDate: "2024-01-12",
    processingTime: 7,
    documents: [
      { id: "1", name: "Valid Passport", required: true, submitted: true, verified: true, expiryDate: "2028-05-15" },
      { id: "2", name: "Passport Photos (4x)", required: true, submitted: true, verified: true },
      { id: "3", name: "Medical Reports", required: true, submitted: true, verified: true },
      { id: "4", name: "Hospital Appointment Letter", required: true, submitted: true, verified: true },
      { id: "5", name: "Financial Statements", required: true, submitted: true, verified: true },
      { id: "6", name: "Travel Insurance", required: false, submitted: true, verified: true },
    ],
    appointments: [
      { id: "1", date: "2024-01-10", time: "10:00 AM", location: "Indian Embassy, Dubai", purpose: "Visa Interview", status: "completed" },
    ],
  },
  {
    id: "VISA-002",
    patientId: "PAT-002",
    patientName: "Sarah Johnson",
    patientEmail: "sarah.johnson@email.com",
    patientPhone: "+1 555 234 5678",
    nationality: "United States",
    visaType: "Medical Visa",
    destinationCountry: "India",
    status: "processing",
    applicationDate: "2024-01-10",
    processingTime: 5,
    documents: [
      { id: "1", name: "Valid Passport", required: true, submitted: true, verified: true, expiryDate: "2026-08-20" },
      { id: "2", name: "Passport Photos (4x)", required: true, submitted: true, verified: true },
      { id: "3", name: "Medical Reports", required: true, submitted: true, verified: false },
      { id: "4", name: "Hospital Appointment Letter", required: true, submitted: true, verified: true },
      { id: "5", name: "Financial Statements", required: true, submitted: false, verified: false },
      { id: "6", name: "Travel Insurance", required: false, submitted: false, verified: false },
    ],
    appointments: [
      { id: "1", date: "2024-01-15", time: "10:00 AM", location: "Indian Consulate, New York", purpose: "Document Verification", status: "scheduled" },
    ],
  },
  {
    id: "VISA-003",
    patientId: "PAT-003",
    patientName: "Mohammed Al-Farsi",
    patientEmail: "m.alfarsi@email.com",
    patientPhone: "+968 9123 4567",
    nationality: "Oman",
    visaType: "Medical Visa",
    destinationCountry: "India",
    status: "documents_submitted",
    applicationDate: "2024-01-12",
    processingTime: 3,
    documents: [
      { id: "1", name: "Valid Passport", required: true, submitted: true, verified: false, expiryDate: "2027-03-10" },
      { id: "2", name: "Passport Photos (4x)", required: true, submitted: true, verified: false },
      { id: "3", name: "Medical Reports", required: true, submitted: true, verified: false },
      { id: "4", name: "Hospital Appointment Letter", required: true, submitted: true, verified: false },
      { id: "5", name: "Financial Statements", required: true, submitted: true, verified: false },
      { id: "6", name: "Travel Insurance", required: false, submitted: false, verified: false },
    ],
    appointments: [],
  },
  {
    id: "VISA-004",
    patientId: "PAT-004",
    patientName: "Fatima Hassan",
    patientEmail: "fatima.h@email.com",
    patientPhone: "+973 3456 7890",
    nationality: "Bahrain",
    visaType: "Medical Visa",
    destinationCountry: "India",
    status: "not_started",
    applicationDate: "2024-01-14",
    processingTime: 0,
    documents: [
      { id: "1", name: "Valid Passport", required: true, submitted: false, verified: false },
      { id: "2", name: "Passport Photos (4x)", required: true, submitted: false, verified: false },
      { id: "3", name: "Medical Reports", required: true, submitted: false, verified: false },
      { id: "4", name: "Hospital Appointment Letter", required: true, submitted: false, verified: false },
      { id: "5", name: "Financial Statements", required: true, submitted: false, verified: false },
      { id: "6", name: "Travel Insurance", required: false, submitted: false, verified: false },
    ],
    appointments: [],
  },
  {
    id: "VISA-005",
    patientId: "PAT-005",
    patientName: "Omar Abdullah",
    patientEmail: "omar.a@email.com",
    patientPhone: "+966 50 567 8901",
    nationality: "Saudi Arabia",
    visaType: "Medical Visa",
    destinationCountry: "India",
    status: "rejected",
    applicationDate: "2024-01-02",
    processingTime: 10,
    documents: [
      { id: "1", name: "Valid Passport", required: true, submitted: true, verified: true, expiryDate: "2024-03-15" },
      { id: "2", name: "Passport Photos (4x)", required: true, submitted: true, verified: true },
      { id: "3", name: "Medical Reports", required: true, submitted: true, verified: false },
      { id: "4", name: "Hospital Appointment Letter", required: true, submitted: true, verified: true },
      { id: "5", name: "Financial Statements", required: true, submitted: true, verified: false },
      { id: "6", name: "Travel Insurance", required: false, submitted: false, verified: false },
    ],
    appointments: [
      { id: "1", date: "2024-01-08", time: "02:00 PM", location: "Indian Embassy, Riyadh", purpose: "Visa Interview", status: "completed" },
    ],
    notes: "Rejected due to passport expiring within 6 months. Need to renew passport and reapply.",
  },
  {
    id: "VISA-006",
    patientId: "PAT-006",
    patientName: "Aisha Malik",
    patientEmail: "aisha.malik@email.com",
    patientPhone: "+974 5567 8901",
    nationality: "Qatar",
    visaType: "Medical Attendant Visa",
    destinationCountry: "India",
    status: "processing",
    applicationDate: "2024-01-11",
    processingTime: 4,
    documents: [
      { id: "1", name: "Valid Passport", required: true, submitted: true, verified: true, expiryDate: "2029-11-22" },
      { id: "2", name: "Passport Photos (4x)", required: true, submitted: true, verified: true },
      { id: "3", name: "Relationship Proof", required: true, submitted: true, verified: false },
      { id: "4", name: "Patient's Hospital Letter", required: true, submitted: true, verified: true },
      { id: "5", name: "Financial Statements", required: true, submitted: true, verified: true },
      { id: "6", name: "Travel Insurance", required: false, submitted: true, verified: true },
    ],
    appointments: [],
  },
];

const getStatusBadge = (status: VisaStatus) => {
  switch (status) {
    case "not_started":
      return <Badge variant="outline">Not Started</Badge>;
    case "documents_submitted":
      return <Badge variant="secondary">Documents Submitted</Badge>;
    case "processing":
      return <Badge className="bg-blue-500 hover:bg-blue-600">Processing</Badge>;
    case "approved":
      return <Badge variant="success">Approved</Badge>;
    case "rejected":
      return <Badge variant="destructive">Rejected</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const getStatusIcon = (status: VisaStatus) => {
  switch (status) {
    case "approved":
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    case "rejected":
      return <XCircle className="h-4 w-4 text-red-500" />;
    case "processing":
      return <Clock className="h-4 w-4 text-blue-500" />;
    default:
      return <AlertCircle className="h-4 w-4 text-amber-500" />;
  }
};

const getDocumentProgress = (documents: RequiredDocument[]) => {
  const required = documents.filter((d) => d.required);
  const submitted = required.filter((d) => d.submitted);
  return Math.round((submitted.length / required.length) * 100);
};

export default function Visa() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedApplication, setSelectedApplication] = useState<VisaApplication | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  // Fetch visa data from API
  const { data: visaData, isLoading, isError } = useTravelItems({ type: 'visa' });
  const applications = (visaData?.data || visaApplications) as VisaApplication[];
  const updateVisa = useUpdateTravelItem();
  const createVisa = useCreateTravelItem();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500">Failed to load visa applications</p>
      </div>
    );
  }

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.nationality.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: applications.length,
    approved: applications.filter((a) => a.status === "approved").length,
    processing: applications.filter((a) => a.status === "processing" || a.status === "documents_submitted").length,
    pending: applications.filter((a) => a.status === "not_started").length,
    rejected: applications.filter((a) => a.status === "rejected").length,
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Visa Assistance</h1>
          <p className="text-muted-foreground">
            Track and manage visa applications for medical travel
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Application
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Approved
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              In Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.processing}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Not Started
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Rejected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, ID, or nationality..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="not_started">Not Started</SelectItem>
            <SelectItem value="documents_submitted">Documents Submitted</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Applications Table */}
      <Card>
        <CardHeader>
          <CardTitle>Visa Applications</CardTitle>
          <CardDescription>
            {filteredApplications.length} application(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Application ID</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Nationality</TableHead>
                <TableHead>Visa Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Documents</TableHead>
                <TableHead>Applied On</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredApplications.map((application) => (
                <TableRow key={application.id}>
                  <TableCell className="font-medium">{application.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(application.status)}
                      <div>
                        <p className="font-medium">{application.patientName}</p>
                        <p className="text-xs text-muted-foreground">
                          {application.patientId}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{application.nationality}</TableCell>
                  <TableCell>{application.visaType}</TableCell>
                  <TableCell>{getStatusBadge(application.status)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress
                        value={getDocumentProgress(application.documents)}
                        className="w-16 h-2"
                      />
                      <span className="text-xs text-muted-foreground">
                        {getDocumentProgress(application.documents)}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {new Date(application.applicationDate).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {application.expiryDate ? (
                      <span
                        className={
                          new Date(application.expiryDate) <
                          new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                            ? "text-amber-600 font-medium"
                            : ""
                        }
                      >
                        {new Date(application.expiryDate).toLocaleDateString()}
                      </span>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedApplication(application);
                          setIsDetailsOpen(true);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Application Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Visa Application Details</DialogTitle>
            <DialogDescription>
              {selectedApplication?.id} - {selectedApplication?.patientName}
            </DialogDescription>
          </DialogHeader>
          {selectedApplication && (
            <ScrollArea className="flex-1 pr-4">
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="documents">Documents</TabsTrigger>
                  <TabsTrigger value="appointments">Appointments</TabsTrigger>
                  <TabsTrigger value="timeline">Timeline</TabsTrigger>
                </TabsList>
                <TabsContent value="overview" className="space-y-4 mt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">Patient Information</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedApplication.patientName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedApplication.patientEmail}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedApplication.patientPhone}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedApplication.nationality}</span>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">Application Status</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Status</span>
                          {getStatusBadge(selectedApplication.status)}
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Visa Type</span>
                          <span>{selectedApplication.visaType}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Destination</span>
                          <span>{selectedApplication.destinationCountry}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Processing Days</span>
                          <span>{selectedApplication.processingTime} days</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  {selectedApplication.notes && (
                    <Card className="border-amber-500/50 bg-amber-500/5">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base flex items-center gap-2">
                          <AlertCircle className="h-4 w-4 text-amber-500" />
                          Notes
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm">{selectedApplication.notes}</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
                <TabsContent value="documents" className="mt-4">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Required Documents</CardTitle>
                        <Button size="sm">
                          <Upload className="mr-2 h-4 w-4" />
                          Upload Document
                        </Button>
                      </div>
                      <CardDescription>
                        {getDocumentProgress(selectedApplication.documents)}% complete
                      </CardDescription>
                      <Progress
                        value={getDocumentProgress(selectedApplication.documents)}
                        className="h-2"
                      />
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {selectedApplication.documents.map((doc) => (
                          <div
                            key={doc.id}
                            className="flex items-center justify-between p-3 rounded-lg border"
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex h-8 w-8 items-center justify-center rounded-full ${
                                  doc.verified
                                    ? "bg-green-100 text-green-600"
                                    : doc.submitted
                                    ? "bg-blue-100 text-blue-600"
                                    : "bg-gray-100 text-gray-600"
                                }`}
                              >
                                {doc.verified ? (
                                  <CheckCircle2 className="h-4 w-4" />
                                ) : doc.submitted ? (
                                  <Clock className="h-4 w-4" />
                                ) : (
                                  <FileText className="h-4 w-4" />
                                )}
                              </div>
                              <div>
                                <p className="font-medium">
                                  {doc.name}
                                  {doc.required && (
                                    <span className="text-red-500 ml-1">*</span>
                                  )}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {doc.verified
                                    ? "Verified"
                                    : doc.submitted
                                    ? "Pending Verification"
                                    : "Not Submitted"}
                                  {doc.expiryDate && ` | Expires: ${doc.expiryDate}`}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {doc.submitted ? (
                                <Button variant="ghost" size="sm">
                                  <Eye className="h-4 w-4" />
                                </Button>
                              ) : (
                                <Button variant="outline" size="sm">
                                  <Upload className="mr-2 h-4 w-4" />
                                  Upload
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="appointments" className="mt-4">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Embassy Appointments</CardTitle>
                        <Dialog open={isScheduleOpen} onOpenChange={setIsScheduleOpen}>
                          <DialogTrigger asChild>
                            <Button size="sm">
                              <Calendar className="mr-2 h-4 w-4" />
                              Schedule Appointment
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Schedule Embassy Appointment</DialogTitle>
                              <DialogDescription>
                                Book an appointment at the embassy for visa processing
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <label className="text-sm font-medium">Date</label>
                                <Input type="date" />
                              </div>
                              <div className="space-y-2">
                                <label className="text-sm font-medium">Time</label>
                                <Input type="time" />
                              </div>
                              <div className="space-y-2">
                                <label className="text-sm font-medium">Location</label>
                                <Select>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select embassy/consulate" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="dubai">Indian Embassy, Dubai</SelectItem>
                                    <SelectItem value="abudhabi">Indian Embassy, Abu Dhabi</SelectItem>
                                    <SelectItem value="riyadh">Indian Embassy, Riyadh</SelectItem>
                                    <SelectItem value="doha">Indian Embassy, Doha</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <label className="text-sm font-medium">Purpose</label>
                                <Select>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select purpose" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="submission">Document Submission</SelectItem>
                                    <SelectItem value="interview">Visa Interview</SelectItem>
                                    <SelectItem value="collection">Passport Collection</SelectItem>
                                    <SelectItem value="biometric">Biometric Enrollment</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button variant="outline" onClick={() => setIsScheduleOpen(false)}>
                                Cancel
                              </Button>
                              <Button onClick={() => setIsScheduleOpen(false)}>
                                Schedule
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {selectedApplication.appointments.length > 0 ? (
                        <div className="space-y-3">
                          {selectedApplication.appointments.map((apt) => (
                            <div
                              key={apt.id}
                              className="flex items-center justify-between p-4 rounded-lg border"
                            >
                              <div className="flex items-center gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                  <Calendar className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                  <p className="font-medium">{apt.purpose}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {apt.location}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-medium">
                                  {new Date(apt.date).toLocaleDateString()}
                                </p>
                                <p className="text-sm text-muted-foreground">{apt.time}</p>
                              </div>
                              <Badge
                                variant={
                                  apt.status === "completed"
                                    ? "success"
                                    : apt.status === "scheduled"
                                    ? "default"
                                    : "destructive"
                                }
                              >
                                {apt.status}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>No appointments scheduled</p>
                          <p className="text-sm">
                            Schedule an embassy appointment for this application
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="timeline" className="mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Application Timeline</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500 text-white">
                              <CheckCircle2 className="h-4 w-4" />
                            </div>
                            <div className="w-px h-full bg-border" />
                          </div>
                          <div className="pb-4">
                            <p className="font-medium">Application Started</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(selectedApplication.applicationDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        {selectedApplication.status !== "not_started" && (
                          <div className="flex gap-4">
                            <div className="flex flex-col items-center">
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500 text-white">
                                <CheckCircle2 className="h-4 w-4" />
                              </div>
                              <div className="w-px h-full bg-border" />
                            </div>
                            <div className="pb-4">
                              <p className="font-medium">Documents Submitted</p>
                              <p className="text-sm text-muted-foreground">
                                Required documents uploaded
                              </p>
                            </div>
                          </div>
                        )}
                        {(selectedApplication.status === "processing" ||
                          selectedApplication.status === "approved" ||
                          selectedApplication.status === "rejected") && (
                          <div className="flex gap-4">
                            <div className="flex flex-col items-center">
                              <div
                                className={`flex h-8 w-8 items-center justify-center rounded-full ${
                                  selectedApplication.status === "processing"
                                    ? "bg-blue-500"
                                    : "bg-green-500"
                                } text-white`}
                              >
                                {selectedApplication.status === "processing" ? (
                                  <Clock className="h-4 w-4" />
                                ) : (
                                  <CheckCircle2 className="h-4 w-4" />
                                )}
                              </div>
                              <div className="w-px h-full bg-border" />
                            </div>
                            <div className="pb-4">
                              <p className="font-medium">Under Processing</p>
                              <p className="text-sm text-muted-foreground">
                                Embassy reviewing application
                              </p>
                            </div>
                          </div>
                        )}
                        {(selectedApplication.status === "approved" ||
                          selectedApplication.status === "rejected") && (
                          <div className="flex gap-4">
                            <div className="flex flex-col items-center">
                              <div
                                className={`flex h-8 w-8 items-center justify-center rounded-full ${
                                  selectedApplication.status === "approved"
                                    ? "bg-green-500"
                                    : "bg-red-500"
                                } text-white`}
                              >
                                {selectedApplication.status === "approved" ? (
                                  <CheckCircle2 className="h-4 w-4" />
                                ) : (
                                  <XCircle className="h-4 w-4" />
                                )}
                              </div>
                            </div>
                            <div>
                              <p className="font-medium">
                                {selectedApplication.status === "approved"
                                  ? "Visa Approved"
                                  : "Application Rejected"}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {selectedApplication.approvalDate
                                  ? new Date(selectedApplication.approvalDate).toLocaleDateString()
                                  : "Decision rendered"}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </ScrollArea>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
            <Button>Update Status</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
