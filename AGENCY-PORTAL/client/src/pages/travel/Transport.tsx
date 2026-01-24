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
  Car,
  Search,
  Filter,
  Plus,
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Navigation,
  Plane,
  Building2,
  Hotel,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye,
  Edit2,
  Trash2,
} from "lucide-react";

// Types
type TransportStatus = "scheduled" | "in_progress" | "completed" | "cancelled" | "delayed";
type TransportType = "airport_pickup" | "airport_drop" | "hospital_transfer" | "hotel_transfer" | "city_tour" | "emergency";
type VehicleType = "sedan" | "suv" | "luxury_sedan" | "van" | "ambulance" | "wheelchair_accessible";

interface Driver {
  id: string;
  name: string;
  phone: string;
  photo?: string;
  rating: number;
  vehicleNumber: string;
  vehicleType: VehicleType;
  vehicleModel: string;
  languages: string[];
}

interface TransportBooking {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  type: TransportType;
  status: TransportStatus;
  driver: Driver;
  pickupLocation: string;
  pickupAddress: string;
  dropLocation: string;
  dropAddress: string;
  scheduledDate: string;
  scheduledTime: string;
  estimatedDuration: string;
  actualPickupTime?: string;
  actualDropTime?: string;
  distance?: string;
  price: number;
  currency: string;
  specialInstructions?: string;
  wheelchairRequired: boolean;
  medicalEquipment?: string[];
  flightDetails?: {
    flightNumber: string;
    terminal: string;
    arrivalTime: string;
  };
}

// Mock Data - Drivers
const drivers: Driver[] = [
  {
    id: "DRV-001",
    name: "Rajesh Kumar",
    phone: "+91 98765 43210",
    rating: 4.9,
    vehicleNumber: "MH 01 AB 1234",
    vehicleType: "luxury_sedan",
    vehicleModel: "Mercedes S-Class",
    languages: ["English", "Hindi", "Arabic"],
  },
  {
    id: "DRV-002",
    name: "Amit Sharma",
    phone: "+91 98765 43211",
    rating: 4.8,
    vehicleNumber: "MH 01 CD 5678",
    vehicleType: "suv",
    vehicleModel: "Toyota Fortuner",
    languages: ["English", "Hindi"],
  },
  {
    id: "DRV-003",
    name: "Mohammed Ismail",
    phone: "+91 98765 43212",
    rating: 4.7,
    vehicleNumber: "MH 01 EF 9012",
    vehicleType: "sedan",
    vehicleModel: "Honda City",
    languages: ["English", "Hindi", "Arabic", "Urdu"],
  },
  {
    id: "DRV-004",
    name: "Pradeep Singh",
    phone: "+91 98765 43213",
    rating: 4.9,
    vehicleNumber: "MH 01 GH 3456",
    vehicleType: "wheelchair_accessible",
    vehicleModel: "Toyota Hiace (Modified)",
    languages: ["English", "Hindi"],
  },
  {
    id: "DRV-005",
    name: "Suresh Nair",
    phone: "+91 98765 43214",
    rating: 4.6,
    vehicleNumber: "MH 01 IJ 7890",
    vehicleType: "van",
    vehicleModel: "Toyota Innova Crysta",
    languages: ["English", "Hindi", "Malayalam"],
  },
];

