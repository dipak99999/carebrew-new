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
import { useTravelItems, useCreateTravelItem, useUpdateTravelItem } from "@/hooks/useTravel";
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
  Hotel,
  Search,
  Filter,
  Plus,
  Calendar,
  MapPin,
  Star,
  Wifi,
  Car,
  UtensilsCrossed,
  Phone,
  Mail,
  User,
  CreditCard,
  Edit2,
  Eye,
  CheckCircle2,
  Clock,
  XCircle,
  Building2,
  Bed,
  Users,
  DollarSign,
  Stethoscope,
} from "lucide-react";

// Types
type BookingStatus = "pending" | "confirmed" | "checked_in" | "checked_out" | "cancelled";
type RoomType = "standard" | "deluxe" | "suite" | "executive_suite" | "presidential_suite";

interface Amenity {
  id: string;
  name: string;
  icon: string;
  available: boolean;
}

interface AccommodationBooking {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  hotelName: string;
  hotelAddress: string;
  hotelCity: string;
  hotelRating: number;
  hotelPhone: string;
  roomType: RoomType;
  roomNumber?: string;
  checkInDate: string;
  checkOutDate: string;
  numberOfNights: number;
  numberOfGuests: number;
  status: BookingStatus;
  confirmationNumber?: string;
  pricePerNight: number;
  totalPrice: number;
  currency: string;
  nearHospital: boolean;
  hospitalName?: string;
  hospitalDistance?: string;
  amenities: Amenity[];
  specialRequests?: string[];
  mealPlan?: string;
  notes?: string;
}

