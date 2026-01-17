'use client'

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight, Sparkles, ChevronRight, Check, Play,
  Brain, Shield, Globe, Zap, Heart, Users, Building2,
  Stethoscope, FileText, Video, Lock, Cloud, Smartphone,
  BarChart3, Bell, Calendar, CreditCard, Database, Eye,
  Fingerprint, Languages, Layers,
  MessageSquare, PieChart, QrCode, Rocket,
  ShieldCheck, Target,
  Timer, TrendingUp, Verified,
  Activity, AlertCircle, Award, BadgeCheck, Bot, BrainCircuit,
  Clipboard, Code, FileCheck, GitBranch,
  Headphones, Key, LayoutDashboard, Link2, Map,
  Network, Package, Pill,
  Receipt, ScanLine, Server, Siren, Star, Truck,
  Workflow, Blocks, MonitorSmartphone, Microscope, TestTube,
  Scan, CircuitBoard, Gauge, Radio, Satellite
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const heroFeatures = [
  { icon: Brain, label: "AI-Powered" },
  { icon: Shield, label: "HIPAA Compliant" },
  { icon: Globe, label: "Global Access" },
  { icon: Zap, label: "Real-time Sync" },
  { icon: Lock, label: "256-bit Encryption" },
  { icon: Headphones, label: "24/7 Support" },
];

const mainFeatures = [
  {
    id: "ai-diagnostics",
    icon: BrainCircuit,
    title: "AI-Powered Diagnostics",
    subtitle: "Intelligent Health Analysis",
    description: "Our advanced AI analyzes symptoms, medical history, and test results to provide accurate diagnostic suggestions, helping doctors make informed decisions faster.",
    color: "from-violet-500 to-purple-600",
    stats: [
      { value: "95%", label: "Accuracy Rate" },
      { value: "60%", label: "Faster Diagnosis" },
      { value: "50+", label: "Conditions Detected" },
    ],
    benefits: [
      "Symptom analysis with ML algorithms",
      "Medical image recognition (X-rays, MRIs, CT scans)",
      "Drug interaction warnings",
      "Predictive health risk assessment",
      "Continuous learning from global data",
    ],
  },
  {
    id: "telemedicine",
    icon: Video,
    title: "HD Video Consultations",
    subtitle: "Virtual Care Anywhere",
    description: "Connect with healthcare providers through crystal-clear video calls. Our platform supports multi-party consultations, screen sharing, and real-time translation.",
    color: "from-emerald-500 to-teal-600",
    stats: [
      { value: "4K", label: "Video Quality" },
      { value: "50+", label: "Languages" },
      { value: "99.9%", label: "Uptime" },
    ],
    benefits: [
      "HD video with adaptive quality",
      "Real-time language translation",
      "Screen sharing for reports",
      "Multi-doctor consultations",
      "Recording with patient consent",
    ],
  },
  {
    id: "records",
    icon: Database,
    title: "Universal Health Records",
    subtitle: "Your Health, One Place",
    description: "Access your complete medical history from anywhere. Our blockchain-verified records ensure data integrity while giving you full control over who sees your information.",
    color: "from-blue-500 to-cyan-600",
    stats: [
      { value: "256-bit", label: "Encryption" },
      { value: "100%", label: "Data Ownership" },
      { value: "Instant", label: "Access" },
    ],
    benefits: [
      "Complete medical history timeline",
      "Blockchain verification",
      "Granular access controls",
      "Cross-border data portability",
      "Automatic backup & sync",
    ],
  },
  {
    id: "scheduling",
    icon: Calendar,
    title: "Smart Scheduling",
    subtitle: "Effortless Appointments",
    description: "AI-optimized scheduling that considers doctor availability, patient preferences, urgency levels, and travel time. Reduce no-shows with smart reminders.",
    color: "from-orange-500 to-amber-600",
    stats: [
      { value: "40%", label: "Less Wait Time" },
      { value: "85%", label: "Show Rate" },
      { value: "24/7", label: "Booking" },
    ],
    benefits: [
      "AI-optimized time slots",
      "Multi-channel reminders",
      "Waitlist management",
      "Group appointment booking",
      "Integration with calendars",
    ],
  },
  {
    id: "analytics",
    icon: BarChart3,
    title: "Advanced Analytics",
    subtitle: "Data-Driven Decisions",
    description: "Transform raw healthcare data into actionable insights. Our analytics suite provides real-time dashboards, predictive modeling, and custom reports for better outcomes.",
    color: "from-pink-500 to-rose-600",
    stats: [
      { value: "100+", label: "Report Types" },
      { value: "Real-time", label: "Updates" },
      { value: "Custom", label: "Dashboards" },
    ],
    benefits: [
      "Real-time operational dashboards",
      "Patient outcome tracking",
      "Revenue cycle analytics",
      "Predictive patient flow",
      "Custom KPI monitoring",
    ],
  },
  {
    id: "payments",
    icon: CreditCard,
    title: "Seamless Payments",
    subtitle: "Simplified Billing",
    description: "Handle all healthcare payments in one place. From insurance claims to patient payments, our platform makes financial transactions smooth and transparent.",
    color: "from-green-500 to-emerald-600",
    stats: [
      { value: "50+", label: "Payment Methods" },
      { value: "24hr", label: "Settlement" },
      { value: "0%", label: "Hidden Fees" },
    ],
    benefits: [
      "Multiple payment gateways",
      "Automated insurance billing",
      "Payment plans & EMI options",
      "Real-time transaction tracking",
      "Multi-currency support",
    ],
  },
];

