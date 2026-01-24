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
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Plane,
  FileCheck,
  Hotel,
  Car,
  Calendar,
  Clock,
  MapPin,
  ArrowRight,
  Plus,
  Users,
  AlertCircle,
} from "lucide-react";
import { useTravelItems } from "@/hooks/useTravel";
import { toast } from "sonner";

// Types
interface TravelStat {
  id: string;
  label: string;
  value: number;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
}

interface TimelineEvent {
  id: string;
  patientName: string;
  patientId: string;
  type: "flight" | "visa" | "accommodation" | "transport" | "appointment";
  title: string;
  description: string;
  date: string;
  time: string;
  status: "upcoming" | "in-progress" | "completed" | "urgent";
}

interface QuickAction {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  href: string;
  variant: "default" | "secondary" | "outline";
}

// Mock Data
const travelStats: TravelStat[] = [
  {
    id: "1",
    label: "Upcoming Flights",
    value: 12,
    icon: <Plane className="h-5 w-5" />,
    trend: "+3 this week",
    trendUp: true,
  },
  {
    id: "2",
    label: "Pending Visas",
    value: 8,
    icon: <FileCheck className="h-5 w-5" />,
    trend: "2 urgent",
    trendUp: false,
  },
  {
    id: "3",
    label: "Active Accommodations",
    value: 15,
    icon: <Hotel className="h-5 w-5" />,
    trend: "5 check-outs today",
    trendUp: false,
  },
  {
    id: "4",
    label: "Scheduled Transports",
    value: 24,
    icon: <Car className="h-5 w-5" />,
    trend: "+8 tomorrow",
    trendUp: true,
  },
];

const timelineEvents: TimelineEvent[] = [
  {
    id: "1",
    patientName: "Ahmed Al-Rashid",
    patientId: "PAT-001",
    type: "flight",
    title: "Flight Arrival - Emirates EK502",
    description: "Dubai (DXB) to Mumbai (BOM)",
    date: "2024-01-15",
    time: "08:30 AM",
    status: "upcoming",
  },
  {
    id: "2",
    patientName: "Sarah Johnson",
    patientId: "PAT-002",
    type: "visa",
    title: "Visa Interview Scheduled",
    description: "Embassy appointment for medical visa",
    date: "2024-01-15",
    time: "10:00 AM",
    status: "urgent",
  },
  {
    id: "3",
    patientName: "Mohammed Al-Farsi",
    patientId: "PAT-003",
    type: "accommodation",
    title: "Hotel Check-in",
    description: "The Oberoi Mumbai - Deluxe Suite",
    date: "2024-01-15",
    time: "02:00 PM",
    status: "upcoming",
  },
  {
    id: "4",
    patientName: "Ahmed Al-Rashid",
    patientId: "PAT-001",
    type: "transport",
    title: "Airport Pickup",
    description: "Mercedes S-Class - Driver: Rajesh Kumar",
    date: "2024-01-15",
    time: "09:00 AM",
    status: "upcoming",
  },
  {
    id: "5",
    patientName: "Fatima Hassan",
    patientId: "PAT-004",
    type: "appointment",
    title: "Hospital Appointment",
    description: "Apollo Hospital - Dr. Sharma Consultation",
    date: "2024-01-16",
    time: "11:00 AM",
    status: "upcoming",
  },
  {
    id: "6",
    patientName: "Omar Abdullah",
    patientId: "PAT-005",
    type: "flight",
    title: "Flight Departure - Qatar QR557",
    description: "Mumbai (BOM) to Doha (DOH)",
    date: "2024-01-17",
    time: "11:45 PM",
    status: "upcoming",
  },
  {
    id: "7",
    patientName: "Sarah Johnson",
    patientId: "PAT-002",
    type: "accommodation",
    title: "Hotel Check-out",
    description: "Taj Lands End - Standard Room",
    date: "2024-01-18",
    time: "12:00 PM",
    status: "upcoming",
  },
];

const quickActions: QuickAction[] = [
  {
    id: "1",
    label: "Book Flight",
    description: "Add new flight booking for a patient",
    icon: <Plane className="h-5 w-5" />,
    href: "/travel/flights",
    variant: "default",
  },
  {
    id: "2",
    label: "Track Visa",
    description: "Update visa application status",
    icon: <FileCheck className="h-5 w-5" />,
    href: "/travel/visa",
    variant: "secondary",
  },
  {
    id: "3",
    label: "Book Hotel",
    description: "Reserve accommodation for patient",
    icon: <Hotel className="h-5 w-5" />,
    href: "/travel/accommodation",
    variant: "secondary",
  },
  {
    id: "4",
    label: "Schedule Transport",
    description: "Arrange local transportation",
    icon: <Car className="h-5 w-5" />,
    href: "/travel/transport",
    variant: "secondary",
  },
  {
    id: "5",
    label: "Create Itinerary",
    description: "Build complete travel plan",
    icon: <Calendar className="h-5 w-5" />,
    href: "/travel/itinerary",
    variant: "outline",
  },
];