// Mock Data - Realistic Hotels (now for reference only)
const accommodationBookingsMock: AccommodationBooking[] = [
  {
    id: "ACC-001",
    patientId: "PAT-001",
    patientName: "Ahmed Al-Rashid",
    patientPhone: "+971 50 123 4567",
    patientEmail: "ahmed.rashid@email.com",
    hotelName: "The Oberoi Mumbai",
    hotelAddress: "Nariman Point, Mumbai 400021",
    hotelCity: "Mumbai",
    hotelRating: 5,
    hotelPhone: "+91 22 6632 5757",
    roomType: "executive_suite",
    roomNumber: "1205",
    checkInDate: "2024-01-15",
    checkOutDate: "2024-01-25",
    numberOfNights: 10,
    numberOfGuests: 2,
    status: "confirmed",
    confirmationNumber: "OBM-789456",
    pricePerNight: 450,
    totalPrice: 4500,
    currency: "USD",
    nearHospital: true,
    hospitalName: "Breach Candy Hospital",
    hospitalDistance: "2.5 km",
    amenities: [
      { id: "1", name: "Free WiFi", icon: "wifi", available: true },
      { id: "2", name: "Airport Transfer", icon: "car", available: true },
      { id: "3", name: "24/7 Room Service", icon: "food", available: true },
      { id: "4", name: "Wheelchair Access", icon: "accessibility", available: true },
      { id: "5", name: "Medical Assistance", icon: "medical", available: true },
    ],
    specialRequests: ["Ground floor room preferred", "Extra pillows", "Daily housekeeping twice"],
    mealPlan: "Breakfast Included",
  },
  {
    id: "ACC-002",
    patientId: "PAT-002",
    patientName: "Sarah Johnson",
    patientPhone: "+1 555 234 5678",
    patientEmail: "sarah.johnson@email.com",
    hotelName: "Taj Lands End",
    hotelAddress: "Bandstand, Bandra West, Mumbai 400050",
    hotelCity: "Mumbai",
    hotelRating: 5,
    hotelPhone: "+91 22 6668 1234",
    roomType: "deluxe",
    checkInDate: "2024-01-18",
    checkOutDate: "2024-01-28",
    numberOfNights: 10,
    numberOfGuests: 1,
    status: "pending",
    pricePerNight: 280,
    totalPrice: 2800,
    currency: "USD",
    nearHospital: true,
    hospitalName: "Lilavati Hospital",
    hospitalDistance: "3.2 km",
    amenities: [
      { id: "1", name: "Free WiFi", icon: "wifi", available: true },
      { id: "2", name: "Airport Transfer", icon: "car", available: true },
      { id: "3", name: "24/7 Room Service", icon: "food", available: true },
      { id: "4", name: "Wheelchair Access", icon: "accessibility", available: true },
    ],
    mealPlan: "Half Board",
  },
  {
    id: "ACC-003",
    patientId: "PAT-003",
    patientName: "Mohammed Al-Farsi",
    patientPhone: "+968 9123 4567",
    patientEmail: "m.alfarsi@email.com",
    hotelName: "ITC Grand Chola",
    hotelAddress: "63, Mount Road, Chennai 600032",
    hotelCity: "Chennai",
    hotelRating: 5,
    hotelPhone: "+91 44 2220 0000",
    roomType: "suite",
    roomNumber: "803",
    checkInDate: "2024-01-18",
    checkOutDate: "2024-02-02",
    numberOfNights: 15,
    numberOfGuests: 3,
    status: "checked_in",
    confirmationNumber: "ITC-456123",
    pricePerNight: 350,
    totalPrice: 5250,
    currency: "USD",
    nearHospital: true,
    hospitalName: "Apollo Hospital Chennai",
    hospitalDistance: "1.8 km",
    amenities: [
      { id: "1", name: "Free WiFi", icon: "wifi", available: true },
      { id: "2", name: "Airport Transfer", icon: "car", available: true },
      { id: "3", name: "24/7 Room Service", icon: "food", available: true },
      { id: "4", name: "Wheelchair Access", icon: "accessibility", available: true },
      { id: "5", name: "Medical Assistance", icon: "medical", available: true },
      { id: "6", name: "In-room Dining", icon: "food", available: true },
    ],
    specialRequests: ["Connecting rooms for family", "Halal food options", "Prayer mat in room"],
    mealPlan: "Full Board",
  },
  {
    id: "ACC-004",
    patientId: "PAT-004",
    patientName: "Fatima Hassan",
    patientPhone: "+973 3456 7890",
    patientEmail: "fatima.h@email.com",
    hotelName: "The Leela Palace",
    hotelAddress: "Diplomatic Enclave, New Delhi 110023",
    hotelCity: "New Delhi",
    hotelRating: 5,
    hotelPhone: "+91 11 3933 1234",
    roomType: "deluxe",
    roomNumber: "512",
    checkInDate: "2024-01-14",
    checkOutDate: "2024-01-20",
    numberOfNights: 6,
    numberOfGuests: 2,
    status: "checked_out",
    confirmationNumber: "LLP-321654",
    pricePerNight: 380,
    totalPrice: 2280,
    currency: "USD",
    nearHospital: true,
    hospitalName: "Fortis Escorts Heart Institute",
    hospitalDistance: "4.5 km",
    amenities: [
      { id: "1", name: "Free WiFi", icon: "wifi", available: true },
      { id: "2", name: "Airport Transfer", icon: "car", available: true },
      { id: "3", name: "24/7 Room Service", icon: "food", available: true },
    ],
    mealPlan: "Breakfast Included",
  },
  {
    id: "ACC-005",
    patientId: "PAT-005",
    patientName: "Omar Abdullah",
    patientPhone: "+966 50 567 8901",
    patientEmail: "omar.a@email.com",
    hotelName: "JW Marriott Mumbai Sahar",
    hotelAddress: "Chhatrapati Shivaji International Airport, Mumbai 400099",
    hotelCity: "Mumbai",
    hotelRating: 5,
    hotelPhone: "+91 22 6882 8888",
    roomType: "standard",
    checkInDate: "2024-01-19",
    checkOutDate: "2024-01-21",
    numberOfNights: 2,
    numberOfGuests: 1,
    status: "cancelled",
    pricePerNight: 200,
    totalPrice: 400,
    currency: "USD",
    nearHospital: false,
    amenities: [
      { id: "1", name: "Free WiFi", icon: "wifi", available: true },
      { id: "2", name: "Airport Transfer", icon: "car", available: true },
    ],
    notes: "Cancelled due to visa rejection",
  },
  {
    id: "ACC-006",
    patientId: "PAT-006",
    patientName: "Aisha Malik",
    patientPhone: "+974 5567 8901",
    patientEmail: "aisha.malik@email.com",
    hotelName: "Trident Nariman Point",
    hotelAddress: "Nariman Point, Mumbai 400021",
    hotelCity: "Mumbai",
    hotelRating: 5,
    hotelPhone: "+91 22 6632 4343",
    roomType: "deluxe",
    checkInDate: "2024-01-20",
    checkOutDate: "2024-01-30",
    numberOfNights: 10,
    numberOfGuests: 2,
    status: "confirmed",
    confirmationNumber: "TRD-987321",
    pricePerNight: 250,
    totalPrice: 2500,
    currency: "USD",
    nearHospital: true,
    hospitalName: "Jaslok Hospital",
    hospitalDistance: "1.2 km",
    amenities: [
      { id: "1", name: "Free WiFi", icon: "wifi", available: true },
      { id: "2", name: "Airport Transfer", icon: "car", available: true },
      { id: "3", name: "24/7 Room Service", icon: "food", available: true },
      { id: "4", name: "Wheelchair Access", icon: "accessibility", available: true },
    ],
    specialRequests: ["Quiet room away from elevator", "Hypoallergenic bedding"],
    mealPlan: "Breakfast Included",
  },
  {
    id: "ACC-007",
    patientId: "PAT-007",
    patientName: "Khalid Rahman",
    patientPhone: "+971 55 789 0123",
    patientEmail: "khalid.r@email.com",
    hotelName: "The Taj Mahal Palace",
    hotelAddress: "Apollo Bunder, Mumbai 400001",
    hotelCity: "Mumbai",
    hotelRating: 5,
    hotelPhone: "+91 22 6665 3366",
    roomType: "presidential_suite",
    checkInDate: "2024-01-21",
    checkOutDate: "2024-02-05",
    numberOfNights: 15,
    numberOfGuests: 4,
    status: "confirmed",
    confirmationNumber: "TAJ-159753",
    pricePerNight: 1200,
    totalPrice: 18000,
    currency: "USD",
    nearHospital: true,
    hospitalName: "Kokilaben Hospital",
    hospitalDistance: "8 km",
    amenities: [
      { id: "1", name: "Free WiFi", icon: "wifi", available: true },
      { id: "2", name: "Airport Transfer", icon: "car", available: true },
      { id: "3", name: "24/7 Room Service", icon: "food", available: true },
      { id: "4", name: "Wheelchair Access", icon: "accessibility", available: true },
      { id: "5", name: "Medical Assistance", icon: "medical", available: true },
      { id: "6", name: "Butler Service", icon: "concierge", available: true },
      { id: "7", name: "Private Dining", icon: "food", available: true },
    ],
    specialRequests: ["24/7 nurse on standby", "Medical equipment in room", "Private elevator access"],
    mealPlan: "All Inclusive",
  },
];

