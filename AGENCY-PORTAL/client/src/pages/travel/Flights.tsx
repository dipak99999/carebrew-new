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
import { useTravelItems, useCreateTravelItem, useUpdateTravelItem, useCancelTravelItem } from "@/hooks/useTravel";
import { toast } from "sonner";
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
  Plane,
  Search,
  Filter,
  Plus,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  User,
  Luggage,
  CreditCard,
  Edit2,
  Trash2,
  RefreshCw,
  Download,
  MapPin,
} from "lucide-react";

// Types
type FlightStatus = "pending" | "confirmed" | "checked_in" | "completed" | "cancelled";
type BookingClass = "economy" | "premium_economy" | "business" | "first";

interface FlightBooking {
  id: string;
  pnr: string;
  patientId: string;
  patientName: string;
  airline: string;
  airlineCode: string;
  flightNumber: string;
  departureCity: string;
  departureAirport: string;
  departureCode: string;
  arrivalCity: string;
  arrivalAirport: string;
  arrivalCode: string;
  departureDate: string;
  departureTime: string;
  arrivalDate: string;
  arrivalTime: string;
  duration: string;
  status: FlightStatus;
  bookingClass: BookingClass;
  seatNumber?: string;
  baggageAllowance: string;
  price: number;
  currency: string;
  isReturn: boolean;
  returnFlightId?: string;
  specialRequests?: string[];
  mealPreference?: string;
  wheelchairRequired?: boolean;
}

