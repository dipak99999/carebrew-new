import {
  Home,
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
  DollarSign,
  BarChart,
  PieChart,
  TrendingUp,
  TrendingDown,
  Wallet,
  Building2,
  Briefcase,
  GraduationCap,
  Award,
  Star,
  MessageCircle,
  Video,
  Camera,
  Image,
  File,
  Folder,
  FolderOpen,
  Archive,
  Bookmark,
  Flag,
  Tag,
  Link,
  Paperclip,
  Send,
  RefreshCw,
  Zap,
  Sun,
  Moon,
  Globe,
  Map,
  Target,
  AlertTriangle,
  Power,
  Wifi,
  Monitor,
  Laptop,
  Server,
  Database,
  Headphones,
  Mic,
  Play,
  Pause,
  List,
  Grid,
  LayoutGrid,
  Table,
  Maximize,
  Minimize,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronUp,
  ChevronDown,
  MoreHorizontal,
  MoreVertical,
  Menu,
  Terminal,
  Code,
  type LucideIcon,
} from 'lucide-react';

// Map of icon names to icon components
const iconMap: Record<string, LucideIcon> = {
  // Navigation & Layout
  Home,
  Menu,
  Grid,
  LayoutGrid,
  List,
  Table,

  // Healthcare specific
  Heart,
  Activity,
  Pill,
  Stethoscope,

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
  FolderOpen,
  Archive,
  ClipboardList,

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

  // Finance
  CreditCard,
  DollarSign,
  Wallet,

  // Status
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Info,
  HelpCircle,

  // Security
  Shield,
  Lock,
  Unlock,
  Key,

  // Date & Time
  Calendar,
  Clock,

  // Location
  MapPin,
  Map,
  Globe,

  // Charts
  BarChart,
  PieChart,
  TrendingUp,
  TrendingDown,

  // Buildings
  Building2,
  Briefcase,

  // Education
  GraduationCap,
  Award,

  // Social
  Star,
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
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,

  // More
  MoreHorizontal,
  MoreVertical,

  // System
  Settings,
  LogOut,
  Power,
  Zap,
  Terminal,
  Code,

  // Misc
  Target,
  Sun,
  Moon,
  Wifi,
  Monitor,
  Laptop,
  Server,
  Database,
  Headphones,
  Mic,
  Play,
  Pause,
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