const getStatusBadge = (status: BookingStatus) => {
  switch (status) {
    case "pending":
      return <Badge variant="warning">Pending</Badge>;
    case "confirmed":
      return <Badge variant="success">Confirmed</Badge>;
    case "checked_in":
      return <Badge className="bg-blue-500 hover:bg-blue-600">Checked In</Badge>;
    case "checked_out":
      return <Badge variant="secondary">Checked Out</Badge>;
    case "cancelled":
      return <Badge variant="destructive">Cancelled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const getRoomTypeBadge = (roomType: RoomType) => {
  switch (roomType) {
    case "presidential_suite":
      return <Badge className="bg-purple-500 hover:bg-purple-600">Presidential Suite</Badge>;
    case "executive_suite":
      return <Badge className="bg-amber-500 hover:bg-amber-600">Executive Suite</Badge>;
    case "suite":
      return <Badge className="bg-blue-500 hover:bg-blue-600">Suite</Badge>;
    case "deluxe":
      return <Badge variant="secondary">Deluxe</Badge>;
    case "standard":
      return <Badge variant="outline">Standard</Badge>;
    default:
      return <Badge variant="outline">{roomType}</Badge>;
  }
};

const getStarRating = (rating: number) => {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: rating }).map((_, i) => (
        <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
      ))}
    </div>
  );
};