// Mock Data - Realistic Airlines (now for reference only)
const flightBookingsMock: FlightBooking[] = [
  {
    id: "FLT-001",
    pnr: "ABC123",
    patientId: "PAT-001",
    patientName: "Ahmed Al-Rashid",
    airline: "Emirates",
    airlineCode: "EK",
    flightNumber: "EK502",
    departureCity: "Dubai",
    departureAirport: "Dubai International Airport",
    departureCode: "DXB",
    arrivalCity: "Mumbai",
    arrivalAirport: "Chhatrapati Shivaji International Airport",
    arrivalCode: "BOM",
    departureDate: "2024-01-15",
    departureTime: "08:30",
    arrivalDate: "2024-01-15",
    arrivalTime: "13:15",
    duration: "2h 45m",
    status: "confirmed",
    bookingClass: "business",
    seatNumber: "2A",
    baggageAllowance: "40kg",
    price: 2500,
    currency: "USD",
    isReturn: false,
    specialRequests: ["Wheelchair assistance at arrival"],
    mealPreference: "Vegetarian",
    wheelchairRequired: true,
  },
  {
    id: "FLT-002",
    pnr: "DEF456",
    patientId: "PAT-002",
    patientName: "Sarah Johnson",
    airline: "Qatar Airways",
    airlineCode: "QR",
    flightNumber: "QR708",
    departureCity: "New York",
    departureAirport: "John F. Kennedy International Airport",
    departureCode: "JFK",
    arrivalCity: "Doha",
    arrivalAirport: "Hamad International Airport",
    arrivalCode: "DOH",
    departureDate: "2024-01-16",
    departureTime: "22:00",
    arrivalDate: "2024-01-17",
    arrivalTime: "17:30",
    duration: "12h 30m",
    status: "pending",
    bookingClass: "economy",
    baggageAllowance: "30kg",
    price: 1200,
    currency: "USD",
    isReturn: false,
  },
  {
    id: "FLT-003",
    pnr: "DEF457",
    patientId: "PAT-002",
    patientName: "Sarah Johnson",
    airline: "Qatar Airways",
    airlineCode: "QR",
    flightNumber: "QR556",
    departureCity: "Doha",
    departureAirport: "Hamad International Airport",
    departureCode: "DOH",
    arrivalCity: "Mumbai",
    arrivalAirport: "Chhatrapati Shivaji International Airport",
    arrivalCode: "BOM",
    departureDate: "2024-01-17",
    departureTime: "20:15",
    arrivalDate: "2024-01-18",
    arrivalTime: "02:30",
    duration: "4h 15m",
    status: "pending",
    bookingClass: "economy",
    baggageAllowance: "30kg",
    price: 450,
    currency: "USD",
    isReturn: false,
    returnFlightId: "FLT-002",
  },
  {
    id: "FLT-004",
    pnr: "GHI789",
    patientId: "PAT-003",
    patientName: "Mohammed Al-Farsi",
    airline: "Oman Air",
    airlineCode: "WY",
    flightNumber: "WY235",
    departureCity: "Muscat",
    departureAirport: "Muscat International Airport",
    departureCode: "MCT",
    arrivalCity: "Chennai",
    arrivalAirport: "Chennai International Airport",
    arrivalCode: "MAA",
    departureDate: "2024-01-18",
    departureTime: "14:45",
    arrivalDate: "2024-01-18",
    arrivalTime: "20:00",
    duration: "3h 15m",
    status: "checked_in",
    bookingClass: "business",
    seatNumber: "5K",
    baggageAllowance: "40kg",
    price: 1800,
    currency: "USD",
    isReturn: false,
    mealPreference: "Muslim Meal",
  },
  {
    id: "FLT-005",
    pnr: "JKL012",
    patientId: "PAT-004",
    patientName: "Fatima Hassan",
    airline: "Gulf Air",
    airlineCode: "GF",
    flightNumber: "GF130",
    departureCity: "Bahrain",
    departureAirport: "Bahrain International Airport",
    departureCode: "BAH",
    arrivalCity: "Delhi",
    arrivalAirport: "Indira Gandhi International Airport",
    arrivalCode: "DEL",
    departureDate: "2024-01-14",
    departureTime: "02:30",
    arrivalDate: "2024-01-14",
    arrivalTime: "09:15",
    duration: "4h 45m",
    status: "completed",
    bookingClass: "premium_economy",
    seatNumber: "12C",
    baggageAllowance: "35kg",
    price: 950,
    currency: "USD",
    isReturn: false,
  },
  {
    id: "FLT-006",
    pnr: "MNO345",
    patientId: "PAT-005",
    patientName: "Omar Abdullah",
    airline: "Saudi Arabian Airlines",
    airlineCode: "SV",
    flightNumber: "SV752",
    departureCity: "Jeddah",
    departureAirport: "King Abdulaziz International Airport",
    departureCode: "JED",
    arrivalCity: "Mumbai",
    arrivalAirport: "Chhatrapati Shivaji International Airport",
    arrivalCode: "BOM",
    departureDate: "2024-01-19",
    departureTime: "11:00",
    arrivalDate: "2024-01-19",
    arrivalTime: "18:30",
    duration: "4h 30m",
    status: "cancelled",
    bookingClass: "economy",
    baggageAllowance: "30kg",
    price: 600,
    currency: "USD",
    isReturn: false,
  },
  {
    id: "FLT-007",
    pnr: "PQR678",
    patientId: "PAT-006",
    patientName: "Aisha Malik",
    airline: "IndiGo",
    airlineCode: "6E",
    flightNumber: "6E1234",
    departureCity: "Mumbai",
    departureAirport: "Chhatrapati Shivaji International Airport",
    departureCode: "BOM",
    arrivalCity: "Bangalore",
    arrivalAirport: "Kempegowda International Airport",
    arrivalCode: "BLR",
    departureDate: "2024-01-20",
    departureTime: "06:00",
    arrivalDate: "2024-01-20",
    arrivalTime: "07:30",
    duration: "1h 30m",
    status: "confirmed",
    bookingClass: "economy",
    seatNumber: "22A",
    baggageAllowance: "15kg",
    price: 120,
    currency: "USD",
    isReturn: false,
  },
  {
    id: "FLT-008",
    pnr: "STU901",
    patientId: "PAT-007",
    patientName: "Khalid Rahman",
    airline: "Etihad Airways",
    airlineCode: "EY",
    flightNumber: "EY204",
    departureCity: "Abu Dhabi",
    departureAirport: "Abu Dhabi International Airport",
    departureCode: "AUH",
    arrivalCity: "Mumbai",
    arrivalAirport: "Chhatrapati Shivaji International Airport",
    arrivalCode: "BOM",
    departureDate: "2024-01-21",
    departureTime: "09:45",
    arrivalDate: "2024-01-21",
    arrivalTime: "14:30",
    duration: "2h 45m",
    status: "confirmed",
    bookingClass: "first",
    seatNumber: "1A",
    baggageAllowance: "50kg",
    price: 4500,
    currency: "USD",
    isReturn: false,
    specialRequests: ["Medical equipment transport", "Priority boarding"],
    wheelchairRequired: true,
  },
];

