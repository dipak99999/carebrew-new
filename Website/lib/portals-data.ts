import {
  User,
  Stethoscope,
  Building2,
  Globe,
  Shield,
  Settings,
  Wallet,
  Search,
  Activity,
  MessageSquare,
  FileText,
  ClipboardList,
  Video,
  Award,
  Users,
  CreditCard,
  BarChart3,
  CheckCircle,
  Plane,
  MapPin,
  Calendar,
  AlertTriangle,
  Eye,
  DollarSign,
  Database,
  Network,
  Lock,
  Smartphone,
  Tablet,
  Monitor,
  LucideIcon,
} from "lucide-react";

export interface PortalFeature {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface PortalData {
  id: string;
  name: string;
  shortName: string;
  slug: string;
  icon: LucideIcon;
  userType: string;
  platform: string;
  platformIcon: LucideIcon;
  purpose: string;
  description: string;
  heroTitle: string;
  heroSubtitle: string;
  gradient: string;
  features: PortalFeature[];
  stats: { value: string; label: string }[];
  benefits: string[];
}

export const portalsData: PortalData[] = [
  {
    id: "patient-portal",
    name: "Patient Portal",
    shortName: "Patient",
    slug: "patient-portal",
    icon: User,
    userType: "International Patients",
    platform: "Mobile App (Flutter) + Web",
    platformIcon: Smartphone,
    purpose: "Manage health records, find providers, track treatment",
    description: "A comprehensive patient-centric platform designed for international patients seeking world-class healthcare. Access your complete medical history, discover top healthcare providers, and track your treatment journey seamlessly across borders.",
    heroTitle: "Your Health, Your Control",
    heroSubtitle: "Access world-class healthcare from anywhere in the world with our intelligent patient management system.",
    gradient: "from-emerald-500 via-teal-500 to-green-500",
    features: [
      {
        icon: Wallet,
        title: "Health Wallet",
        description: "Securely store and manage all your medical documents, prescriptions, and health records in one place with blockchain-verified authenticity.",
      },
      {
        icon: Search,
        title: "Provider Search",
        description: "Find and compare top-rated doctors, specialists, and hospitals worldwide with AI-powered recommendations based on your needs.",
      },
      {
        icon: Activity,
        title: "Treatment Tracking",
        description: "Monitor your treatment progress in real-time with detailed timelines, medication reminders, and health metrics visualization.",
      },
      {
        icon: MessageSquare,
        title: "Secure Messaging",
        description: "Communicate directly with your healthcare providers through encrypted messaging with instant translation support.",
      },
      {
        icon: FileText,
        title: "Insurance Claims",
        description: "Submit and track insurance claims effortlessly with automated document verification and real-time status updates.",
      },
      {
        icon: Calendar,
        title: "Appointment Management",
        description: "Schedule, reschedule, and manage appointments across multiple providers with smart conflict detection.",
      },
    ],
    stats: [
      { value: "2M+", label: "Active Patients" },
      { value: "150+", label: "Countries Served" },
      { value: "99.9%", label: "Data Security" },
      { value: "24/7", label: "Support Available" },
    ],
    benefits: [
      "Access medical records anytime, anywhere",
      "Multi-language support for global patients",
      "Secure blockchain-based document storage",
      "Real-time treatment progress tracking",
      "Direct communication with care teams",
      "Simplified insurance claim processing",
    ],
  },
  {
    id: "doctor-portal",
    name: "Doctor Portal",
    shortName: "Doctor",
    slug: "doctor-portal",
    icon: Stethoscope,
    userType: "Surgeons, Specialists",
    platform: "Web + Tablet",
    platformIcon: Tablet,
    purpose: "Review patient cases, propose treatments, consultations",
    description: "An advanced clinical workspace designed for surgeons and specialists to efficiently manage patient cases, collaborate with peers, and deliver exceptional care through cutting-edge telemedicine capabilities.",
    heroTitle: "Excellence in Every Diagnosis",
    heroSubtitle: "Empower your practice with AI-assisted diagnostics and seamless patient management tools.",
    gradient: "from-emerald-500 via-green-500 to-teal-500",
    features: [
      {
        icon: ClipboardList,
        title: "Patient Cases",
        description: "Access comprehensive patient histories, lab results, and imaging studies in a unified dashboard optimized for clinical decision-making.",
      },
      {
        icon: FileText,
        title: "Treatment Plans",
        description: "Create, customize, and share evidence-based treatment plans with intelligent drug interaction checking and dosage recommendations.",
      },
      {
        icon: Eye,
        title: "Records Viewer",
        description: "Advanced medical imaging viewer with AI-enhanced analysis, annotation tools, and seamless PACS integration.",
      },
      {
        icon: Video,
        title: "Video Consults",
        description: "Conduct HD video consultations with patients worldwide, featuring real-time translation and screen sharing capabilities.",
      },
      {
        icon: Award,
        title: "Credentials Management",
        description: "Maintain and showcase your certifications, specializations, and professional achievements with verified digital badges.",
      },
      {
        icon: Users,
        title: "Peer Collaboration",
        description: "Connect with specialists globally for second opinions, case discussions, and collaborative treatment planning.",
      },
    ],
    stats: [
      { value: "50K+", label: "Registered Doctors" },
      { value: "1M+", label: "Cases Reviewed" },
      { value: "98.7%", label: "Diagnosis Accuracy" },
      { value: "4.9/5", label: "Patient Rating" },
    ],
    benefits: [
      "AI-powered diagnostic assistance",
      "Seamless EMR/EHR integration",
      "Secure telemedicine platform",
      "Automated documentation",
      "Global peer network access",
      "Continuous education resources",
    ],
  },
  {
    id: "hospital-admin-portal",
    name: "Hospital Admin Portal",
    shortName: "Hospital",
    slug: "hospital-admin-portal",
    icon: Building2,
    userType: "Hospital Operations Team",
    platform: "Web Dashboard",
    platformIcon: Monitor,
    purpose: "Manage patient intake, credentials, billing, compliance",
    description: "A comprehensive hospital management system that streamlines operations, ensures regulatory compliance, and optimizes resource allocation for healthcare facilities of all sizes.",
    heroTitle: "Operational Excellence Redefined",
    heroSubtitle: "Transform your hospital operations with intelligent automation and real-time analytics.",
    gradient: "from-emerald-500 via-green-500 to-teal-500",
    features: [
      {
        icon: Users,
        title: "Patient Management",
        description: "End-to-end patient lifecycle management from admission to discharge with automated workflow optimization.",
      },
      {
        icon: Stethoscope,
        title: "Doctor Management",
        description: "Manage physician schedules, credentials, performance metrics, and department assignments efficiently.",
      },
      {
        icon: CreditCard,
        title: "Billing & Revenue",
        description: "Automated billing, insurance processing, and revenue cycle management with detailed financial reporting.",
      },
      {
        icon: CheckCircle,
        title: "Compliance Management",
        description: "Stay compliant with healthcare regulations including HIPAA, GDPR, and local requirements with automated auditing.",
      },
      {
        icon: BarChart3,
        title: "Analytics Dashboard",
        description: "Real-time operational analytics, KPI tracking, and predictive insights for data-driven decision making.",
      },
      {
        icon: Calendar,
        title: "Resource Scheduling",
        description: "Optimize operating room schedules, equipment allocation, and staff assignments with AI-powered planning.",
      },
    ],
    stats: [
      { value: "500+", label: "Partner Hospitals" },
      { value: "40%", label: "Efficiency Gain" },
      { value: "100%", label: "Compliance Rate" },
      { value: "$2M+", label: "Avg. Savings/Year" },
    ],
    benefits: [
      "Streamlined patient admission process",
      "Automated compliance monitoring",
      "Real-time bed management",
      "Integrated billing system",
      "Staff performance tracking",
      "Predictive resource planning",
    ],
  },
  {
    id: "agency-portal",
    name: "Agency Portal",
    shortName: "Agency",
    slug: "agency-portal",
    icon: Globe,
    userType: "Medical Tourism Coordinators",
    platform: "Web Dashboard",
    platformIcon: Monitor,
    purpose: "Manage patient journeys, partner hospitals, logistics",
    description: "A specialized platform for medical tourism coordinators to orchestrate seamless healthcare journeys, manage hospital partnerships, and deliver exceptional patient experiences across borders.",
    heroTitle: "Seamless Healthcare Journeys",
    heroSubtitle: "Orchestrate world-class medical tourism experiences with comprehensive journey management tools.",
    gradient: "from-teal-500 via-emerald-500 to-green-500",
    features: [
      {
        icon: Users,
        title: "Patient Management",
        description: "Manage patient inquiries, medical histories, and preferences to match them with the perfect healthcare providers.",
      },
      {
        icon: Building2,
        title: "Hospital Network",
        description: "Access and manage partnerships with verified hospitals and clinics worldwide with real-time availability updates.",
      },
      {
        icon: Plane,
        title: "Travel Logistics",
        description: "Coordinate flights, accommodations, local transportation, and visa assistance for seamless patient travel.",
      },
      {
        icon: CreditCard,
        title: "Billing & Payments",
        description: "Handle international payments, currency conversion, and transparent cost breakdowns for patients.",
      },
      {
        icon: MapPin,
        title: "Journey Tracking",
        description: "Real-time tracking of patient journeys from initial inquiry to post-treatment follow-up.",
      },
      {
        icon: MessageSquare,
        title: "Communication Hub",
        description: "Centralized communication with patients, hospitals, and service providers with multi-language support.",
      },
    ],
    stats: [
      { value: "200+", label: "Partner Agencies" },
      { value: "100K+", label: "Journeys Managed" },
      { value: "35+", label: "Countries" },
      { value: "4.8/5", label: "Agency Rating" },
    ],
    benefits: [
      "End-to-end journey management",
      "Verified hospital partnerships",
      "Automated travel coordination",
      "Multi-currency billing",
      "Real-time communication",
      "Comprehensive analytics",
    ],
  },
  {
    id: "insurance-portal",
    name: "Insurance Portal",
    shortName: "Insurance",
    slug: "insurance-portal",
    icon: Shield,
    userType: "Payers, Claims Reviewers",
    platform: "Web Dashboard",
    platformIcon: Monitor,
    purpose: "Verify claims, audit medical events, process reimbursements",
    description: "An intelligent claims management platform that streamlines verification, detects fraud, and accelerates reimbursement processing for insurance providers and payers.",
    heroTitle: "Intelligent Claims Processing",
    heroSubtitle: "Revolutionize your claims workflow with AI-powered verification and fraud detection.",
    gradient: "from-green-500 via-emerald-500 to-teal-500",
    features: [
      {
        icon: FileText,
        title: "Claims Management",
        description: "Process and manage claims efficiently with automated document verification and intelligent routing.",
      },
      {
        icon: AlertTriangle,
        title: "Fraud Detection",
        description: "AI-powered fraud detection system that identifies suspicious patterns and anomalies in real-time.",
      },
      {
        icon: CheckCircle,
        title: "Provider Verification",
        description: "Instantly verify healthcare provider credentials, accreditations, and network status.",
      },
      {
        icon: DollarSign,
        title: "Payment Processing",
        description: "Streamlined payment workflows with multiple disbursement options and detailed transaction tracking.",
      },
      {
        icon: Eye,
        title: "Audit Trail",
        description: "Complete audit trail for all claims activities with regulatory compliance documentation.",
      },
      {
        icon: BarChart3,
        title: "Analytics & Reporting",
        description: "Comprehensive analytics on claims patterns, processing times, and financial metrics.",
      },
    ],
    stats: [
      { value: "50+", label: "Insurance Partners" },
      { value: "$500M+", label: "Claims Processed" },
      { value: "95%", label: "Fraud Detection" },
      { value: "48hrs", label: "Avg. Processing" },
    ],
    benefits: [
      "Automated claims verification",
      "Real-time fraud alerts",
      "Faster reimbursement cycles",
      "Regulatory compliance",
      "Detailed audit trails",
      "Cost reduction through automation",
    ],
  },
  {
    id: "super-admin-portal",
    name: "Super Admin Portal",
    shortName: "Admin",
    slug: "super-admin-portal",
    icon: Settings,
    userType: "MediBridge Operations",
    platform: "Web Dashboard",
    platformIcon: Monitor,
    purpose: "Platform management, analytics, onboarding",
    description: "The command center for platform administrators to manage users, configure systems, monitor platform health, and drive strategic initiatives across the entire CareBrew+ ecosystem.",
    heroTitle: "Complete Platform Control",
    heroSubtitle: "Manage the entire CareBrew+ ecosystem with powerful administration and analytics tools.",
    gradient: "from-emerald-600 via-teal-500 to-green-500",
    features: [
      {
        icon: Users,
        title: "User Management",
        description: "Comprehensive user administration with role-based access control, permissions, and activity monitoring.",
      },
      {
        icon: Building2,
        title: "Hospital Onboarding",
        description: "Streamlined onboarding workflow for new hospitals with automated verification and configuration.",
      },
      {
        icon: Database,
        title: "Blockchain Management",
        description: "Monitor and manage blockchain operations, smart contracts, and distributed ledger integrity.",
      },
      {
        icon: Settings,
        title: "System Configuration",
        description: "Configure platform settings, feature flags, integration endpoints, and system parameters.",
      },
      {
        icon: BarChart3,
        title: "Platform Analytics",
        description: "Deep insights into platform usage, performance metrics, and growth trends across all portals.",
      },
      {
        icon: Lock,
        title: "Security Center",
        description: "Monitor security events, manage access policies, and respond to potential threats in real-time.",
      },
    ],
    stats: [
      { value: "1M+", label: "Total Users" },
      { value: "99.99%", label: "Platform Uptime" },
      { value: "6", label: "Active Portals" },
      { value: "24/7", label: "Monitoring" },
    ],
    benefits: [
      "Centralized platform control",
      "Real-time system monitoring",
      "Automated onboarding workflows",
      "Advanced security management",
      "Comprehensive audit logging",
      "Scalable infrastructure",
    ],
  },
];

export const getPortalBySlug = (slug: string): PortalData | undefined => {
  return portalsData.find((portal) => portal.slug === slug);
};

export const getPortalById = (id: string): PortalData | undefined => {
  return portalsData.find((portal) => portal.id === id);
};
