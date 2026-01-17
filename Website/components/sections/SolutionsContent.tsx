'use client'

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, Users, Stethoscope, Shield, Globe, HeartPulse,
  ArrowRight, CheckCircle2, Sparkles, TrendingUp, Clock,
  FileCheck, Wallet, Brain, Activity, Lock, Zap, Target,
  BarChart3, MessageSquare, Calendar, Bell, Layers, Database,
  Workflow, Settings, PieChart, Award, ChevronRight, Play
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const industries = [
  {
    id: "hospitals",
    name: "Hospitals & Clinics",
    icon: Building2,
    color: "from-emerald-500 to-teal-600",
    description: "Transform hospital operations with intelligent management systems",
    challenges: [
      "Managing patient flow and bed occupancy",
      "Coordinating between departments",
      "Ensuring compliance and documentation",
      "Reducing operational costs"
    ],
    solutions: [
      "Smart bed management with real-time tracking",
      "Automated inter-department workflows",
      "Digital compliance documentation",
      "AI-powered resource optimization"
    ],
    stats: [
      { value: "40%", label: "Faster patient turnover" },
      { value: "60%", label: "Reduction in paperwork" },
      { value: "25%", label: "Cost savings" }
    ],
    caseStudy: {
      name: "Metro General Hospital",
      result: "Reduced average patient wait time from 45 minutes to 12 minutes",
      logo: "🏥"
    }
  },
  {
    id: "doctors",
    name: "Doctors & Specialists",
    icon: Stethoscope,
    color: "from-blue-500 to-indigo-600",
    description: "Empower physicians with tools for better patient outcomes",
    challenges: [
      "Managing complex patient histories",
      "Staying updated with latest treatments",
      "Balancing administrative and clinical work",
      "Coordinating with other specialists"
    ],
    solutions: [
      "Comprehensive patient timeline view",
      "AI-assisted diagnosis suggestions",
      "Voice-to-text documentation",
      "Secure specialist collaboration hub"
    ],
    stats: [
      { value: "50%", label: "Less documentation time" },
      { value: "35%", label: "More patient time" },
      { value: "90%", label: "Diagnosis accuracy" }
    ],
    caseStudy: {
      name: "Dr. Sarah Chen, Cardiologist",
      result: "Now sees 30% more patients while spending more time with each",
      logo: "👩‍⚕️"
    }
  },
  {
    id: "insurance",
    name: "Insurance Providers",
    icon: Shield,
    color: "from-purple-500 to-violet-600",
    description: "Streamline claims processing and fraud detection",
    challenges: [
      "Processing high volumes of claims",
      "Detecting fraudulent claims",
      "Managing provider networks",
      "Ensuring regulatory compliance"
    ],
    solutions: [
      "AI-powered claims auto-adjudication",
      "Real-time fraud detection algorithms",
      "Dynamic provider network management",
      "Automated compliance reporting"
    ],
    stats: [
      { value: "75%", label: "Faster claims processing" },
      { value: "90%", label: "Fraud detection rate" },
      { value: "45%", label: "Operational cost reduction" }
    ],
    caseStudy: {
      name: "HealthGuard Insurance",
      result: "Processes 10,000+ claims daily with 99.2% accuracy",
      logo: "🛡️"
    }
  },
  {
    id: "medical-tourism",
    name: "Medical Tourism",
    icon: Globe,
    color: "from-orange-500 to-red-600",
    description: "Connect international patients with world-class healthcare",
    challenges: [
      "Coordinating cross-border logistics",
      "Managing language barriers",
      "Ensuring treatment quality",
      "Handling international payments"
    ],
    solutions: [
      "End-to-end travel coordination",
      "Multi-language support with AI translation",
      "Verified provider quality ratings",
      "Multi-currency payment processing"
    ],
    stats: [
      { value: "150+", label: "Countries served" },
      { value: "50K+", label: "Patients facilitated" },
      { value: "4.9", label: "Average rating" }
    ],
    caseStudy: {
      name: "GlobalCare Agency",
      result: "Facilitated 5,000+ international procedures with 98% satisfaction",
      logo: "🌍"
    }
  },
  {
    id: "patients",
    name: "Patients & Families",
    icon: HeartPulse,
    color: "from-pink-500 to-rose-600",
    description: "Put patients in control of their healthcare journey",
    challenges: [
      "Understanding medical information",
      "Managing multiple appointments",
      "Tracking medications and treatments",
      "Communicating with care teams"
    ],
    solutions: [
      "Plain-language health summaries",
      "Smart appointment scheduling",
      "Medication reminders and tracking",
      "Secure messaging with providers"
    ],
    stats: [
      { value: "95%", label: "Patient satisfaction" },
      { value: "80%", label: "Medication adherence" },
      { value: "70%", label: "Fewer missed appointments" }
    ],
    caseStudy: {
      name: "The Johnson Family",
      result: "Managing chronic care for 3 family members seamlessly",
      logo: "👨‍👩‍👧‍👦"
    }
  }
];