const allFeatures = [
  {
    icon: BrainCircuit,
    title: "AI Diagnostics",
    desc: "ML-powered symptom analysis and diagnostic suggestions",
    category: "AI & Automation",
  },
  {
    icon: Microscope,
    title: "Lab Integration",
    desc: "Direct connection to diagnostic labs for instant results",
    category: "Integration",
  },
  {
    icon: Video,
    title: "Telemedicine",
    desc: "HD video consultations with screen sharing",
    category: "Communication",
  },
  {
    icon: Database,
    title: "Health Records",
    desc: "Blockchain-verified universal medical records",
    category: "Data Management",
  },
  {
    icon: Calendar,
    title: "Smart Scheduling",
    desc: "AI-optimized appointment booking system",
    category: "AI & Automation",
  },
  {
    icon: Pill,
    title: "E-Prescriptions",
    desc: "Digital prescriptions with pharmacy integration",
    category: "Clinical",
  },
  {
    icon: Bell,
    title: "Smart Alerts",
    desc: "Medication reminders and health notifications",
    category: "Communication",
  },
  {
    icon: Shield,
    title: "Insurance Claims",
    desc: "Automated claim submission and tracking",
    category: "Finance",
  },
  {
    icon: TestTube,
    title: "Lab Orders",
    desc: "Order and track diagnostic tests digitally",
    category: "Clinical",
  },
  {
    icon: Globe,
    title: "Medical Tourism",
    desc: "Cross-border healthcare coordination",
    category: "Global",
  },
  {
    icon: Languages,
    title: "Multi-language",
    desc: "Real-time translation in 50+ languages",
    category: "Accessibility",
  },
  {
    icon: Smartphone,
    title: "Mobile Apps",
    desc: "Native iOS and Android applications",
    category: "Platform",
  },
  {
    icon: QrCode,
    title: "Quick Check-in",
    desc: "Contactless hospital check-in via QR",
    category: "Patient Experience",
  },
  {
    icon: CreditCard,
    title: "Payment Gateway",
    desc: "Multi-currency payments and EMI options",
    category: "Finance",
  },
  {
    icon: BarChart3,
    title: "Analytics Suite",
    desc: "Real-time dashboards and custom reports",
    category: "Business Intelligence",
  },
  {
    icon: Workflow,
    title: "Workflow Engine",
    desc: "Customizable clinical and admin workflows",
    category: "AI & Automation",
  },
  {
    icon: Network,
    title: "Referral System",
    desc: "Seamless patient referrals between providers",
    category: "Clinical",
  },
  {
    icon: FileText,
    title: "Document Management",
    desc: "Secure storage and sharing of medical documents",
    category: "Data Management",
  },
  {
    icon: Scan,
    title: "OCR Scanning",
    desc: "Convert paper records to digital format",
    category: "AI & Automation",
  },
  {
    icon: MessageSquare,
    title: "Secure Messaging",
    desc: "HIPAA-compliant chat between patients & providers",
    category: "Communication",
  },
  {
    icon: Activity,
    title: "Vital Monitoring",
    desc: "Real-time tracking of patient vitals",
    category: "Clinical",
  },
  {
    icon: Blocks,
    title: "API Access",
    desc: "RESTful APIs for custom integrations",
    category: "Integration",
  },
  {
    icon: MonitorSmartphone,
    title: "Wearable Sync",
    desc: "Connect with fitness trackers and smartwatches",
    category: "Integration",
  },
  {
    icon: Users,
    title: "Family Accounts",
    desc: "Manage health records for entire family",
    category: "Patient Experience",
  },
];