const getStatusBadge = (status: FlightStatus) => {
  switch (status) {
    case "pending":
      return <Badge variant="warning">Pending</Badge>;
    case "confirmed":
      return <Badge variant="success">Confirmed</Badge>;
    case "checked_in":
      return <Badge className="bg-blue-500 hover:bg-blue-600">Checked In</Badge>;
    case "completed":
      return <Badge variant="secondary">Completed</Badge>;
    case "cancelled":
      return <Badge variant="destructive">Cancelled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const getClassBadge = (bookingClass: BookingClass) => {
  switch (bookingClass) {
    case "first":
      return <Badge className="bg-purple-500 hover:bg-purple-600">First Class</Badge>;
    case "business":
      return <Badge className="bg-amber-500 hover:bg-amber-600">Business</Badge>;
    case "premium_economy":
      return <Badge variant="secondary">Premium Economy</Badge>;
    case "economy":
      return <Badge variant="outline">Economy</Badge>;
    default:
      return <Badge variant="outline">{bookingClass}</Badge>;
  }
};

const getAirlineLogo = (airlineCode: string) => {
  // In production, these would be actual airline logos
  const colors: Record<string, string> = {
    EK: "bg-red-600",
    QR: "bg-purple-800",
    WY: "bg-teal-600",
    GF: "bg-red-500",
    SV: "bg-green-600",
    "6E": "bg-blue-600",
    EY: "bg-amber-600",
  };
  return colors[airlineCode] || "bg-gray-500";
};

export default function Flights() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<FlightBooking | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // API Integration
  const filters = { type: 'flight', search: searchTerm, status: statusFilter === 'all' ? undefined : statusFilter };
  const { data, isLoading, isError } = useTravelItems(filters);
  const createFlight = useCreateTravelItem();
  const updateFlight = useUpdateTravelItem();
  const cancelFlight = useCancelTravelItem();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError) {
    return <div className="p-8 text-center text-red-500">Failed to load flight bookings</div>;
  }

  const flightBookings = (data?.data || []) as unknown as FlightBooking[];

  const filteredBookings = flightBookings.filter((booking) => {
    const matchesSearch =
      booking.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.pnr.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.flightNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.departureCity.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.arrivalCity.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const upcomingFlights = flightBookings.filter(
    (b) => b.status === "confirmed" || b.status === "checked_in"
  );
  const pendingFlights = flightBookings.filter((b) => b.status === "pending");

  const stats = {
    total: flightBookings.length,
    upcoming: upcomingFlights.length,
    pending: pendingFlights.length,
    completed: flightBookings.filter((b) => b.status === "completed").length,
    cancelled: flightBookings.filter((b) => b.status === "cancelled").length,
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Flight Bookings</h1>
          <p className="text-muted-foreground">
            Manage flight reservations for medical travel patients
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Flight Booking
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Flight Booking</DialogTitle>
              <DialogDescription>
                Enter flight details to create a new booking
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Patient</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select patient" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PAT-001">Ahmed Al-Rashid</SelectItem>
                      <SelectItem value="PAT-002">Sarah Johnson</SelectItem>
                      <SelectItem value="PAT-003">Mohammed Al-Farsi</SelectItem>
                      <SelectItem value="PAT-004">Fatima Hassan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Airline</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select airline" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EK">Emirates</SelectItem>
                      <SelectItem value="QR">Qatar Airways</SelectItem>
                      <SelectItem value="EY">Etihad Airways</SelectItem>
                      <SelectItem value="WY">Oman Air</SelectItem>
                      <SelectItem value="GF">Gulf Air</SelectItem>
                      <SelectItem value="SV">Saudi Arabian Airlines</SelectItem>
                      <SelectItem value="6E">IndiGo</SelectItem>
                      <SelectItem value="AI">Air India</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Flight Number</label>
                  <Input placeholder="e.g., EK502" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">PNR / Booking Reference</label>
                  <Input placeholder="e.g., ABC123" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Departure Airport</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select airport" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DXB">Dubai (DXB)</SelectItem>
                      <SelectItem value="DOH">Doha (DOH)</SelectItem>
                      <SelectItem value="AUH">Abu Dhabi (AUH)</SelectItem>
                      <SelectItem value="BAH">Bahrain (BAH)</SelectItem>
                      <SelectItem value="MCT">Muscat (MCT)</SelectItem>
                      <SelectItem value="JED">Jeddah (JED)</SelectItem>
                      <SelectItem value="RUH">Riyadh (RUH)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Arrival Airport</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select airport" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BOM">Mumbai (BOM)</SelectItem>
                      <SelectItem value="DEL">Delhi (DEL)</SelectItem>
                      <SelectItem value="MAA">Chennai (MAA)</SelectItem>
                      <SelectItem value="BLR">Bangalore (BLR)</SelectItem>
                      <SelectItem value="HYD">Hyderabad (HYD)</SelectItem>
                      <SelectItem value="COK">Kochi (COK)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Departure Date</label>
                  <Input type="date" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Departure Time</label>
                  <Input type="time" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Booking Class</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select class" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="economy">Economy</SelectItem>
                      <SelectItem value="premium_economy">Premium Economy</SelectItem>
                      <SelectItem value="business">Business</SelectItem>
                      <SelectItem value="first">First Class</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Price (USD)</label>
                  <Input type="number" placeholder="0.00" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Special Requests</label>
                <Input placeholder="Wheelchair assistance, medical equipment, etc." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                disabled={createFlight.isPending}
                onClick={() => setIsAddDialogOpen(false)}
              >
                {createFlight.isPending ? 'Adding...' : 'Add Booking'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Bookings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Upcoming Flights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.upcoming}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Confirmation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.completed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Cancelled
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.cancelled}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for View Mode */}
      <Tabs defaultValue="list" className="w-full">
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="list">List View</TabsTrigger>
            <TabsTrigger value="cards">Card View</TabsTrigger>
          </TabsList>

          {/* Filters */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 min-w-[250px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name, PNR, flight..."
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
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="checked_in">Checked In</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* List View */}
        <TabsContent value="list" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Flight Bookings</CardTitle>
              <CardDescription>
                {filteredBookings.length} booking(s) found
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Flight</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>PNR</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded text-white text-xs font-bold ${getAirlineLogo(
                              booking.airlineCode
                            )}`}
                          >
                            {booking.airlineCode}
                          </div>
                          <div>
                            <p className="font-medium">{booking.airline}</p>
                            <p className="text-xs text-muted-foreground">
                              {booking.flightNumber}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{booking.patientName}</p>
                          <p className="text-xs text-muted-foreground">
                            {booking.patientId}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{booking.departureCode}</span>
                          <ArrowRight className="h-3 w-3 text-muted-foreground" />
                          <span className="font-medium">{booking.arrivalCode}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {booking.duration}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {new Date(booking.departureDate).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {booking.departureTime}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{getClassBadge(booking.bookingClass)}</TableCell>
                      <TableCell>
                        <code className="rounded bg-muted px-2 py-1 text-sm">
                          {booking.pnr}
                        </code>
                      </TableCell>
                      <TableCell>{getStatusBadge(booking.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedFlight(booking);
                              setIsDetailsOpen(true);
                            }}
                          >
                            View
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Card View */}
        <TabsContent value="cards" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredBookings.map((booking) => (
              <Card
                key={booking.id}
                className={`cursor-pointer hover:shadow-md transition-shadow ${
                  booking.status === "cancelled" ? "opacity-60" : ""
                }`}
                onClick={() => {
                  setSelectedFlight(booking);
                  setIsDetailsOpen(true);
                }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded text-white text-sm font-bold ${getAirlineLogo(
                          booking.airlineCode
                        )}`}
                      >
                        {booking.airlineCode}
                      </div>
                      <div>
                        <CardTitle className="text-base">{booking.airline}</CardTitle>
                        <CardDescription>{booking.flightNumber}</CardDescription>
                      </div>
                    </div>
                    {getStatusBadge(booking.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Route */}
                  <div className="flex items-center justify-between">
                    <div className="text-center">
                      <p className="text-2xl font-bold">{booking.departureCode}</p>
                      <p className="text-xs text-muted-foreground">
                        {booking.departureCity}
                      </p>
                      <p className="text-sm font-medium">{booking.departureTime}</p>
                    </div>
                    <div className="flex-1 px-4">
                      <div className="flex items-center">
                        <div className="h-2 w-2 rounded-full bg-primary" />
                        <div className="h-px flex-1 bg-border" />
                        <Plane className="h-4 w-4 text-muted-foreground mx-2" />
                        <div className="h-px flex-1 bg-border" />
                        <div className="h-2 w-2 rounded-full bg-primary" />
                      </div>
                      <p className="text-center text-xs text-muted-foreground mt-1">
                        {booking.duration}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold">{booking.arrivalCode}</p>
                      <p className="text-xs text-muted-foreground">
                        {booking.arrivalCity}
                      </p>
                      <p className="text-sm font-medium">{booking.arrivalTime}</p>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{booking.patientName}</span>
                    </div>
                    <code className="rounded bg-muted px-2 py-1 text-xs">
                      {booking.pnr}
                    </code>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">
                        {new Date(booking.departureDate).toLocaleDateString()}
                      </span>
                    </div>
                    {getClassBadge(booking.bookingClass)}
                  </div>
                  {booking.wheelchairRequired && (
                    <div className="flex items-center gap-2 text-amber-600">
                      <AlertCircle className="h-4 w-4" />
                      <span className="text-xs">Wheelchair assistance required</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Flight Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Flight Details</DialogTitle>
            <DialogDescription>
              {selectedFlight?.flightNumber} - {selectedFlight?.pnr}
            </DialogDescription>
          </DialogHeader>
          {selectedFlight && (
            <div className="space-y-6">
              {/* Flight Card */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-6">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded text-white font-bold ${getAirlineLogo(
                        selectedFlight.airlineCode
                      )}`}
                    >
                      {selectedFlight.airlineCode}
                    </div>
                    <div>
                      <p className="font-semibold text-lg">{selectedFlight.airline}</p>
                      <p className="text-muted-foreground">
                        Flight {selectedFlight.flightNumber}
                      </p>
                    </div>
                    <div className="ml-auto">{getStatusBadge(selectedFlight.status)}</div>
                  </div>

                  <div className="flex items-center justify-between mb-6">
                    <div className="text-center">
                      <p className="text-3xl font-bold">{selectedFlight.departureCode}</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedFlight.departureCity}
                      </p>
                      <p className="text-lg font-semibold mt-1">
                        {selectedFlight.departureTime}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(selectedFlight.departureDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex-1 px-8">
                      <div className="flex items-center">
                        <div className="h-3 w-3 rounded-full bg-primary" />
                        <div className="h-px flex-1 bg-border" />
                        <div className="px-4">
                          <Plane className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div className="h-px flex-1 bg-border" />
                        <div className="h-3 w-3 rounded-full bg-primary" />
                      </div>
                      <p className="text-center text-sm text-muted-foreground mt-2">
                        {selectedFlight.duration}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold">{selectedFlight.arrivalCode}</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedFlight.arrivalCity}
                      </p>
                      <p className="text-lg font-semibold mt-1">
                        {selectedFlight.arrivalTime}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(selectedFlight.arrivalDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Passenger:</span>
                        <span className="font-medium">{selectedFlight.patientName}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">PNR:</span>
                        <code className="rounded bg-muted px-2 py-0.5">
                          {selectedFlight.pnr}
                        </code>
                      </div>
                      {selectedFlight.seatNumber && (
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Seat:</span>
                          <span className="font-medium">{selectedFlight.seatNumber}</span>
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Luggage className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">Baggage:</span>
                        <span className="font-medium">
                          {selectedFlight.baggageAllowance}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground">Class:</span>
                        {getClassBadge(selectedFlight.bookingClass)}
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground">Price:</span>
                        <span className="font-medium">
                          ${selectedFlight.price.toLocaleString()} {selectedFlight.currency}
                        </span>
                      </div>
                    </div>
                  </div>

                  {selectedFlight.specialRequests &&
                    selectedFlight.specialRequests.length > 0 && (
                      <div className="mt-4 pt-4 border-t">
                        <p className="text-sm font-medium mb-2">Special Requests:</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedFlight.specialRequests.map((req, index) => (
                            <Badge key={index} variant="outline">
                              {req}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                  {selectedFlight.mealPreference && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm">
                        <span className="text-muted-foreground">Meal Preference:</span>{" "}
                        <span className="font-medium">{selectedFlight.mealPreference}</span>
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
          <DialogFooter className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Download Ticket
              </Button>
              <Button variant="outline" size="sm">
                <RefreshCw className="mr-2 h-4 w-4" />
                Check Status
              </Button>
            </div>
            <div className="flex items-center gap-2">
              {selectedFlight?.status !== "cancelled" &&
                selectedFlight?.status !== "completed" && (
                  <>
                    <Button variant="outline">
                      <Edit2 className="mr-2 h-4 w-4" />
                      Modify
                    </Button>
                    <Button
                      variant="destructive"
                      disabled={cancelFlight.isPending}
                      onClick={async () => {
                        if (selectedFlight?.id) {
                          try {
                            await cancelFlight.mutateAsync(selectedFlight.id);
                            setIsDetailsOpen(false);
                          } catch (error) {
                            // Error handled by mutation
                          }
                        }
                      }}
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      {cancelFlight.isPending ? 'Cancelling...' : 'Cancel Flight'}
                    </Button>
                  </>
                )}
              <Button onClick={() => setIsDetailsOpen(false)}>Close</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