const useCases = [
  {
    title: "Emergency Department Optimization",
    description: "Reduce wait times and improve patient outcomes with intelligent triage and resource allocation.",
    icon: Activity,
    benefits: ["Real-time bed tracking", "Smart triage protocols", "Automated escalations"],
    metric: "40% faster ED throughput"
  },
  {
    title: "Chronic Disease Management",
    description: "Comprehensive programs for diabetes, heart disease, and other chronic conditions.",
    icon: HeartPulse,
    benefits: ["Remote monitoring", "Care plan automation", "Patient engagement"],
    metric: "35% reduction in readmissions"
  },
  {
    title: "Surgical Workflow Management",
    description: "Optimize OR utilization and surgical team coordination for better outcomes.",
    icon: Calendar,
    benefits: ["OR scheduling optimization", "Team coordination", "Equipment tracking"],
    metric: "25% more procedures per OR"
  },
  {
    title: "Revenue Cycle Management",
    description: "Maximize reimbursements and minimize denials with intelligent billing.",
    icon: Wallet,
    benefits: ["Coding assistance", "Denial prevention", "Payment tracking"],
    metric: "15% increase in collections"
  },
  {
    title: "Population Health Analytics",
    description: "Identify at-risk populations and implement preventive care programs.",
    icon: PieChart,
    benefits: ["Risk stratification", "Care gap identification", "Outcome tracking"],
    metric: "50% better risk prediction"
  },
  {
    title: "Telehealth Integration",
    description: "Seamless virtual care delivery integrated with in-person workflows.",
    icon: MessageSquare,
    benefits: ["Video consultations", "Remote diagnostics", "E-prescriptions"],
    metric: "3x telehealth adoption"
  }
];

const integrations = [
  { name: "Epic", category: "EHR" },
  { name: "Cerner", category: "EHR" },
  { name: "MEDITECH", category: "EHR" },
  { name: "Allscripts", category: "EHR" },
  { name: "athenahealth", category: "EHR" },
  { name: "eClinicalWorks", category: "EHR" },
  { name: "Surescripts", category: "Pharmacy" },
  { name: "Quest Diagnostics", category: "Labs" },
  { name: "Labcorp", category: "Labs" },
  { name: "Stripe", category: "Payments" },
  { name: "Change Healthcare", category: "Claims" },
  { name: "Availity", category: "Claims" }
];

const implementationSteps = [
  {
    step: 1,
    title: "Discovery & Assessment",
    description: "We analyze your current workflows, systems, and challenges to create a tailored implementation plan.",
    duration: "1-2 weeks",
    icon: Target
  },
  {
    step: 2,
    title: "Configuration & Integration",
    description: "Our team configures CareBrew+ for your specific needs and integrates with your existing systems.",
    duration: "2-4 weeks",
    icon: Settings
  },
  {
    step: 3,
    title: "Training & Onboarding",
    description: "Comprehensive training for all user roles with hands-on practice and ongoing support.",
    duration: "1-2 weeks",
    icon: Users
  },
  {
    step: 4,
    title: "Go-Live & Optimization",
    description: "We ensure a smooth launch and continuously optimize based on real-world usage data.",
    duration: "Ongoing",
    icon: Zap
  }
];

