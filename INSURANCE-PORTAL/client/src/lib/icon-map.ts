import {
  Home,
  FolderHeart,
  Search,
  ClipboardList,
  MessageSquare,
  CreditCard,
  Stethoscope,
  User,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Shield,
  Bell,
  Calendar,
  FileText,
  Heart,
  Activity,
  Pill,
  Hospital,
  UserPlus,
  Users,
  Phone,
  Mail,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  Info,
  HelpCircle,
  ExternalLink,
  Download,
  Upload,
  Edit,
  Trash2,
  Plus,
  Minus,
  X,
  Check,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Key,
  CreditCard as Card,
  DollarSign,
  Receipt,
  BarChart,
  BarChart3,
  PieChart,
  TrendingUp,
  TrendingDown,
  Wallet,
  Building2,
  Briefcase,
  GraduationCap,
  Award,
  Star,
  ThumbsUp,
  ThumbsDown,
  MessageCircle,
  Video,
  Camera,
  Image,
  File,
  Folder,
  Archive,
  Bookmark,
  Flag,
  Tag,
  Hash,
  AtSign,
  Link,
  Paperclip,
  Send,
  RefreshCw,
  RotateCw,
  Zap,
  Sun,
  Moon,
  Thermometer,
  Droplet,
  Target,
  Scan,
  QrCode,
  Fingerprint,
  ShieldCheck,
  ShieldAlert,
  ShieldOff,
  AlertTriangle,
  AlertOctagon,
  Ban,
  Power,
  PowerOff,
  Wifi,
  WifiOff,
  Monitor,
  Smartphone,
  Tablet,
  Laptop,
  Server,
  Database,
  HardDrive,
  Cpu,
  Terminal,
  Code,
  Command,
  List,
  Grid,
  LayoutGrid,
  LayoutList,
  LayoutDashboard,
  Table,
  Columns,
  Rows,
  Sidebar,
  PanelLeft,
  PanelRight,
  Maximize,
  Minimize,
  Move,
  ChevronUp,
  ChevronDown,
  ChevronsUp,
  ChevronsDown,
  ChevronsLeft,
  ChevronsRight,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  MoreHorizontal,
  MoreVertical,
  Menu,
  Grip,
  GripVertical,
  GripHorizontal,
  Ellipsis,
  FileSearch,
  FilePlus,
  FileCheck,
  FileX,
  FileClock,
  FileWarning,
  Clipboard,
  ClipboardCheck,
  ClipboardX,
  Scale,
  Gavel,
  BadgeCheck,
  BadgeAlert,
  CircleDollarSign,
  Banknote,
  HandCoins,
  LucideIcon,
} from 'lucide-react';

// Map of icon names to icon components
const iconMap: Record<string, LucideIcon> = {
  // Navigation & Layout
  Home,
  Menu,
  Sidebar,
  PanelLeft,
  PanelRight,
  Grid,
  LayoutGrid,
  LayoutList,
  LayoutDashboard,
  List,
  Table,
  Columns,
  Rows,
  Dashboard: LayoutDashboard,

  // Healthcare specific
  FolderHeart,
  Heart,
  Activity,
  Pill,
  Hospital,
  Stethoscope,
  Thermometer,
  Droplet,

  // User & Profile
  User,
  Users,
  UserPlus,

  // Communication
  MessageSquare,
  MessageCircle,
  Mail,
  Phone,
  Video,
  Send,
  Bell,

  // Documents & Files
  FileText,
  File,
  Folder,
  Archive,
  ClipboardList,
  Clipboard,
  ClipboardCheck,
  ClipboardX,
  Receipt,
  FileSearch,
  FilePlus,
  FileCheck,
  FileX,
  FileClock,
  FileWarning,

  // Actions
  Search,
  Edit,
  Trash2,
  Plus,
  Minus,
  Check,
  X,
  Download,
  Upload,
  RefreshCw,
  RotateCw,

  // Finance
  CreditCard,
  Card,
  DollarSign,
  Wallet,
  CircleDollarSign,
  Banknote,
  HandCoins,
  Payment: CreditCard,
  Payments: CreditCard,

  // Status
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  AlertOctagon,
  Info,
  HelpCircle,
  Ban,
  BadgeCheck,
  BadgeAlert,

  // Security
  Shield,
  ShieldCheck,
  ShieldAlert,
  ShieldOff,
  Lock,
  Unlock,
  Key,
  Fingerprint,

  // Date & Time
  Calendar,
  Clock,

  // Location
  MapPin,
  Map: MapPin,
  Globe: MapPin,

  // Charts & Analytics
  BarChart,
  BarChart3,
  PieChart,
  TrendingUp,
  TrendingDown,
  Analytics: BarChart3,

  // Buildings
  Building2,
  Briefcase,
  Provider: Building2,
  Providers: Building2,
  Network: Building2,

  // Legal/Claims
  Scale,
  Gavel,
  Claims: FileText,
  Verification: Search,
  Fraud: AlertTriangle,

  // Education
  GraduationCap,
  Award,

  // Social
  Star,
  ThumbsUp,
  ThumbsDown,
  Bookmark,
  Flag,
  Tag,

  // Media
  Camera,
  Image,

  // Links
  Link,
  ExternalLink,
  Paperclip,

  // View
  Eye,
  EyeOff,
  Maximize,
  Minimize,

  // Navigation arrows
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  ChevronsUp,
  ChevronsDown,
  ChevronsLeft,
  ChevronsRight,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,

  // More
  MoreHorizontal,
  MoreVertical,
  Ellipsis,
  Grip,
  GripVertical,
  GripHorizontal,

  // System
  Settings,
  LogOut,
  Power,
  PowerOff,
  Zap,
  Terminal,
  Code,
  Command,

  // Misc
  Target,
  Scan,
  QrCode,
  Sun,
  Moon,
};

// Get icon component by name (case-insensitive)
export function getIconByName(iconName: string | undefined): LucideIcon | null {
  if (!iconName) return null;

  // Try exact match first
  if (iconMap[iconName]) {
    return iconMap[iconName];
  }

  // Try case-insensitive match
  const lowerName = iconName.toLowerCase();
  const matchingKey = Object.keys(iconMap).find(
    key => key.toLowerCase() === lowerName
  );

  if (matchingKey) {
    return iconMap[matchingKey];
  }

  // Return null if no match found
  return null;
}

// Get default icon for fallback
export function getDefaultIcon(): LucideIcon {
  return FileText;
}

export { iconMap };
