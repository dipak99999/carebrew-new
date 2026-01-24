import { useState } from "react";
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
import { usePatientItinerary, useCreateTravelItem } from "@/hooks/useTravel";
import { toast } from "sonner";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  Clock,
  Plane,
  Hotel,
  Car,
  Stethoscope,
  Coffee,
  MapPin,
  Camera,
  Moon,
  Plus,
  Trash2,
  GripVertical,
  Download,
  Share2,
  Printer,
  Save,
  Eye,
  Edit2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  User,
  FileText,
  Copy,
  Send,
  Mail,
} from "lucide-react";

// Types
type ActivityType =
  | "flight_arrival"
  | "flight_departure"
  | "hospital_visit"
  | "rest_day"
  | "sightseeing"
  | "hotel_checkin"
  | "hotel_checkout"
  | "transport"
  | "meal"
  | "free_time"
  | "medical_test"
  | "follow_up";

interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description?: string;
  location?: string;
  startTime: string;
  endTime?: string;
  notes?: string;
  status?: "scheduled" | "completed" | "cancelled";
  details?: Record<string, string>;
}

interface ItineraryDay {
  id: string;
  date: string;
  dayNumber: number;
  title: string;
  activities: Activity[];
}

interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  nationality: string;
  treatment: string;
}

interface Itinerary {
  id: string;
  patientId: string;
  patient: Patient;
  title: string;
  startDate: string;
  endDate: string;
  status: "draft" | "active" | "completed" | "shared";
  days: ItineraryDay[];
  createdAt: string;
  updatedAt: string;
}

// Mock Data - Patients
const patients: Patient[] = [
  {
    id: "PAT-001",
    name: "Ahmed Al-Rashid",
    email: "ahmed.rashid@email.com",
    phone: "+971 50 123 4567",
    nationality: "UAE",
    treatment: "Cardiac Surgery",
  },
  {
    id: "PAT-002",
    name: "Sarah Johnson",
    email: "sarah.johnson@email.com",
    phone: "+1 555 234 5678",
    nationality: "USA",
    treatment: "Orthopedic Surgery",
  },
  {
    id: "PAT-003",
    name: "Mohammed Al-Farsi",
    email: "m.alfarsi@email.com",
    phone: "+968 9123 4567",
    nationality: "Oman",
    treatment: "Oncology Treatment",
  },
];