const getEventTypeIcon = (type: TimelineEvent["type"]) => {
  switch (type) {
    case "flight":
      return <Plane className="h-4 w-4" />;
    case "visa":
      return <FileCheck className="h-4 w-4" />;
    case "accommodation":
      return <Hotel className="h-4 w-4" />;
    case "transport":
      return <Car className="h-4 w-4" />;
    case "appointment":
      return <Calendar className="h-4 w-4" />;
    default:
      return <Calendar className="h-4 w-4" />;
  }
};

const getEventTypeColor = (type: TimelineEvent["type"]) => {
  switch (type) {
    case "flight":
      return "bg-blue-500";
    case "visa":
      return "bg-purple-500";
    case "accommodation":
      return "bg-green-500";
    case "transport":
      return "bg-orange-500";
    case "appointment":
      return "bg-red-500";
    default:
      return "bg-gray-500";
  }
};

const getStatusBadge = (status: TimelineEvent["status"]) => {
  switch (status) {
    case "upcoming":
      return <Badge variant="secondary">Upcoming</Badge>;
    case "in-progress":
      return <Badge variant="default">In Progress</Badge>;
    case "completed":
      return <Badge variant="success">Completed</Badge>;
    case "urgent":
      return <Badge variant="destructive">Urgent</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

export default function TravelOverview() {
  const [selectedDate] = useState<string>("2024-01-15");

  // Fetch travel data from API
  const { data: travelData, isLoading, isError } = useTravelItems();
  const travelItems = travelData?.data || [];

  const todayEvents = timelineEvents.filter(
    (event) => event.date === selectedDate
  );
  const upcomingEvents = timelineEvents.filter(
    (event) => event.date > selectedDate
  );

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
        <p className="text-red-500">Failed to load travel data</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Travel & Logistics
          </h1>
          <p className="text-muted-foreground">
            Manage flights, visas, accommodations, and transportation for your
            patients
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Booking
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {travelStats.map((stat) => (
          <Card key={stat.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.label}
              </CardTitle>
              <div className="text-muted-foreground">{stat.icon}</div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              {stat.trend && (
                <p
                  className={`text-xs ${
                    stat.trendUp ? "text-green-600" : "text-amber-600"
                  }`}
                >
                  {stat.trend}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Timeline Section */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Travel Timeline</CardTitle>
                  <CardDescription>
                    Upcoming travel activities and events
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm">
                  <Calendar className="mr-2 h-4 w-4" />
                  View Calendar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px] pr-4">
                {/* Today's Events */}
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-2 w-2 rounded-full bg-green-500" />
                    <h3 className="font-semibold">Today - January 15, 2024</h3>
                  </div>
                  <div className="space-y-4">
                    {todayEvents.map((event) => (
                      <div
                        key={event.id}
                        className="flex gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white ${getEventTypeColor(
                            event.type
                          )}`}
                        >
                          {getEventTypeIcon(event.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-medium">{event.title}</p>
                              <p className="text-sm text-muted-foreground">
                                {event.description}
                              </p>
                            </div>
                            {getStatusBadge(event.status)}
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {event.patientName}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {event.time}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upcoming Events */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                    <h3 className="font-semibold">Upcoming</h3>
                  </div>
                  <div className="space-y-4">
                    {upcomingEvents.map((event) => (
                      <div
                        key={event.id}
                        className="flex gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white ${getEventTypeColor(
                            event.type
                          )}`}
                        >
                          {getEventTypeIcon(event.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-medium">{event.title}</p>
                              <p className="text-sm text-muted-foreground">
                                {event.description}
                              </p>
                            </div>
                            {getStatusBadge(event.status)}
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {event.patientName}
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(event.date).toLocaleDateString(
                                "en-US",
                                {
                                  month: "short",
                                  day: "numeric",
                                }
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {event.time}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>
                Common travel management tasks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {quickActions.map((action) => (
                <Button
                  key={action.id}
                  variant={action.variant}
                  className="w-full justify-start h-auto py-3"
                >
                  <div className="flex items-center gap-3">
                    {action.icon}
                    <div className="text-left">
                      <p className="font-medium">{action.label}</p>
                      <p className="text-xs text-muted-foreground font-normal">
                        {action.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="ml-auto h-4 w-4" />
                </Button>
              ))}
            </CardContent>
          </Card>

          {/* Alerts Card */}
          <Card className="border-amber-500/50 bg-amber-500/5">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-amber-500" />
                <CardTitle className="text-base">Attention Required</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 rounded-lg bg-background border">
                <p className="text-sm font-medium">2 Visa Applications Expiring</p>
                <p className="text-xs text-muted-foreground">
                  Action needed within 48 hours
                </p>
              </div>
              <div className="p-3 rounded-lg bg-background border">
                <p className="text-sm font-medium">3 Flight Confirmations Pending</p>
                <p className="text-xs text-muted-foreground">
                  Awaiting airline confirmation
                </p>
              </div>
              <div className="p-3 rounded-lg bg-background border">
                <p className="text-sm font-medium">1 Hotel Booking Issue</p>
                <p className="text-xs text-muted-foreground">
                  Room type unavailable - needs rebooking
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Patient Location Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Current Patient Locations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Mumbai, India</span>
                </div>
                <Badge variant="secondary">8 patients</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Delhi, India</span>
                </div>
                <Badge variant="secondary">5 patients</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Chennai, India</span>
                </div>
                <Badge variant="secondary">3 patients</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">In Transit</span>
                </div>
                <Badge variant="outline">2 patients</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