const platformFeatures = [
  {
    category: "Patient Experience",
    icon: Heart,
    color: "from-rose-500 to-pink-600",
    features: [
      { icon: Smartphone, name: "Mobile App", desc: "iOS & Android apps for on-the-go access" },
      { icon: Bell, name: "Smart Notifications", desc: "Medication reminders & appointment alerts" },
      { icon: FileText, name: "E-Prescriptions", desc: "Digital prescriptions sent to any pharmacy" },
      { icon: CreditCard, name: "Easy Payments", desc: "Multiple payment options & installments" },
      { icon: Languages, name: "Multi-language", desc: "Support for 50+ languages" },
      { icon: QrCode, name: "Quick Check-in", desc: "Scan & check-in at hospitals" },
      { icon: Users, name: "Family Profiles", desc: "Manage health for your entire family" },
      { icon: Star, name: "Doctor Reviews", desc: "Rate and review healthcare providers" },
    ],
  },
  {
    category: "Doctor Tools",
    icon: Stethoscope,
    color: "from-emerald-500 to-teal-600",
    features: [
      { icon: LayoutDashboard, name: "Clinical Dashboard", desc: "All patient info at a glance" },
      { icon: Bot, name: "AI Assistant", desc: "Diagnostic suggestions & alerts" },
      { icon: Clipboard, name: "Digital Notes", desc: "Voice-to-text clinical notes" },
      { icon: Pill, name: "Drug Database", desc: "Comprehensive medication info" },
      { icon: Network, name: "Peer Network", desc: "Consult with specialists globally" },
      { icon: Award, name: "CME Credits", desc: "Track continuing education" },
      { icon: Video, name: "Telehealth Suite", desc: "Built-in video consultation tools" },
      { icon: Calendar, name: "Schedule Manager", desc: "Manage appointments efficiently" },
    ],
  },
  {
    category: "Hospital Admin",
    icon: Building2,
    color: "from-blue-500 to-indigo-600",
    features: [
      { icon: BarChart3, name: "Analytics Suite", desc: "Real-time operational insights" },
      { icon: Users, name: "Staff Management", desc: "Scheduling, roles & permissions" },
      { icon: Package, name: "Inventory", desc: "Medical supplies tracking" },
      { icon: Receipt, name: "Billing System", desc: "Automated invoicing & claims" },
      { icon: FileCheck, name: "Compliance", desc: "HIPAA, GDPR, JCI ready" },
      { icon: Siren, name: "Emergency Mode", desc: "Crisis management protocols" },
      { icon: TrendingUp, name: "Revenue Cycle", desc: "End-to-end financial management" },
      { icon: Gauge, name: "Performance KPIs", desc: "Track hospital performance metrics" },
    ],
  },
  {
    category: "Insurance & Claims",
    icon: Shield,
    color: "from-violet-500 to-purple-600",
    features: [
      { icon: ScanLine, name: "Auto Processing", desc: "AI-powered claim verification" },
      { icon: AlertCircle, name: "Fraud Detection", desc: "ML-based anomaly detection" },
      { icon: Timer, name: "Fast Settlement", desc: "48-hour claim processing" },
      { icon: Link2, name: "Provider Network", desc: "500+ hospital integrations" },
      { icon: PieChart, name: "Risk Analytics", desc: "Predictive risk modeling" },
      { icon: Verified, name: "Pre-auth", desc: "Instant pre-authorization" },
      { icon: FileText, name: "Policy Manager", desc: "Digital policy management" },
      { icon: Headphones, name: "Claims Support", desc: "24/7 claims assistance" },
    ],
  },
];