// Mock Data - Sample Itinerary
const sampleItinerary: Itinerary = {
  id: "ITN-001",
  patientId: "PAT-001",
  patient: patients[0],
  title: "Medical Travel to Mumbai - Cardiac Surgery",
  startDate: "2024-01-15",
  endDate: "2024-01-25",
  status: "active",
  createdAt: "2024-01-10",
  updatedAt: "2024-01-14",
  days: [
    {
      id: "day-1",
      date: "2024-01-15",
      dayNumber: 1,
      title: "Arrival Day",
      activities: [
        {
          id: "act-1",
          type: "flight_arrival",
          title: "Flight Arrival - Emirates EK502",
          description: "Arrive at Mumbai International Airport",
          location: "Mumbai Airport T2",
          startTime: "08:30",
          details: {
            "Flight": "EK502",
            "From": "Dubai (DXB)",
            "Terminal": "T2",
          },
        },
        {
          id: "act-2",
          type: "transport",
          title: "Airport Pickup",
          description: "Mercedes S-Class to Hotel",
          location: "Mumbai Airport T2",
          startTime: "09:00",
          endTime: "10:00",
          details: {
            "Driver": "Rajesh Kumar",
            "Vehicle": "Mercedes S-Class",
            "Contact": "+91 98765 43210",
          },
        },
        {
          id: "act-3",
          type: "hotel_checkin",
          title: "Hotel Check-in",
          description: "The Oberoi Mumbai - Executive Suite",
          location: "The Oberoi Mumbai",
          startTime: "10:30",
          details: {
            "Hotel": "The Oberoi Mumbai",
            "Room": "Executive Suite 1205",
            "Confirmation": "OBM-789456",
          },
        },
        {
          id: "act-4",
          type: "rest_day",
          title: "Rest & Acclimatization",
          description: "Rest at hotel after travel",
          location: "The Oberoi Mumbai",
          startTime: "11:00",
          endTime: "18:00",
        },
        {
          id: "act-5",
          type: "meal",
          title: "Welcome Dinner",
          description: "Light dinner at hotel restaurant",
          location: "Fenix Restaurant, The Oberoi",
          startTime: "19:00",
          endTime: "20:30",
        },
      ],
    },
    {
      id: "day-2",
      date: "2024-01-16",
      dayNumber: 2,
      title: "Pre-Surgery Consultation",
      activities: [
        {
          id: "act-6",
          type: "meal",
          title: "Breakfast",
          location: "The Oberoi Mumbai",
          startTime: "07:00",
          endTime: "08:00",
        },
        {
          id: "act-7",
          type: "transport",
          title: "Hospital Transfer",
          description: "Transfer to Breach Candy Hospital",
          location: "The Oberoi Mumbai",
          startTime: "08:30",
          endTime: "09:00",
        },
        {
          id: "act-8",
          type: "hospital_visit",
          title: "Consultation with Dr. Sharma",
          description: "Pre-surgery cardiac consultation",
          location: "Breach Candy Hospital",
          startTime: "09:30",
          endTime: "11:00",
          details: {
            "Doctor": "Dr. Vikram Sharma",
            "Department": "Cardiology",
            "Room": "OPD 305",
          },
        },
        {
          id: "act-9",
          type: "medical_test",
          title: "Pre-operative Tests",
          description: "Blood tests, ECG, Echo, X-Ray",
          location: "Breach Candy Hospital",
          startTime: "11:30",
          endTime: "14:00",
        },
        {
          id: "act-10",
          type: "transport",
          title: "Return to Hotel",
          location: "Breach Candy Hospital",
          startTime: "14:30",
          endTime: "15:00",
        },
        {
          id: "act-11",
          type: "rest_day",
          title: "Rest at Hotel",
          location: "The Oberoi Mumbai",
          startTime: "15:00",
          endTime: "19:00",
        },
      ],
    },
    {
      id: "day-3",
      date: "2024-01-17",
      dayNumber: 3,
      title: "Surgery Day",
      activities: [
        {
          id: "act-12",
          type: "transport",
          title: "Hospital Admission",
          description: "Early morning transfer for surgery",
          location: "The Oberoi Mumbai",
          startTime: "05:30",
          endTime: "06:00",
        },
        {
          id: "act-13",
          type: "hospital_visit",
          title: "Surgery - Cardiac Bypass",
          description: "Scheduled cardiac bypass surgery",
          location: "Breach Candy Hospital",
          startTime: "07:00",
          endTime: "14:00",
          details: {
            "Surgeon": "Dr. Vikram Sharma",
            "OR": "Operating Room 3",
            "Procedure": "CABG (Coronary Artery Bypass)",
          },
        },
        {
          id: "act-14",
          type: "hospital_visit",
          title: "ICU Recovery",
          description: "Post-surgery monitoring in ICU",
          location: "Breach Candy Hospital ICU",
          startTime: "14:00",
          notes: "Family can visit during designated hours",
        },
      ],
    },
    {
      id: "day-4",
      date: "2024-01-18",
      dayNumber: 4,
      title: "Post-Surgery Recovery - Day 1",
      activities: [
        {
          id: "act-15",
          type: "hospital_visit",
          title: "ICU Monitoring",
          description: "Continued ICU monitoring and care",
          location: "Breach Candy Hospital ICU",
          startTime: "00:00",
          endTime: "23:59",
          notes: "24-hour care and monitoring",
        },
      ],
    },
    {
      id: "day-5",
      date: "2024-01-19",
      dayNumber: 5,
      title: "Post-Surgery Recovery - Day 2",
      activities: [
        {
          id: "act-16",
          type: "hospital_visit",
          title: "Transfer to Private Room",
          description: "Move from ICU to private room",
          location: "Breach Candy Hospital",
          startTime: "10:00",
          details: {
            "Room": "Private Suite 501",
          },
        },
        {
          id: "act-17",
          type: "follow_up",
          title: "Physiotherapy Session",
          description: "Initial post-surgery physiotherapy",
          location: "Breach Candy Hospital",
          startTime: "15:00",
          endTime: "16:00",
        },
      ],
    },
    {
      id: "day-6",
      date: "2024-01-20",
      dayNumber: 6,
      title: "Hospital Recovery",
      activities: [
        {
          id: "act-18",
          type: "follow_up",
          title: "Doctor's Round",
          description: "Morning check-up by Dr. Sharma",
          location: "Breach Candy Hospital",
          startTime: "09:00",
          endTime: "09:30",
        },
        {
          id: "act-19",
          type: "follow_up",
          title: "Physiotherapy Session",
          description: "Breathing exercises and light mobility",
          location: "Breach Candy Hospital",
          startTime: "11:00",
          endTime: "12:00",
        },
      ],
    },
    {
      id: "day-7",
      date: "2024-01-21",
      dayNumber: 7,
      title: "Hospital Discharge",
      activities: [
        {
          id: "act-20",
          type: "follow_up",
          title: "Final Check-up & Discharge",
          description: "Discharge procedures and instructions",
          location: "Breach Candy Hospital",
          startTime: "10:00",
          endTime: "12:00",
        },
        {
          id: "act-21",
          type: "transport",
          title: "Transfer to Hotel",
          description: "Wheelchair-accessible vehicle",
          location: "Breach Candy Hospital",
          startTime: "12:30",
          endTime: "13:00",
        },
        {
          id: "act-22",
          type: "rest_day",
          title: "Rest at Hotel",
          description: "Recovery rest at hotel",
          location: "The Oberoi Mumbai",
          startTime: "13:00",
          endTime: "20:00",
        },
      ],
    },
    {
      id: "day-8",
      date: "2024-01-22",
      dayNumber: 8,
      title: "Recovery & Light Activity",
      activities: [
        {
          id: "act-23",
          type: "rest_day",
          title: "Morning Rest",
          location: "The Oberoi Mumbai",
          startTime: "07:00",
          endTime: "12:00",
        },
        {
          id: "act-24",
          type: "sightseeing",
          title: "Light Sightseeing",
          description: "Gentle walk at Marine Drive (if feeling well)",
          location: "Marine Drive, Mumbai",
          startTime: "16:00",
          endTime: "17:30",
          notes: "Only if patient feels up to it - wheelchair available",
        },
      ],
    },
    {
      id: "day-9",
      date: "2024-01-23",
      dayNumber: 9,
      title: "Follow-up Consultation",
      activities: [
        {
          id: "act-25",
          type: "transport",
          title: "Hospital Transfer",
          location: "The Oberoi Mumbai",
          startTime: "09:30",
          endTime: "10:00",
        },
        {
          id: "act-26",
          type: "follow_up",
          title: "Follow-up with Dr. Sharma",
          description: "Post-discharge check-up",
          location: "Breach Candy Hospital",
          startTime: "10:30",
          endTime: "11:30",
        },
        {
          id: "act-27",
          type: "transport",
          title: "Return to Hotel",
          location: "Breach Candy Hospital",
          startTime: "12:00",
          endTime: "12:30",
        },
        {
          id: "act-28",
          type: "free_time",
          title: "Free Time",
          description: "Rest or light activities",
          location: "The Oberoi Mumbai",
          startTime: "13:00",
          endTime: "20:00",
        },
      ],
    },
    {
      id: "day-10",
      date: "2024-01-24",
      dayNumber: 10,
      title: "Pre-Departure Day",
      activities: [
        {
          id: "act-29",
          type: "rest_day",
          title: "Rest & Packing",
          location: "The Oberoi Mumbai",
          startTime: "09:00",
          endTime: "16:00",
        },
        {
          id: "act-30",
          type: "meal",
          title: "Farewell Dinner",
          description: "Special dinner at hotel",
          location: "The Oberoi Mumbai",
          startTime: "19:00",
          endTime: "21:00",
        },
      ],
    },
    {
      id: "day-11",
      date: "2024-01-25",
      dayNumber: 11,
      title: "Departure Day",
      activities: [
        {
          id: "act-31",
          type: "hotel_checkout",
          title: "Hotel Check-out",
          location: "The Oberoi Mumbai",
          startTime: "08:00",
        },
        {
          id: "act-32",
          type: "transport",
          title: "Airport Transfer",
          description: "Mercedes S-Class to Airport",
          location: "The Oberoi Mumbai",
          startTime: "08:30",
          endTime: "09:30",
        },
        {
          id: "act-33",
          type: "flight_departure",
          title: "Flight Departure - Emirates EK501",
          description: "Return flight to Dubai",
          location: "Mumbai Airport T2",
          startTime: "12:00",
          details: {
            "Flight": "EK501",
            "To": "Dubai (DXB)",
            "Terminal": "T2",
          },
        },
      ],
    },
  ],
};