export function SolutionsContent() {
  const [selectedIndustry, setSelectedIndustry] = useState(industries[0]);
  const [hoveredUseCase, setHoveredUseCase] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8881_1px,transparent_1px),linear-gradient(to_bottom,#8881_1px,transparent_1px)] bg-[size:40px_40px]" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              Healthcare Solutions for Every Stakeholder
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              Transforming Healthcare,
              <span className="block mt-2 bg-gradient-to-r from-primary via-emerald-500 to-teal-500 bg-clip-text text-transparent">
                One Solution at a Time
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Whether you're a hospital administrator, physician, insurance provider, or patient,
              CareBrew+ has tailored solutions to address your unique challenges.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button variant="hero" size="lg" className="shadow-lg shadow-primary/25">
                Schedule Demo
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button variant="outline" size="lg" className="group">
                <Play className="w-4 h-4 mr-2" />
                Watch Overview
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="mt-12 pt-8 border-t border-border">
              <p className="text-sm text-muted-foreground mb-4">Trusted by leading healthcare organizations</p>
              <div className="flex flex-wrap items-center justify-center gap-8">
                {[
                  { value: "500+", label: "Healthcare Facilities" },
                  { value: "2M+", label: "Patients Served" },
                  { value: "50+", label: "Countries" },
                  { value: "99.9%", label: "Uptime SLA" }
                ].map((stat, i) => (
                  <div key={i} className="text-center">
                    <div className="text-2xl font-bold text-primary">{stat.value}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Industry Solutions Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Solutions by Industry
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Explore how CareBrew+ addresses the unique challenges faced by different healthcare stakeholders
            </p>
          </motion.div>

          {/* Industry Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {industries.map((industry) => {
              const IconComponent = industry.icon;
              const isSelected = selectedIndustry.id === industry.id;
              return (
                <button
                  key={industry.id}
                  onClick={() => setSelectedIndustry(industry)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 ${
                    isSelected
                      ? "bg-primary text-white shadow-lg shadow-primary/25"
                      : "bg-background hover:bg-muted border border-border"
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                  {industry.name}
                </button>
              );
            })}
          </div>

          {/* Selected Industry Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedIndustry.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="grid lg:grid-cols-2 gap-8"
            >
              {/* Left - Info */}
              <div className="space-y-6">
                <div className={`inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-gradient-to-r ${selectedIndustry.color} text-white`}>
                  <selectedIndustry.icon className="w-5 h-5" />
                  <span className="font-semibold">{selectedIndustry.name}</span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold">
                  {selectedIndustry.description}
                </h3>

                {/* Challenges & Solutions */}
                <div className="grid sm:grid-cols-2 gap-6">
                  <div className="p-5 rounded-xl bg-red-500/5 border border-red-500/10">
                    <h4 className="font-semibold text-red-600 dark:text-red-400 mb-3 flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      Challenges
                    </h4>
                    <ul className="space-y-2">
                      {selectedIndustry.challenges.map((challenge, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-red-500 mt-1">•</span>
                          {challenge}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-5 rounded-xl bg-primary/5 border border-primary/10">
                    <h4 className="font-semibold text-primary mb-3 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Our Solutions
                    </h4>
                    <ul className="space-y-2">
                      {selectedIndustry.solutions.map((solution, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-primary mt-1">✓</span>
                          {solution}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex flex-wrap gap-4">
                  {selectedIndustry.stats.map((stat, i) => (
                    <div key={i} className="flex-1 min-w-[100px] p-4 rounded-xl bg-background border border-border text-center">
                      <div className="text-2xl font-bold text-primary">{stat.value}</div>
                      <div className="text-xs text-muted-foreground">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right - Case Study Card */}
              <div className="relative">
                <div className="sticky top-24">
                  <div className={`relative p-8 rounded-2xl bg-gradient-to-br ${selectedIndustry.color} text-white overflow-hidden`}>
                    {/* Background Pattern */}
                    <div className="absolute inset-0 opacity-10">
                      <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.1)_50%,transparent_75%)] bg-[length:20px_20px]" />
                    </div>

                    <div className="relative">
                      <div className="flex items-center gap-2 mb-6">
                        <Award className="w-5 h-5" />
                        <span className="text-sm font-medium opacity-90">Success Story</span>
                      </div>

                      <div className="text-6xl mb-4">{selectedIndustry.caseStudy.logo}</div>

                      <h4 className="text-xl font-bold mb-2">
                        {selectedIndustry.caseStudy.name}
                      </h4>

                      <p className="text-white/90 mb-6">
                        {selectedIndustry.caseStudy.result}
                      </p>

                      <Button variant="secondary" className="w-full bg-white/20 hover:bg-white/30 text-white border-0">
                        Read Full Case Study
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </div>

                  <div className="mt-4 p-4 rounded-xl bg-background border border-border">
                    <p className="text-sm text-muted-foreground text-center">
                      Want similar results?{" "}
                      <Link href="/contact" className="text-primary font-medium hover:underline">
                        Let's talk
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Proven Use Cases
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Discover how healthcare organizations are using CareBrew+ to solve real-world challenges
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {useCases.map((useCase, index) => {
              const IconComponent = useCase.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  onMouseEnter={() => setHoveredUseCase(index)}
                  onMouseLeave={() => setHoveredUseCase(null)}
                  className="group relative p-6 rounded-2xl bg-background border border-border hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{useCase.title}</h3>
                      <p className="text-sm text-muted-foreground">{useCase.description}</p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    {useCase.benefits.map((benefit, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                        <span className="text-muted-foreground">{benefit}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-border">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Impact</span>
                      <span className="text-sm font-semibold text-primary">{useCase.metric}</span>
                    </div>
                  </div>

                  {/* Hover Effect */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: hoveredUseCase === index ? 1 : 0 }}
                    className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/5 to-transparent pointer-events-none"
                  />
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Integration Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Seamless Integrations
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              CareBrew+ integrates with your existing healthcare systems for a unified experience
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {integrations.map((integration, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 rounded-xl bg-background border border-border hover:border-primary/30 hover:shadow-lg transition-all text-center group"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-2 group-hover:bg-primary/20 transition-colors">
                    <Database className="w-5 h-5 text-primary" />
                  </div>
                  <div className="font-medium text-sm">{integration.name}</div>
                  <div className="text-xs text-muted-foreground">{integration.category}</div>
                </motion.div>
              ))}
            </div>

            <div className="mt-8 text-center">
              <p className="text-sm text-muted-foreground mb-4">
                Don't see your system? We support custom integrations via HL7 FHIR, REST APIs, and more.
              </p>
              <Button variant="outline">
                View All Integrations
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Implementation Process */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Your Path to Success
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our proven implementation methodology ensures a smooth transition with minimal disruption
            </p>
          </motion.div>

          <div className="max-w-5xl mx-auto">
            <div className="grid md:grid-cols-4 gap-6">
              {implementationSteps.map((step, index) => {
                const IconComponent = step.icon;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="relative"
                  >
                    {/* Connector Line */}
                    {index < implementationSteps.length - 1 && (
                      <div className="hidden md:block absolute top-8 left-1/2 w-full h-0.5 bg-gradient-to-r from-primary/50 to-primary/20" />
                    )}

                    <div className="relative p-6 rounded-2xl bg-background border border-border hover:border-primary/50 transition-colors text-center">
                      {/* Step Number */}
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center">
                        {step.step}
                      </div>

                      <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <IconComponent className="w-7 h-7 text-primary" />
                      </div>

                      <h3 className="font-semibold mb-2">{step.title}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{step.description}</p>

                      <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                        <Clock className="w-3 h-3" />
                        {step.duration}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ROI Calculator Section */}
      <section className="py-20 bg-gradient-to-br from-primary/5 via-background to-primary/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center p-8 sm:p-12 rounded-3xl bg-background border border-border shadow-xl"
            >
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <TrendingUp className="w-8 h-8 text-primary" />
              </div>

              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Calculate Your ROI
              </h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                See how much time and money your organization can save with CareBrew+.
                Our customers typically see ROI within the first 6 months.
              </p>

              <div className="grid sm:grid-cols-3 gap-6 mb-8">
                <div className="p-4 rounded-xl bg-muted/50">
                  <div className="text-3xl font-bold text-primary mb-1">$2.5M</div>
                  <div className="text-sm text-muted-foreground">Avg. Annual Savings</div>
                </div>
                <div className="p-4 rounded-xl bg-muted/50">
                  <div className="text-3xl font-bold text-primary mb-1">340%</div>
                  <div className="text-sm text-muted-foreground">Average ROI</div>
                </div>
                <div className="p-4 rounded-xl bg-muted/50">
                  <div className="text-3xl font-bold text-primary mb-1">6 mo</div>
                  <div className="text-sm text-muted-foreground">Payback Period</div>
                </div>
              </div>

              <Button variant="hero" size="lg" className="shadow-lg shadow-primary/25">
                Get Custom ROI Analysis
                <BarChart3 className="w-4 h-4 ml-2" />
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-emerald-600 to-teal-700 p-8 sm:p-12 lg:p-16"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,white_1px,transparent_1px)] bg-[size:20px_20px]" />
            </div>

            <div className="relative max-w-3xl mx-auto text-center text-white">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
                Ready to Transform Your Healthcare Operations?
              </h2>
              <p className="text-lg text-white/90 mb-8">
                Join 500+ healthcare organizations already using CareBrew+ to deliver
                better care while reducing costs.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 shadow-xl">
                  Schedule a Demo
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                  Contact Sales
                </Button>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-white/80">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Free demo</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>No commitment</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Custom solutions</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