// Mock Data - Transport Bookings (now for reference only)
const transportBookingsMock: TransportBooking[] = [
  {
    id: "TRN-001",
    patientId: "PAT-001",
    patientName: "Ahmed Al-Rashid",
    patientPhone: "+971 50 123 4567",
    type: "airport_pickup",
    status: "scheduled",
    driver: drivers[0],
    pickupLocation: "Mumbai Airport T2",
    pickupAddress: "Chhatrapati Shivaji International Airport, Terminal 2, Mumbai",
    dropLocation: "The Oberoi Mumbai",
    dropAddress: "Nariman Point, Mumbai 400021",
    scheduledDate: "2024-01-15",
    scheduledTime: "09:00",
    estimatedDuration: "45 mins",
    distance: "28 km",
    price: 75,
    currency: "USD",
    specialInstructions: "Patient requires wheelchair assistance",
    wheelchairRequired: true,
    flightDetails: {
      flightNumber: "EK502",
      terminal: "Terminal 2",
      arrivalTime: "08:30",
    },
  },
  {
    id: "TRN-002",
    patientId: "PAT-001",
    patientName: "Ahmed Al-Rashid",
    patientPhone: "+971 50 123 4567",
    type: "hospital_transfer",
    status: "scheduled",
    driver: drivers[3],
    pickupLocation: "The Oberoi Mumbai",
    pickupAddress: "Nariman Point, Mumbai 400021",
    dropLocation: "Breach Candy Hospital",
    dropAddress: "60A, Bhulabhai Desai Road, Mumbai 400026",
    scheduledDate: "2024-01-16",
    scheduledTime: "08:30",
    estimatedDuration: "20 mins",
    distance: "5 km",
    price: 35,
    currency: "USD",
    wheelchairRequired: true,
    medicalEquipment: ["Oxygen cylinder", "Wheelchair"],
  },
  {
    id: "TRN-003",
    patientId: "PAT-002",
    patientName: "Sarah Johnson",
    patientPhone: "+1 555 234 5678",
    type: "airport_pickup",
    status: "in_progress",
    driver: drivers[1],
    pickupLocation: "Mumbai Airport T2",
    pickupAddress: "Chhatrapati Shivaji International Airport, Terminal 2, Mumbai",
    dropLocation: "Taj Lands End",
    dropAddress: "Bandstand, Bandra West, Mumbai 400050",
    scheduledDate: "2024-01-18",
    scheduledTime: "03:00",
    estimatedDuration: "35 mins",
    distance: "15 km",
    price: 55,
    currency: "USD",
    wheelchairRequired: false,
    flightDetails: {
      flightNumber: "QR556",
      terminal: "Terminal 2",
      arrivalTime: "02:30",
    },
    actualPickupTime: "02:45",
  },
  {
    id: "TRN-004",
    patientId: "PAT-003",
    patientName: "Mohammed Al-Farsi",
    patientPhone: "+968 9123 4567",
    type: "hospital_transfer",
    status: "completed",
    driver: drivers[4],
    pickupLocation: "ITC Grand Chola",
    pickupAddress: "63, Mount Road, Chennai 600032",
    dropLocation: "Apollo Hospital Chennai",
    dropAddress: "21, Greams Lane, Chennai 600006",
    scheduledDate: "2024-01-14",
    scheduledTime: "09:00",
    estimatedDuration: "25 mins",
    distance: "8 km",
    price: 40,
    currency: "USD",
    wheelchairRequired: false,
    actualPickupTime: "09:05",
    actualDropTime: "09:32",
  },
  {
    id: "TRN-005",
    patientId: "PAT-004",
    patientName: "Fatima Hassan",
    patientPhone: "+973 3456 7890",
    type: "airport_drop",
    status: "completed",
    driver: drivers[2],
    pickupLocation: "The Leela Palace",
    pickupAddress: "Diplomatic Enclave, New Delhi 110023",
    dropLocation: "Delhi Airport T3",
    dropAddress: "Indira Gandhi International Airport, Terminal 3, New Delhi",
    scheduledDate: "2024-01-20",
    scheduledTime: "18:00",
    estimatedDuration: "40 mins",
    distance: "18 km",
    price: 60,
    currency: "USD",
    wheelchairRequired: false,
    actualPickupTime: "18:00",
    actualDropTime: "18:38",
  },
  {
    id: "TRN-006",
    patientId: "PAT-005",
    patientName: "Omar Abdullah",
    patientPhone: "+966 50 567 8901",
    type: "hospital_transfer",
    status: "cancelled",
    driver: drivers[0],
    pickupLocation: "JW Marriott Mumbai Sahar",
    pickupAddress: "Chhatrapati Shivaji International Airport, Mumbai 400099",
    dropLocation: "Kokilaben Hospital",
    dropAddress: "Rao Saheb Achutrao Patwardhan Marg, Mumbai 400053",
    scheduledDate: "2024-01-19",
    scheduledTime: "10:00",
    estimatedDuration: "30 mins",
    distance: "12 km",
    price: 45,
    currency: "USD",
    wheelchairRequired: false,
  },
  {
    id: "TRN-007",
    patientId: "PAT-006",
    patientName: "Aisha Malik",
    patientPhone: "+974 5567 8901",
    type: "hotel_transfer",
    status: "scheduled",
    driver: drivers[1],
    pickupLocation: "Trident Nariman Point",
    pickupAddress: "Nariman Point, Mumbai 400021",
    dropLocation: "Jaslok Hospital",
    dropAddress: "15, Dr. G. Deshmukh Marg, Mumbai 400026",
    scheduledDate: "2024-01-20",
    scheduledTime: "07:30",
    estimatedDuration: "15 mins",
    distance: "3 km",
    price: 25,
    currency: "USD",
    wheelchairRequired: false,
  },
  {
    id: "TRN-008",
    patientId: "PAT-007",
    patientName: "Khalid Rahman",
    patientPhone: "+971 55 789 0123",
    type: "airport_pickup",
    status: "delayed",
    driver: drivers[0],
    pickupLocation: "Mumbai Airport T2",
    pickupAddress: "Chhatrapati Shivaji International Airport, Terminal 2, Mumbai",
    dropLocation: "The Taj Mahal Palace",
    dropAddress: "Apollo Bunder, Mumbai 400001",
    scheduledDate: "2024-01-21",
    scheduledTime: "14:30",
    estimatedDuration: "50 mins",
    distance: "30 km",
    price: 85,
    currency: "USD",
    wheelchairRequired: true,
    medicalEquipment: ["Portable oxygen", "Wheelchair", "Medical kit"],
    flightDetails: {
      flightNumber: "EY204",
      terminal: "Terminal 2",
      arrivalTime: "14:30",
    },
    specialInstructions: "VIP patient - requires dedicated assistance. Flight delayed by 1 hour.",
  },
];