const activityTypes: { value: ActivityType; label: string; icon: React.ReactNode }[] = [
  { value: "flight_arrival", label: "Flight Arrival", icon: <Plane className="h-4 w-4 rotate-45" /> },
  { value: "flight_departure", label: "Flight Departure", icon: <Plane className="h-4 w-4 -rotate-45" /> },
  { value: "hotel_checkin", label: "Hotel Check-in", icon: <Hotel className="h-4 w-4" /> },
  { value: "hotel_checkout", label: "Hotel Check-out", icon: <Hotel className="h-4 w-4" /> },
  { value: "hospital_visit", label: "Hospital Visit", icon: <Stethoscope className="h-4 w-4" /> },
  { value: "medical_test", label: "Medical Test", icon: <FileText className="h-4 w-4" /> },
  { value: "follow_up", label: "Follow-up", icon: <CheckCircle2 className="h-4 w-4" /> },
  { value: "transport", label: "Transport", icon: <Car className="h-4 w-4" /> },
  { value: "meal", label: "Meal", icon: <Coffee className="h-4 w-4" /> },
  { value: "rest_day", label: "Rest", icon: <Moon className="h-4 w-4" /> },
  { value: "sightseeing", label: "Sightseeing", icon: <Camera className="h-4 w-4" /> },
  { value: "free_time", label: "Free Time", icon: <Clock className="h-4 w-4" /> },
];