const securityFeatures = [
  {
    icon: Lock,
    title: "End-to-End Encryption",
    desc: "All data encrypted in transit and at rest using AES-256",
  },
  {
    icon: Fingerprint,
    title: "Biometric Auth",
    desc: "Face ID, Touch ID, and fingerprint authentication",
  },
  {
    icon: ShieldCheck,
    title: "HIPAA & GDPR",
    desc: "Fully compliant with global healthcare regulations",
  },
  {
    icon: Key,
    title: "Zero-Knowledge",
    desc: "We can't access your data - only you have the keys",
  },
  {
    icon: Eye,
    title: "Audit Trails",
    desc: "Complete logging of all data access and changes",
  },
  {
    icon: Server,
    title: "Geo-Redundancy",
    desc: "Data replicated across multiple secure data centers",
  },
  {
    icon: CircuitBoard,
    title: "SOC 2 Type II",
    desc: "Certified security controls and processes",
  },
  {
    icon: Radio,
    title: "DDoS Protection",
    desc: "Enterprise-grade protection against attacks",
  },
];

const integrations = [
  { name: "Epic", category: "EMR" },
  { name: "Cerner", category: "EMR" },
  { name: "Allscripts", category: "EMR" },
  { name: "Meditech", category: "EMR" },
  { name: "Stripe", category: "Payments" },
  { name: "PayPal", category: "Payments" },
  { name: "Razorpay", category: "Payments" },
  { name: "Twilio", category: "Communication" },
  { name: "AWS", category: "Cloud" },
  { name: "Azure", category: "Cloud" },
  { name: "Google Cloud", category: "Cloud" },
  { name: "Zoom", category: "Video" },
  { name: "Slack", category: "Collaboration" },
  { name: "Salesforce", category: "CRM" },
  { name: "SAP", category: "Enterprise" },
  { name: "Oracle", category: "Enterprise" },
  { name: "LabCorp", category: "Diagnostics" },
  { name: "Quest", category: "Diagnostics" },
];

const comparisonData = [
  { feature: "AI Diagnostics", carebrew: true, others: false },
  { feature: "Global Access (35+ Countries)", carebrew: true, others: false },
  { feature: "Blockchain Verification", carebrew: true, others: false },
  { feature: "Real-time Translation (50+ Languages)", carebrew: true, others: false },
  { feature: "24/7 Live Support", carebrew: true, others: "Limited" },
  { feature: "HIPAA, GDPR, JCI Compliant", carebrew: true, others: "Partial" },
  { feature: "Medical Tourism Support", carebrew: true, others: false },
  { feature: "Wearable Integration", carebrew: true, others: "Limited" },
  { feature: "Custom Enterprise Solutions", carebrew: true, others: true },
  { feature: "White-label Options", carebrew: true, others: false },
];