export default function Accommodation() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<AccommodationBooking | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // API Integration
  const filters = { type: 'accommodation', search: searchTerm, status: statusFilter === 'all' ? undefined : statusFilter };
  const { data, isLoading, isError } = useTravelItems(filters);
  const createAccommodation = useCreateTravelItem();
  const updateAccommodation = useUpdateTravelItem();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError) {
    return <div className="p-8 text-center text-red-500">Failed to load accommodation bookings</div>;
  }

  const accommodationBookings = (data?.data || []) as unknown as AccommodationBooking[];

  const filteredBookings = accommodationBookings.filter((booking) => {
    const matchesSearch =
      booking.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.hotelName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.confirmationNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    const matchesCity = cityFilter === "all" || booking.hotelCity === cityFilter;
    return matchesSearch && matchesStatus && matchesCity;
  });

  const cities = [...new Set(accommodationBookings.map((b) => b.hotelCity))];

  const stats = {
    total: accommodationBookings.length,
    active: accommodationBookings.filter((b) => b.status === "checked_in").length,
    upcoming: accommodationBookings.filter((b) => b.status === "confirmed" || b.status === "pending").length,
    totalCost: accommodationBookings
      .filter((b) => b.status !== "cancelled")
      .reduce((sum, b) => sum + b.totalPrice, 0),
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Accommodation</h1>
          <p className="text-muted-foreground">
            Manage hotel and stay arrangements for patients
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Book Accommodation
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Book New Accommodation</DialogTitle>
              <DialogDescription>
                Enter hotel booking details for a patient
              </DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[60vh]">
              <div className="grid gap-4 py-4 pr-4">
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
                    <label className="text-sm font-medium">Number of Guests</label>
                    <Input type="number" min="1" defaultValue="1" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Hotel Name</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select hotel" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="oberoi">The Oberoi Mumbai</SelectItem>
                      <SelectItem value="taj-lands">Taj Lands End</SelectItem>
                      <SelectItem value="taj-palace">The Taj Mahal Palace</SelectItem>
                      <SelectItem value="trident">Trident Nariman Point</SelectItem>
                      <SelectItem value="itc">ITC Grand Chola</SelectItem>
                      <SelectItem value="leela">The Leela Palace</SelectItem>
                      <SelectItem value="jw-marriott">JW Marriott Mumbai</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Check-in Date</label>
                    <Input type="date" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Check-out Date</label>
                    <Input type="date" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Room Type</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select room type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standard Room</SelectItem>
                        <SelectItem value="deluxe">Deluxe Room</SelectItem>
                        <SelectItem value="suite">Suite</SelectItem>
                        <SelectItem value="executive_suite">Executive Suite</SelectItem>
                        <SelectItem value="presidential_suite">Presidential Suite</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Meal Plan</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select meal plan" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="room_only">Room Only</SelectItem>
                        <SelectItem value="breakfast">Breakfast Included</SelectItem>
                        <SelectItem value="half_board">Half Board</SelectItem>
                        <SelectItem value="full_board">Full Board</SelectItem>
                        <SelectItem value="all_inclusive">All Inclusive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nearby Hospital (Optional)</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select hospital if applicable" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="breach-candy">Breach Candy Hospital</SelectItem>
                      <SelectItem value="jaslok">Jaslok Hospital</SelectItem>
                      <SelectItem value="lilavati">Lilavati Hospital</SelectItem>
                      <SelectItem value="kokilaben">Kokilaben Hospital</SelectItem>
                      <SelectItem value="apollo-mumbai">Apollo Hospital Mumbai</SelectItem>
                      <SelectItem value="apollo-chennai">Apollo Hospital Chennai</SelectItem>
                      <SelectItem value="fortis">Fortis Hospital</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Special Requests</label>
                  <Input placeholder="e.g., Ground floor, wheelchair access, halal food..." />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Price per Night (USD)</label>
                    <Input type="number" placeholder="0.00" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Confirmation Number</label>
                    <Input placeholder="Hotel confirmation #" />
                  </div>
                </div>
              </div>
            </ScrollArea>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                disabled={createAccommodation.isPending}
                onClick={() => setIsAddDialogOpen(false)}
              >
                {createAccommodation.isPending ? 'Booking...' : 'Book Accommodation'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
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
              Currently Checked In
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Upcoming Bookings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.upcoming}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Cost
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalCost.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by patient, hotel, or confirmation..."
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
            <SelectItem value="checked_out">Checked Out</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={cityFilter} onValueChange={setCityFilter}>
          <SelectTrigger className="w-[150px]">
            <MapPin className="mr-2 h-4 w-4" />
            <SelectValue placeholder="City" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Cities</SelectItem>
            {cities.map((city) => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tabs for View Mode */}
      <Tabs defaultValue="cards" className="w-full">
        <TabsList>
          <TabsTrigger value="cards">Card View</TabsTrigger>
          <TabsTrigger value="list">List View</TabsTrigger>
        </TabsList>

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
                  setSelectedBooking(booking);
                  setIsDetailsOpen(true);
                }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Hotel className="h-4 w-4 text-muted-foreground" />
                        <CardTitle className="text-base">{booking.hotelName}</CardTitle>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStarRating(booking.hotelRating)}
                        <span className="text-xs text-muted-foreground">
                          {booking.hotelCity}
                        </span>
                      </div>
                    </div>
                    {getStatusBadge(booking.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Patient */}
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{booking.patientName}</span>
                  </div>

                  {/* Dates */}
                  <div className="flex items-center justify-between text-sm">
                    <div>
                      <p className="text-muted-foreground">Check-in</p>
                      <p className="font-medium">
                        {new Date(booking.checkInDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-muted-foreground">{booking.numberOfNights} nights</p>
                    </div>
                    <div className="text-right">
                      <p className="text-muted-foreground">Check-out</p>
                      <p className="font-medium">
                        {new Date(booking.checkOutDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Room Type & Guests */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bed className="h-4 w-4 text-muted-foreground" />
                      {getRoomTypeBadge(booking.roomType)}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      {booking.numberOfGuests} guest(s)
                    </div>
                  </div>

                  {/* Near Hospital */}
                  {booking.nearHospital && (
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-green-50 dark:bg-green-950">
                      <Stethoscope className="h-4 w-4 text-green-600" />
                      <span className="text-xs text-green-700 dark:text-green-400">
                        Near {booking.hospitalName} ({booking.hospitalDistance})
                      </span>
                    </div>
                  )}

                  {/* Price */}
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="text-sm text-muted-foreground">
                      ${booking.pricePerNight}/night
                    </div>
                    <div className="text-lg font-bold">
                      ${booking.totalPrice.toLocaleString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* List View */}
        <TabsContent value="list" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Accommodation Bookings</CardTitle>
              <CardDescription>
                {filteredBookings.length} booking(s) found
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Hotel</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Room Type</TableHead>
                    <TableHead>Check-in</TableHead>
                    <TableHead>Check-out</TableHead>
                    <TableHead>Nights</TableHead>
                    <TableHead>Near Hospital</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{booking.hotelName}</p>
                          <div className="flex items-center gap-1">
                            {getStarRating(booking.hotelRating)}
                            <span className="text-xs text-muted-foreground ml-1">
                              {booking.hotelCity}
                            </span>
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
                      <TableCell>{getRoomTypeBadge(booking.roomType)}</TableCell>
                      <TableCell>
                        {new Date(booking.checkInDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {new Date(booking.checkOutDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{booking.numberOfNights}</TableCell>
                      <TableCell>
                        {booking.nearHospital ? (
                          <div className="flex items-center gap-1">
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                            <span className="text-xs">{booking.hospitalDistance}</span>
                          </div>
                        ) : (
                          <XCircle className="h-4 w-4 text-muted-foreground" />
                        )}
                      </TableCell>
                      <TableCell className="font-medium">
                        ${booking.totalPrice.toLocaleString()}
                      </TableCell>
                      <TableCell>{getStatusBadge(booking.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedBooking(booking);
                              setIsDetailsOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4" />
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
      </Tabs>

      {/* Booking Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Booking Details</DialogTitle>
            <DialogDescription>
              {selectedBooking?.hotelName} - {selectedBooking?.confirmationNumber || "Pending"}
            </DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-6">
                {/* Hotel Info */}
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Hotel className="h-5 w-5" />
                          {selectedBooking.hotelName}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          {getStarRating(selectedBooking.hotelRating)}
                          <span>{selectedBooking.hotelCity}</span>
                        </CardDescription>
                      </div>
                      {getStatusBadge(selectedBooking.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      {selectedBooking.hotelAddress}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      {selectedBooking.hotelPhone}
                    </div>
                    {selectedBooking.confirmationNumber && (
                      <div className="flex items-center gap-2 text-sm">
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                        Confirmation: <code className="bg-muted px-2 py-0.5 rounded">{selectedBooking.confirmationNumber}</code>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Stay Details */}
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Stay Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Check-in</span>
                        <span className="font-medium">
                          {new Date(selectedBooking.checkInDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Check-out</span>
                        <span className="font-medium">
                          {new Date(selectedBooking.checkOutDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Duration</span>
                        <span className="font-medium">{selectedBooking.numberOfNights} nights</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Room Type</span>
                        {getRoomTypeBadge(selectedBooking.roomType)}
                      </div>
                      {selectedBooking.roomNumber && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Room Number</span>
                          <span className="font-medium">{selectedBooking.roomNumber}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Guests</span>
                        <span className="font-medium">{selectedBooking.numberOfGuests}</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Guest Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        {selectedBooking.patientName}
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        {selectedBooking.patientPhone}
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        {selectedBooking.patientEmail}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Hospital Proximity */}
                {selectedBooking.nearHospital && (
                  <Card className="border-green-200 bg-green-50/50 dark:border-green-900 dark:bg-green-950/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Stethoscope className="h-4 w-4 text-green-600" />
                        Nearby Hospital
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">
                        <span className="font-medium">{selectedBooking.hospitalName}</span>
                        {" - "}
                        <span className="text-muted-foreground">
                          {selectedBooking.hospitalDistance} from hotel
                        </span>
                      </p>
                    </CardContent>
                  </Card>
                )}

                {/* Amenities */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Amenities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {selectedBooking.amenities.map((amenity) => (
                        <Badge key={amenity.id} variant="secondary" className="flex items-center gap-1">
                          {amenity.name === "Free WiFi" && <Wifi className="h-3 w-3" />}
                          {amenity.name === "Airport Transfer" && <Car className="h-3 w-3" />}
                          {amenity.name.includes("Room Service") && <UtensilsCrossed className="h-3 w-3" />}
                          {amenity.name.includes("Dining") && <UtensilsCrossed className="h-3 w-3" />}
                          {amenity.name}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Special Requests */}
                {selectedBooking.specialRequests && selectedBooking.specialRequests.length > 0 && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Special Requests</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        {selectedBooking.specialRequests.map((request, index) => (
                          <li key={index}>{request}</li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}

                {/* Cost Summary */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      Cost Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Room Rate ({selectedBooking.numberOfNights} nights x ${selectedBooking.pricePerNight})
                      </span>
                      <span>${selectedBooking.totalPrice.toLocaleString()}</span>
                    </div>
                    {selectedBooking.mealPlan && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Meal Plan</span>
                        <span>{selectedBooking.mealPlan}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t font-medium">
                      <span>Total</span>
                      <span className="text-lg">${selectedBooking.totalPrice.toLocaleString()} {selectedBooking.currency}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Notes */}
                {selectedBooking.notes && (
                  <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{selectedBooking.notes}</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </ScrollArea>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
            {selectedBooking?.status !== "cancelled" &&
              selectedBooking?.status !== "checked_out" && (
                <Button>
                  <Edit2 className="mr-2 h-4 w-4" />
                  Modify Booking
                </Button>
              )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