const getStatusBadge = (status: TransportStatus) => {
  switch (status) {
    case "scheduled":
      return <Badge variant="secondary">Scheduled</Badge>;
    case "in_progress":
      return <Badge className="bg-blue-500 hover:bg-blue-600">In Progress</Badge>;
    case "completed":
      return <Badge variant="success">Completed</Badge>;
    case "cancelled":
      return <Badge variant="destructive">Cancelled</Badge>;
    case "delayed":
      return <Badge variant="warning">Delayed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const getTypeBadge = (type: TransportType) => {
  switch (type) {
    case "airport_pickup":
      return <Badge className="bg-green-500 hover:bg-green-600">Airport Pickup</Badge>;
    case "airport_drop":
      return <Badge className="bg-amber-500 hover:bg-amber-600">Airport Drop</Badge>;
    case "hospital_transfer":
      return <Badge className="bg-blue-500 hover:bg-blue-600">Hospital Transfer</Badge>;
    case "hotel_transfer":
      return <Badge className="bg-purple-500 hover:bg-purple-600">Hotel Transfer</Badge>;
    case "city_tour":
      return <Badge variant="secondary">City Tour</Badge>;
    case "emergency":
      return <Badge variant="destructive">Emergency</Badge>;
    default:
      return <Badge variant="outline">{type}</Badge>;
  }
};

const getTypeIcon = (type: TransportType) => {
  switch (type) {
    case "airport_pickup":
    case "airport_drop":
      return <Plane className="h-4 w-4" />;
    case "hospital_transfer":
      return <Building2 className="h-4 w-4" />;
    case "hotel_transfer":
      return <Hotel className="h-4 w-4" />;
    default:
      return <Car className="h-4 w-4" />;
  }
};

const getVehicleTypeBadge = (vehicleType: VehicleType) => {
  switch (vehicleType) {
    case "luxury_sedan":
      return <Badge className="bg-purple-500 hover:bg-purple-600">Luxury Sedan</Badge>;
    case "suv":
      return <Badge variant="secondary">SUV</Badge>;
    case "sedan":
      return <Badge variant="outline">Sedan</Badge>;
    case "van":
      return <Badge variant="secondary">Van</Badge>;
    case "ambulance":
      return <Badge variant="destructive">Ambulance</Badge>;
    case "wheelchair_accessible":
      return <Badge className="bg-blue-500 hover:bg-blue-600">Wheelchair Accessible</Badge>;
    default:
      return <Badge variant="outline">{vehicleType}</Badge>;
  }
};

export default function Transport() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<TransportBooking | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // API Integration
  const filters = { type: 'transport', search: searchTerm, status: statusFilter === 'all' ? undefined : statusFilter };
  const { data, isLoading, isError } = useTravelItems(filters);
  const createTransport = useCreateTravelItem();
  const updateTransport = useUpdateTravelItem();
  const cancelTransport = useCancelTravelItem();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError) {
    return <div className="p-8 text-center text-red-500">Failed to load transport bookings</div>;
  }

  const transportBookings = (data?.data || []) as unknown as TransportBooking[];

  const filteredBookings = transportBookings.filter((booking) => {
    const matchesSearch =
      booking.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    const matchesType = typeFilter === "all" || booking.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const todayDate = "2024-01-15";
  const todayBookings = transportBookings.filter((b) => b.scheduledDate === todayDate);
  const upcomingBookings = transportBookings.filter(
    (b) => b.scheduledDate > todayDate && (b.status === "scheduled" || b.status === "delayed")
  );

  const stats = {
    total: transportBookings.length,
    today: todayBookings.length,
    upcoming: upcomingBookings.length,
    inProgress: transportBookings.filter((b) => b.status === "in_progress").length,
    completed: transportBookings.filter((b) => b.status === "completed").length,
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Local Transport</h1>
          <p className="text-muted-foreground">
            Manage airport pickups, hospital transfers, and local transportation
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Schedule Transport
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Schedule New Transport</DialogTitle>
              <DialogDescription>
                Arrange transportation for a patient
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
                    <label className="text-sm font-medium">Transport Type</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="airport_pickup">Airport Pickup</SelectItem>
                        <SelectItem value="airport_drop">Airport Drop</SelectItem>
                        <SelectItem value="hospital_transfer">Hospital Transfer</SelectItem>
                        <SelectItem value="hotel_transfer">Hotel Transfer</SelectItem>
                        <SelectItem value="city_tour">City Tour</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Date</label>
                    <Input type="date" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Pickup Time</label>
                    <Input type="time" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Pickup Location</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select pickup point" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="airport_t2">Mumbai Airport T2</SelectItem>
                      <SelectItem value="airport_t1">Mumbai Airport T1</SelectItem>
                      <SelectItem value="oberoi">The Oberoi Mumbai</SelectItem>
                      <SelectItem value="taj">Taj Lands End</SelectItem>
                      <SelectItem value="breach_candy">Breach Candy Hospital</SelectItem>
                      <SelectItem value="jaslok">Jaslok Hospital</SelectItem>
                      <SelectItem value="lilavati">Lilavati Hospital</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Drop Location</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select drop point" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="airport_t2">Mumbai Airport T2</SelectItem>
                      <SelectItem value="airport_t1">Mumbai Airport T1</SelectItem>
                      <SelectItem value="oberoi">The Oberoi Mumbai</SelectItem>
                      <SelectItem value="taj">Taj Lands End</SelectItem>
                      <SelectItem value="breach_candy">Breach Candy Hospital</SelectItem>
                      <SelectItem value="jaslok">Jaslok Hospital</SelectItem>
                      <SelectItem value="lilavati">Lilavati Hospital</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Assign Driver</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select driver" />
                      </SelectTrigger>
                      <SelectContent>
                        {drivers.map((driver) => (
                          <SelectItem key={driver.id} value={driver.id}>
                            {driver.name} - {driver.vehicleModel}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Vehicle Type</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select vehicle" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sedan">Sedan</SelectItem>
                        <SelectItem value="luxury_sedan">Luxury Sedan</SelectItem>
                        <SelectItem value="suv">SUV</SelectItem>
                        <SelectItem value="van">Van/Innova</SelectItem>
                        <SelectItem value="wheelchair_accessible">Wheelchair Accessible</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Flight Details (for airport pickups)</label>
                  <div className="grid grid-cols-3 gap-2">
                    <Input placeholder="Flight Number" />
                    <Input placeholder="Terminal" />
                    <Input type="time" placeholder="Arrival Time" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Special Instructions</label>
                  <Input placeholder="e.g., Wheelchair required, medical equipment..." />
                </div>
              </div>
            </ScrollArea>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                disabled={createTransport.isPending}
                onClick={() => setIsAddDialogOpen(false)}
              >
                {createTransport.isPending ? 'Scheduling...' : 'Schedule Transport'}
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
              Total Transports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Today's Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.today}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Upcoming
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.upcoming}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              In Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.inProgress}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completed}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by patient, driver, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="delayed">Delayed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px]">
            <Car className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="airport_pickup">Airport Pickup</SelectItem>
            <SelectItem value="airport_drop">Airport Drop</SelectItem>
            <SelectItem value="hospital_transfer">Hospital Transfer</SelectItem>
            <SelectItem value="hotel_transfer">Hotel Transfer</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="schedule" className="w-full">
        <TabsList>
          <TabsTrigger value="schedule">Schedule View</TabsTrigger>
          <TabsTrigger value="drivers">Driver Assignments</TabsTrigger>
        </TabsList>

        {/* Schedule View */}
        <TabsContent value="schedule" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Transport Schedule</CardTitle>
              <CardDescription>
                {filteredBookings.length} transport(s) found
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Driver</TableHead>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getTypeIcon(booking.type)}
                          {getTypeBadge(booking.type)}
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
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-sm">
                            <MapPin className="h-3 w-3 text-green-500" />
                            <span className="truncate max-w-[150px]">
                              {booking.pickupLocation}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-sm">
                            <Navigation className="h-3 w-3 text-red-500" />
                            <span className="truncate max-w-[150px]">
                              {booking.dropLocation}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {new Date(booking.scheduledDate).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {booking.scheduledTime}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{booking.driver.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {booking.driver.phone}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm">{booking.driver.vehicleModel}</p>
                          <p className="text-xs text-muted-foreground">
                            {booking.driver.vehicleNumber}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(booking.status)}
                          {booking.wheelchairRequired && (
                            <Badge variant="outline" className="text-xs">
                              Wheelchair
                            </Badge>
                          )}
                        </div>
                      </TableCell>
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

        {/* Driver Assignments View */}
        <TabsContent value="drivers" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {drivers.map((driver) => {
              const driverBookings = transportBookings.filter(
                (b) => b.driver.id === driver.id && b.status !== "cancelled"
              );
              const todayDriverBookings = driverBookings.filter(
                (b) => b.scheduledDate === todayDate
              );
              return (
                <Card key={driver.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                          <User className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-base">{driver.name}</CardTitle>
                          <CardDescription className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {driver.phone}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-amber-500">★</span>
                        <span className="font-medium">{driver.rating}</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{driver.vehicleModel}</p>
                        <p className="text-xs text-muted-foreground">
                          {driver.vehicleNumber}
                        </p>
                      </div>
                      {getVehicleTypeBadge(driver.vehicleType)}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {driver.languages.map((lang) => (
                        <Badge key={lang} variant="outline" className="text-xs">
                          {lang}
                        </Badge>
                      ))}
                    </div>
                    <div className="pt-3 border-t">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Today's trips</span>
                        <span className="font-medium">{todayDriverBookings.length}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm mt-1">
                        <span className="text-muted-foreground">Total assigned</span>
                        <span className="font-medium">{driverBookings.length}</span>
                      </div>
                    </div>
                    {todayDriverBookings.length > 0 && (
                      <div className="space-y-2 pt-2">
                        <p className="text-xs font-medium text-muted-foreground">
                          Today's Schedule:
                        </p>
                        {todayDriverBookings.slice(0, 2).map((booking) => (
                          <div
                            key={booking.id}
                            className="flex items-center justify-between p-2 rounded bg-muted/50 text-xs"
                          >
                            <span>{booking.scheduledTime}</span>
                            <span className="truncate max-w-[100px]">
                              {booking.pickupLocation}
                            </span>
                            {getStatusBadge(booking.status)}
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* Transport Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Transport Details</DialogTitle>
            <DialogDescription>
              {selectedBooking?.id} - {selectedBooking?.patientName}
            </DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-6">
                {/* Status & Type */}
                <div className="flex items-center gap-4">
                  {getTypeBadge(selectedBooking.type)}
                  {getStatusBadge(selectedBooking.status)}
                  {selectedBooking.wheelchairRequired && (
                    <Badge variant="outline">Wheelchair Required</Badge>
                  )}
                </div>

                {/* Route Card */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Route Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="flex flex-col items-center">
                        <div className="h-3 w-3 rounded-full bg-green-500" />
                        <div className="w-px h-12 bg-border" />
                        <div className="h-3 w-3 rounded-full bg-red-500" />
                      </div>
                      <div className="flex-1 space-y-4">
                        <div>
                          <p className="font-medium">{selectedBooking.pickupLocation}</p>
                          <p className="text-sm text-muted-foreground">
                            {selectedBooking.pickupAddress}
                          </p>
                        </div>
                        <div>
                          <p className="font-medium">{selectedBooking.dropLocation}</p>
                          <p className="text-sm text-muted-foreground">
                            {selectedBooking.dropAddress}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 pt-2 border-t text-sm">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{selectedBooking.estimatedDuration}</span>
                      </div>
                      {selectedBooking.distance && (
                        <div className="flex items-center gap-2">
                          <Navigation className="h-4 w-4 text-muted-foreground" />
                          <span>{selectedBooking.distance}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Schedule */}
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Scheduled</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {new Date(selectedBooking.scheduledDate).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        {selectedBooking.scheduledTime}
                      </div>
                    </CardContent>
                  </Card>
                  {(selectedBooking.actualPickupTime || selectedBooking.actualDropTime) && (
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">Actual Times</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        {selectedBooking.actualPickupTime && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Pickup</span>
                            <span className="font-medium">{selectedBooking.actualPickupTime}</span>
                          </div>
                        )}
                        {selectedBooking.actualDropTime && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Drop</span>
                            <span className="font-medium">{selectedBooking.actualDropTime}</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Flight Details */}
                {selectedBooking.flightDetails && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <Plane className="h-4 w-4" />
                        Flight Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Flight</p>
                        <p className="font-medium">{selectedBooking.flightDetails.flightNumber}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Terminal</p>
                        <p className="font-medium">{selectedBooking.flightDetails.terminal}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Arrival</p>
                        <p className="font-medium">{selectedBooking.flightDetails.arrivalTime}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Driver Info */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Driver & Vehicle</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{selectedBooking.driver.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {selectedBooking.driver.phone}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-amber-500">★</span>
                            <span className="font-medium">{selectedBooking.driver.rating}</span>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t">
                          <div className="flex items-center justify-between text-sm">
                            <span>{selectedBooking.driver.vehicleModel}</span>
                            <code className="bg-muted px-2 py-0.5 rounded">
                              {selectedBooking.driver.vehicleNumber}
                            </code>
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            {getVehicleTypeBadge(selectedBooking.driver.vehicleType)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Patient Info */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Patient Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      {selectedBooking.patientName} ({selectedBooking.patientId})
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      {selectedBooking.patientPhone}
                    </div>
                  </CardContent>
                </Card>

                {/* Medical Equipment */}
                {selectedBooking.medicalEquipment && selectedBooking.medicalEquipment.length > 0 && (
                  <Card className="border-blue-200 bg-blue-50/50 dark:border-blue-900 dark:bg-blue-950/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Medical Equipment</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {selectedBooking.medicalEquipment.map((item, index) => (
                          <Badge key={index} variant="secondary">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Special Instructions */}
                {selectedBooking.specialInstructions && (
                  <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/50">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-amber-500" />
                        Special Instructions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{selectedBooking.specialInstructions}</p>
                    </CardContent>
                  </Card>
                )}

                {/* Price */}
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Transport Fee</span>
                      <span className="text-xl font-bold">
                        ${selectedBooking.price} {selectedBooking.currency}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </ScrollArea>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
              Close
            </Button>
            {selectedBooking?.status === "scheduled" && (
              <>
                <Button variant="outline">
                  <Edit2 className="mr-2 h-4 w-4" />
                  Modify
                </Button>
                <Button
                  variant="destructive"
                  disabled={cancelTransport.isPending}
                  onClick={async () => {
                    if (selectedBooking?.id) {
                      try {
                        await cancelTransport.mutateAsync(selectedBooking.id);
                        setIsDetailsOpen(false);
                      } catch (error) {
                        // Error handled by mutation
                      }
                    }
                  }}
                >
                  <XCircle className="mr-2 h-4 w-4" />
                  {cancelTransport.isPending ? 'Cancelling...' : 'Cancel'}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