const upcomingFeatures = [
  {
    icon: Bot,
    title: "CareBrew AI Assistant",
    desc: "Conversational AI for health queries and symptom checking",
    eta: "Q2 2025",
  },
  {
    icon: Activity,
    title: "Wearable Hub",
    desc: "Centralized dashboard for all wearable device data",
    eta: "Q2 2025",
  },
  {
    icon: Truck,
    title: "Medicine Delivery",
    desc: "Same-day prescription delivery to your doorstep",
    eta: "Q3 2025",
  },
  {
    icon: Map,
    title: "Health Tourism Planner",
    desc: "AI-planned medical travel with accommodation booking",
    eta: "Q3 2025",
  },
  {
    icon: Satellite,
    title: "Remote Diagnostics",
    desc: "AI-powered diagnostic kits for rural areas",
    eta: "Q4 2025",
  },
  {
    icon: Blocks,
    title: "Healthcare Marketplace",
    desc: "Platform for third-party health apps and services",
    eta: "Q4 2025",
  },
];

const testimonials = [
  {
    quote: "CareBrew+ has transformed how we deliver patient care. The AI diagnostics alone have improved our accuracy by 40%.",
    author: "Dr. Sarah Chen",
    role: "Chief Medical Officer",
    org: "Mayo Clinic",
  },
  {
    quote: "The seamless integration with our existing EMR system made the transition incredibly smooth. Our staff loves it.",
    author: "James Wilson",
    role: "Hospital Administrator",
    org: "Cleveland Clinic",
  },
  {
    quote: "As a patient, having all my health records in one place that I can access from anywhere is a game-changer.",
    author: "Maria Rodriguez",
    role: "Patient",
    org: "San Francisco, CA",
  },
];