const getActivityIcon = (type: ActivityType) => {
  const activity = activityTypes.find((a) => a.value === type);
  return activity?.icon || <Calendar className="h-4 w-4" />;
};

const getActivityColor = (type: ActivityType) => {
  switch (type) {
    case "flight_arrival":
    case "flight_departure":
      return "bg-blue-500";
    case "hotel_checkin":
    case "hotel_checkout":
      return "bg-purple-500";
    case "hospital_visit":
    case "medical_test":
    case "follow_up":
      return "bg-red-500";
    case "transport":
      return "bg-amber-500";
    case "meal":
      return "bg-green-500";
    case "rest_day":
    case "free_time":
      return "bg-gray-500";
    case "sightseeing":
      return "bg-pink-500";
    default:
      return "bg-gray-500";
  }
};

export default function ItineraryBuilder() {
  const [selectedPatient, setSelectedPatient] = useState<string>("PAT-001");
  const [expandedDays, setExpandedDays] = useState<string[]>(
    sampleItinerary.days.map((d) => d.id)
  );
  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  // API Integration
  const { data, isLoading, isError } = usePatientItinerary(selectedPatient);
  const createActivity = useCreateTravelItem();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError) {
    return <div className="p-8 text-center text-red-500">Failed to load itinerary</div>;
  }

  const itinerary = (data?.data || sampleItinerary) as unknown as Itinerary;

  const toggleDay = (dayId: string) => {
    setExpandedDays((prev) =>
      prev.includes(dayId)
        ? prev.filter((id) => id !== dayId)
        : [...prev, dayId]
    );
  };

  const openAddActivity = (dayId: string) => {
    setSelectedDay(dayId);
    setIsAddActivityOpen(true);
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Itinerary Builder</h1>
          <p className="text-muted-foreground">
            Create comprehensive travel itineraries for patients
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setIsPreviewOpen(true)}>
            <Eye className="mr-2 h-4 w-4" />
            Preview
          </Button>
          <Button variant="outline">
            <Save className="mr-2 h-4 w-4" />
            Save Draft
          </Button>
          <Button onClick={() => setIsShareOpen(true)}>
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Patient Selection & Overview */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Patient</CardTitle>
            </CardHeader>
            <CardContent>
              <Select
                value={selectedPatient || itinerary?.patientId}
                onValueChange={setSelectedPatient}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select patient" />
                </SelectTrigger>
                <SelectContent>
                  {patients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {itinerary?.patient && (
                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>{itinerary.patient.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {itinerary.patient.email}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Stethoscope className="h-4 w-4 text-muted-foreground" />
                    <span>{itinerary.patient.treatment}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Itinerary Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input
                  defaultValue={itinerary?.title}
                  placeholder="Itinerary title"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Start Date</label>
                  <Input type="date" defaultValue={itinerary?.startDate} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">End Date</label>
                  <Input type="date" defaultValue={itinerary?.endDate} />
                </div>
              </div>
              <div className="pt-2 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-medium">{itinerary?.days.length} days</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant={itinerary?.status === "active" ? "success" : "secondary"}>
                    {itinerary?.status}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Activity Types</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {activityTypes.map((activity) => (
                  <div
                    key={activity.value}
                    className="flex items-center gap-2 text-sm p-2 rounded hover:bg-muted cursor-pointer"
                    draggable
                  >
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded text-white ${getActivityColor(
                        activity.value
                      )}`}
                    >
                      {activity.icon}
                    </div>
                    <span>{activity.label}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Itinerary Timeline */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Travel Itinerary</CardTitle>
                  <CardDescription>
                    {itinerary?.title}
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Day
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[calc(100vh-300px)]">
                <div className="space-y-4 pr-4">
                  {itinerary?.days.map((day) => (
                    <Card key={day.id} className="border-l-4 border-l-primary">
                      <CardHeader className="pb-2">
                        <div
                          className="flex items-center justify-between cursor-pointer"
                          onClick={() => toggleDay(day.id)}
                        >
                          <div className="flex items-center gap-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                              {day.dayNumber}
                            </div>
                            <div>
                              <CardTitle className="text-base">{day.title}</CardTitle>
                              <CardDescription>
                                {new Date(day.date).toLocaleDateString("en-US", {
                                  weekday: "long",
                                  month: "long",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </CardDescription>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary">
                              {day.activities.length} activities
                            </Badge>
                            {expandedDays.includes(day.id) ? (
                              <ChevronUp className="h-5 w-5" />
                            ) : (
                              <ChevronDown className="h-5 w-5" />
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      {expandedDays.includes(day.id) && (
                        <CardContent>
                          <div className="space-y-3">
                            {day.activities.map((activity, index) => (
                              <div
                                key={activity.id}
                                className="flex gap-4 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors group"
                              >
                                <div className="flex flex-col items-center">
                                  <div
                                    className={`flex h-8 w-8 items-center justify-center rounded-full text-white ${getActivityColor(
                                      activity.type
                                    )}`}
                                  >
                                    {getActivityIcon(activity.type)}
                                  </div>
                                  {index < day.activities.length - 1 && (
                                    <div className="w-px flex-1 bg-border mt-2" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between">
                                    <div>
                                      <p className="font-medium">{activity.title}</p>
                                      {activity.description && (
                                        <p className="text-sm text-muted-foreground">
                                          {activity.description}
                                        </p>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <Button variant="ghost" size="sm">
                                        <Edit2 className="h-3 w-3" />
                                      </Button>
                                      <Button variant="ghost" size="sm">
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                      <Button variant="ghost" size="sm">
                                        <GripVertical className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      {activity.startTime}
                                      {activity.endTime && ` - ${activity.endTime}`}
                                    </div>
                                    {activity.location && (
                                      <div className="flex items-center gap-1">
                                        <MapPin className="h-3 w-3" />
                                        {activity.location}
                                      </div>
                                    )}
                                  </div>
                                  {activity.details && (
                                    <div className="mt-2 p-2 rounded bg-muted/50 text-xs">
                                      {Object.entries(activity.details).map(([key, value]) => (
                                        <div key={key} className="flex gap-2">
                                          <span className="text-muted-foreground">{key}:</span>
                                          <span>{value}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                  {activity.notes && (
                                    <div className="mt-2 flex items-start gap-2 text-xs text-amber-600">
                                      <AlertCircle className="h-3 w-3 mt-0.5" />
                                      {activity.notes}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full"
                              onClick={() => openAddActivity(day.id)}
                            >
                              <Plus className="mr-2 h-4 w-4" />
                              Add Activity
                            </Button>
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Activity Dialog */}
      <Dialog open={isAddActivityOpen} onOpenChange={setIsAddActivityOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Activity</DialogTitle>
            <DialogDescription>
              Add a new activity to the itinerary
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Activity Type</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {activityTypes.map((activity) => (
                    <SelectItem key={activity.value} value={activity.value}>
                      <div className="flex items-center gap-2">
                        {activity.icon}
                        {activity.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Title</label>
              <Input placeholder="Activity title" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Input placeholder="Brief description" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Start Time</label>
                <Input type="time" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">End Time</label>
                <Input type="time" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Location</label>
              <Input placeholder="Location" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Notes</label>
              <Input placeholder="Additional notes" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddActivityOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={createActivity.isPending}
              onClick={() => setIsAddActivityOpen(false)}
            >
              {createActivity.isPending ? 'Adding...' : 'Add Activity'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Itinerary Preview</DialogTitle>
            <DialogDescription>
              Preview how the itinerary will appear to the patient
            </DialogDescription>
          </DialogHeader>
          {itinerary && (
            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-6 py-4">
                {/* Header */}
                <div className="text-center pb-6 border-b">
                  <h2 className="text-2xl font-bold">{itinerary.title}</h2>
                  <p className="text-muted-foreground mt-2">
                    {new Date(itinerary.startDate).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                    })}{" "}
                    -{" "}
                    {new Date(itinerary.endDate).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                  <div className="flex items-center justify-center gap-4 mt-4">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>{itinerary.patient.name}</span>
                    </div>
                    <Separator orientation="vertical" className="h-4" />
                    <div className="flex items-center gap-2">
                      <Stethoscope className="h-4 w-4 text-muted-foreground" />
                      <span>{itinerary.patient.treatment}</span>
                    </div>
                  </div>
                </div>

                {/* Days */}
                {itinerary.days.map((day) => (
                  <div key={day.id} className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                        {day.dayNumber}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold">{day.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {new Date(day.date).toLocaleDateString("en-US", {
                            weekday: "long",
                            month: "long",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="ml-6 pl-6 border-l-2 border-primary/20 space-y-4">
                      {day.activities.map((activity) => (
                        <div key={activity.id} className="relative">
                          <div className="absolute -left-[29px] top-1 h-4 w-4 rounded-full bg-background border-2 border-primary" />
                          <div className="p-3 rounded-lg bg-muted/50">
                            <div className="flex items-start gap-3">
                              <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded text-white ${getActivityColor(
                                  activity.type
                                )}`}
                              >
                                {getActivityIcon(activity.type)}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">{activity.title}</span>
                                  <span className="text-xs text-muted-foreground">
                                    {activity.startTime}
                                    {activity.endTime && ` - ${activity.endTime}`}
                                  </span>
                                </div>
                                {activity.description && (
                                  <p className="text-sm text-muted-foreground mt-1">
                                    {activity.description}
                                  </p>
                                )}
                                {activity.location && (
                                  <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
                                    <MapPin className="h-3 w-3" />
                                    {activity.location}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPreviewOpen(false)}>
              Close
            </Button>
            <Button variant="outline">
              <Printer className="mr-2 h-4 w-4" />
              Print
            </Button>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Itinerary</DialogTitle>
            <DialogDescription>
              Share this itinerary with the patient
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm font-medium">Share Link</p>
              <div className="flex items-center gap-2 mt-2">
                <Input
                  readOnly
                  value={`https://carebrew.com/itinerary/${itinerary?.id}`}
                  className="text-sm"
                />
                <Button variant="outline" size="sm">
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <Separator />
            <div className="space-y-4">
              <p className="text-sm font-medium">Send via Email</p>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Email address"
                  defaultValue={itinerary?.patient.email}
                />
                <Button>
                  <Send className="mr-2 h-4 w-4" />
                  Send
                </Button>
              </div>
            </div>
            <Separator />
            <div className="flex items-center gap-4">
              <Button variant="outline" className="flex-1">
                <Download className="mr-2 h-4 w-4" />
                Download PDF
              </Button>
              <Button variant="outline" className="flex-1">
                <Printer className="mr-2 h-4 w-4" />
                Print
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsShareOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