export function FeaturesContent() {
  const [activeFeature, setActiveFeature] = useState(mainFeatures[0].id);
  const [activeCategory, setActiveCategory] = useState(0);
  const [featureFilter, setFeatureFilter] = useState("All");

  const currentFeature = mainFeatures.find(f => f.id === activeFeature) || mainFeatures[0];

  const categories = ["All", ...Array.from(new Set(allFeatures.map(f => f.category)))];
  const filteredFeatures = featureFilter === "All"
    ? allFeatures
    : allFeatures.filter(f => f.category === featureFilter);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 via-transparent to-emerald-500/5" />
          <div className="absolute top-40 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-emerald-500/10 to-transparent rounded-full blur-3xl" />
          {/* Grid Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(34,197,94,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(34,197,94,0.02)_1px,transparent_1px)] bg-[size:50px_50px]" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Breadcrumb */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-sm text-muted-foreground mb-8"
          >
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground font-medium">Features</span>
          </motion.div>

          <div className="max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">100+ Powerful Features</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold mb-6 leading-tight">
                Everything You Need for
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary via-emerald-500 to-teal-500">
                  Modern Healthcare
                </span>
              </h1>

              <p className="text-xl text-muted-foreground mb-10 leading-relaxed max-w-3xl">
                From AI-powered diagnostics to seamless telemedicine, CareBrew+ brings you a comprehensive
                suite of features designed to transform healthcare delivery and patient experience.
              </p>

              {/* Hero Feature Pills */}
              <div className="flex flex-wrap gap-3 mb-10">
                {heroFeatures.map((feat, i) => (
                  <motion.div
                    key={feat.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border hover:border-primary/30 transition-colors"
                  >
                    <feat.icon className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{feat.label}</span>
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4">
                <Button variant="hero" size="lg" className="group">
                  <Play className="w-5 h-5 mr-2" />
                  Watch Demo
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button variant="outline" size="lg">
                  Start Free Trial
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-12 bg-muted/50 border-y border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "100+", label: "Features", icon: Sparkles },
              { value: "35+", label: "Countries", icon: Globe },
              { value: "99.9%", label: "Uptime", icon: Zap },
              { value: "24/7", label: "Support", icon: Headphones },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="flex items-center justify-center gap-2 mb-2">
                  <stat.icon className="w-5 h-5 text-primary" />
                  <span className="text-3xl font-bold">{stat.value}</span>
                </div>
                <p className="text-muted-foreground text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Features - Interactive */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Rocket className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Core Features</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Transformative Technology
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Discover the powerful features that make CareBrew+ the choice of leading healthcare providers worldwide
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Feature Tabs */}
            <div className="lg:col-span-1 space-y-3">
              {mainFeatures.map((feature, i) => (
                <motion.button
                  key={feature.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => setActiveFeature(feature.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl text-left transition-all ${
                    activeFeature === feature.id
                      ? "bg-card border-2 border-primary shadow-lg shadow-primary/10"
                      : "bg-card/50 border border-border hover:border-primary/30"
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center flex-shrink-0`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground truncate">{feature.subtitle}</p>
                  </div>
                  {activeFeature === feature.id && (
                    <ChevronRight className="w-5 h-5 text-primary flex-shrink-0" />
                  )}
                </motion.button>
              ))}
            </div>

            {/* Feature Details */}
            <div className="lg:col-span-2">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentFeature.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="bg-card border border-border rounded-3xl p-8 lg:p-10 h-full"
                >
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r ${currentFeature.color} text-white text-sm font-medium mb-6`}>
                    <currentFeature.icon className="w-4 h-4" />
                    {currentFeature.subtitle}
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-display font-bold mb-4">
                    {currentFeature.title}
                  </h3>

                  <p className="text-muted-foreground mb-8 leading-relaxed">
                    {currentFeature.description}
                  </p>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4 mb-8">
                    {currentFeature.stats.map((stat, i) => (
                      <div key={i} className="text-center p-4 rounded-xl bg-muted/50">
                        <div className="text-2xl font-bold text-primary">{stat.value}</div>
                        <div className="text-xs text-muted-foreground">{stat.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Benefits */}
                  <h4 className="font-semibold mb-4">Key Capabilities</h4>
                  <div className="grid sm:grid-cols-2 gap-3 mb-8">
                    {currentFeature.benefits.map((benefit, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Check className="w-4 h-4 text-primary" />
                        </div>
                        <span className="text-sm">{benefit}</span>
                      </div>
                    ))}
                  </div>

                  <Button variant="hero" className="group">
                    Learn More
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* All Features Grid */}
      <section className="py-20 lg:py-28 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Layers className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Complete Feature Set</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Explore All Features
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Browse our comprehensive feature catalog by category
            </p>
          </motion.div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFeatureFilter(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  featureFilter === cat
                    ? "bg-primary text-white"
                    : "bg-card border border-border hover:border-primary/30"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Features Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredFeatures.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 hover:shadow-lg transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">{feature.title}</h3>
                <p className="text-sm text-muted-foreground mb-2">{feature.desc}</p>
                <span className="text-xs text-primary font-medium">{feature.category}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Features Grid */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Users className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Role-Based Features</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Built for Every Stakeholder
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive tools designed for patients, doctors, hospitals, and insurers
            </p>
          </motion.div>

          {/* Category Tabs */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {platformFeatures.map((cat, i) => (
              <button
                key={cat.category}
                onClick={() => setActiveCategory(i)}
                className={`flex items-center gap-2 px-5 py-3 rounded-full transition-all ${
                  activeCategory === i
                    ? "bg-primary text-white shadow-lg shadow-primary/25"
                    : "bg-card border border-border hover:border-primary/30"
                }`}
              >
                <cat.icon className="w-5 h-5" />
                <span className="font-medium">{cat.category}</span>
              </button>
            ))}
          </div>

          {/* Features Grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {platformFeatures[activeCategory].features.map((feature, i) => (
                <motion.div
                  key={feature.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="group bg-card border border-border rounded-2xl p-6 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${platformFeatures[activeCategory].color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.name}</h3>
                  <p className="text-sm text-muted-foreground">{feature.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Shield className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Enterprise Security</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Bank-Grade Security for
                <span className="text-primary"> Your Health Data</span>
              </h2>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Your health data is sacred. We protect it with the same technology used by
                the world's leading financial institutions, plus healthcare-specific compliance.
              </p>

              <div className="flex flex-wrap gap-3 mb-8">
                {["HIPAA Certified", "GDPR Compliant", "SOC 2 Type II", "ISO 27001"].map((cert) => (
                  <div key={cert} className="flex items-center gap-2 px-4 py-2 rounded-full bg-card border border-border">
                    <BadgeCheck className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{cert}</span>
                  </div>
                ))}
              </div>

              <Button variant="hero" className="group">
                View Security Whitepaper
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 gap-4"
            >
              {securityFeatures.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-card border border-border rounded-2xl p-5 hover:border-primary/30 transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
                    <feature.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h4 className="font-semibold mb-1 text-sm">{feature.title}</h4>
                  <p className="text-xs text-muted-foreground">{feature.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Star className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Testimonials</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Loved by Healthcare Leaders
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, i) => (
              <motion.div
                key={testimonial.author}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-2xl p-6"
              >
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6 italic">"{testimonial.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center text-white font-bold">
                    {testimonial.author.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="font-semibold">{testimonial.author}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}, {testimonial.org}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section className="py-20 lg:py-28 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <GitBranch className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Integrations</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Works With Your Stack
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Seamlessly integrate with 100+ tools and systems you already use
            </p>
          </motion.div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {integrations.map((integration, i) => (
              <motion.div
                key={integration.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03 }}
                className="bg-card border border-border rounded-xl p-4 text-center hover:border-primary/30 hover:shadow-lg transition-all group cursor-pointer"
              >
                <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/10 transition-colors">
                  <Code className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <div className="font-medium text-sm">{integration.name}</div>
                <div className="text-xs text-muted-foreground">{integration.category}</div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Button variant="outline" size="lg">
              View All 100+ Integrations
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Target className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Why CareBrew+</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              See How We Compare
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              CareBrew+ offers capabilities that traditional healthcare platforms can't match
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto bg-card border border-border rounded-3xl overflow-hidden"
          >
            <div className="grid grid-cols-3 bg-muted/50 p-4 font-semibold">
              <div>Feature</div>
              <div className="text-center text-primary">CareBrew+</div>
              <div className="text-center text-muted-foreground">Others</div>
            </div>
            {comparisonData.map((row, i) => (
              <div key={row.feature} className={`grid grid-cols-3 p-4 items-center ${i % 2 === 0 ? '' : 'bg-muted/20'}`}>
                <div className="text-sm">{row.feature}</div>
                <div className="text-center">
                  {row.carebrew === true ? (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                      <Check className="w-5 h-5 text-primary" />
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">{String(row.carebrew)}</span>
                  )}
                </div>
                <div className="text-center">
                  {row.others === true ? (
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center mx-auto">
                      <Check className="w-5 h-5 text-muted-foreground" />
                    </div>
                  ) : row.others === false ? (
                    <span className="text-muted-foreground">—</span>
                  ) : (
                    <span className="text-sm text-muted-foreground">{row.others}</span>
                  )}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Coming Soon */}
      <section className="py-20 lg:py-28 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Rocket className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Roadmap 2025</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Coming Soon
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We're constantly innovating. Here's a sneak peek at what's next
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingFeatures.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-dashed border-primary/30 rounded-2xl p-6 relative overflow-hidden group"
              >
                <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                  {feature.eta}
                </div>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-emerald-500/20 border border-primary/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary via-emerald-500 to-teal-500" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.15),transparent_50%)]" />

            <div className="relative px-8 py-16 lg:px-16 lg:py-24 text-center text-white">
              <Sparkles className="w-16 h-16 mx-auto mb-6 opacity-90" />
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Ready to Experience the Future of Healthcare?
              </h2>
              <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
                Join thousands of healthcare providers who have transformed their practice with CareBrew+
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                  <Video className="w-5 h-5 mr-2" />
                  Watch Demo
                </Button>
              </div>

              <div className="mt-10 pt-8 border-t border-white/20 flex flex-wrap justify-center gap-8 text-sm">
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5" />
                  <span>14-day free trial</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5" />
                  <span>Cancel anytime</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
