'use client'

import { motion } from "framer-motion";
import {
  ArrowRight, Sparkles, ChevronRight, Building2,
  Users, Stethoscope, CreditCard, CheckCircle, BarChart3,
  Calendar, Monitor, Shield, Percent, Clock, Zap,
  Heart, Star, TrendingUp, Activity, FileText, Settings,
  Bell, Globe, Award, Play, Bed, LineChart, PieChart,
  Layers, Target, Briefcase
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const features = [
  { icon: Users, title: "Patient Lifecycle Management", desc: "Comprehensive patient journey from admission to discharge. Track patient flow, manage bed allocation, and optimize care pathways with real-time visibility." },
  { icon: Stethoscope, title: "Doctor & Staff Management", desc: "Manage schedules, credentials, performance tracking, and workload distribution. Automated roster planning and leave management." },
  { icon: CreditCard, title: "Revenue Cycle Management", desc: "End-to-end billing automation from charge capture to collections. Reduce claim denials by 40% with AI-powered coding assistance." },
  { icon: Shield, title: "Compliance & Quality", desc: "HIPAA, GDPR, and JCI compliant with automated auditing. Quality metrics tracking and incident reporting workflows." },
  { icon: BarChart3, title: "Business Intelligence", desc: "Real-time KPIs, predictive analytics, and custom dashboards. Make data-driven decisions with actionable insights." },
  { icon: Calendar, title: "Resource Planning", desc: "AI-powered scheduling for OR, equipment, and staff. Optimize utilization and reduce wait times by up to 30%." },
  { icon: Bed, title: "Bed Management", desc: "Real-time bed tracking, predictive discharge planning, and housekeeping coordination. Maximize occupancy efficiency." },
  { icon: LineChart, title: "Financial Analytics", desc: "Comprehensive financial reporting, cost analysis, and profitability tracking by department, service line, and physician." },
];

const metrics = [
  { value: "40%", label: "Efficiency Gain", icon: Percent, desc: "Average operational improvement" },
  { value: "500+", label: "Partner Hospitals", icon: Building2, desc: "Worldwide network" },
  { value: "100%", label: "Compliance Rate", icon: Shield, desc: "Regulatory compliance" },
  { value: "2hrs", label: "Time Saved Daily", icon: Clock, desc: "Per administrator" },
];

const modules = [
  { name: "Patient Management", icon: Users },
  { name: "Clinical Operations", icon: Stethoscope },
  { name: "Financial Management", icon: CreditCard },
  { name: "HR & Workforce", icon: Briefcase },
  { name: "Quality & Compliance", icon: Shield },
  { name: "Analytics & BI", icon: BarChart3 },
  { name: "Supply Chain", icon: Layers },
  { name: "Facility Management", icon: Building2 },
];

const testimonials = [
  {
    name: "Dr. Robert Thompson",
    role: "CEO",
    hospital: "Metropolitan Health System",
    location: "United States",
    image: "RT",
    text: "CareBrew+ transformed our operations. We reduced patient wait times by 35% and improved our revenue cycle efficiency dramatically.",
    rating: 5,
  },
  {
    name: "Sarah Anderson",
    role: "COO",
    hospital: "European Medical Center",
    location: "Germany",
    image: "SA",
    text: "The analytics dashboard gives us insights we never had before. We can now make data-driven decisions in real-time.",
    rating: 5,
  },
  {
    name: "Dr. Yuki Tanaka",
    role: "Medical Director",
    hospital: "Tokyo General Hospital",
    location: "Japan",
    image: "YT",
    text: "Compliance management used to be a nightmare. Now it's automated and we're always audit-ready. Incredible peace of mind.",
    rating: 5,
  },
];

const caseStudies = [
  {
    hospital: "City Medical Center",
    location: "New York, USA",
    beds: "500+",
    improvement: "45%",
    metric: "Operational Efficiency",
  },
  {
    hospital: "Royal Healthcare",
    location: "London, UK",
    beds: "300+",
    improvement: "60%",
    metric: "Claims Processing",
  },
  {
    hospital: "Asia Pacific Hospital",
    location: "Singapore",
    beds: "400+",
    improvement: "38%",
    metric: "Patient Satisfaction",
  },
];

export function HospitalPortalContent() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero - Dashboard Preview Style */}
      <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-32 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
        <div className="absolute top-40 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-primary/5 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-20 w-[400px] h-[400px] bg-gradient-to-tr from-emerald-500/5 to-transparent rounded-full blur-3xl" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-sm text-muted-foreground mb-8"
          >
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <Link href="/#products" className="hover:text-primary transition-colors">Products</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground font-medium">Hospital Admin Portal</span>
          </motion.div>

          <div className="text-center max-w-4xl mx-auto mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Monitor className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Enterprise Dashboard</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold mb-6 leading-tight">
                Operational Excellence
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-500">Redefined</span>
              </h1>

              <p className="text-lg lg:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
                Transform your hospital operations with intelligent automation, real-time analytics, and seamless compliance management. The complete solution for modern healthcare administration.
              </p>

              <div className="flex flex-wrap justify-center gap-4 mb-12">
                <Button variant="hero" size="lg" className="group text-base">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Request Demo
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button variant="outline" size="lg" className="text-base">
                  <Play className="w-5 h-5 mr-2" />
                  Watch Overview
                </Button>
              </div>
            </motion.div>

            {/* Metrics Bar */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {metrics.map((metric, i) => (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-5 hover:border-primary/30 hover:shadow-lg transition-all group"
                >
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-emerald-500/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <metric.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-3xl font-bold mb-1">{metric.value}</div>
                  <div className="text-sm font-medium mb-0.5">{metric.label}</div>
                  <div className="text-xs text-muted-foreground">{metric.desc}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Modules Overview */}
      <section className="py-16 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h3 className="text-xl font-semibold mb-2">Complete Hospital Management Suite</h3>
            <p className="text-muted-foreground">8 integrated modules for comprehensive operations</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {modules.map((module, i) => (
              <motion.div
                key={module.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-card border border-border rounded-xl p-4 text-center hover:border-primary/30 hover:shadow-lg transition-all group"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-2 group-hover:bg-primary/20 transition-colors">
                  <module.icon className="w-5 h-5 text-primary" />
                </div>
                <span className="text-xs font-medium">{module.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Powerful Features</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Everything You Need to Run a Hospital
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive tools for managing every aspect of hospital operations, from patient care to financial performance
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className={`group bg-card border border-border rounded-2xl p-6 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 ${
                  i === 0 || i === 7 ? 'lg:col-span-2' : ''
                }`}
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-emerald-500/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard Preview Section */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-muted/30 to-background relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-primary/5 to-transparent rounded-full blur-3xl" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <BarChart3 className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Real-Time Analytics</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Data-Driven Decision Making
              </h2>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Get instant visibility into every aspect of your hospital operations. Custom dashboards, predictive analytics, and actionable insights help you make informed decisions faster.
              </p>

              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <PieChart className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Custom Dashboards</h4>
                    <p className="text-sm text-muted-foreground">Build personalized views for different roles and departments</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Predictive Analytics</h4>
                    <p className="text-sm text-muted-foreground">Forecast patient volumes, resource needs, and financial performance</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bell className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Smart Alerts</h4>
                    <p className="text-sm text-muted-foreground">Automated notifications for KPI deviations and critical events</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="bg-card border border-border rounded-2xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="font-semibold">Operations Dashboard</div>
                    <div className="text-xs text-muted-foreground">Real-time overview</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-xs text-muted-foreground">Live</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-primary">87%</div>
                    <div className="text-xs text-muted-foreground">Bed Occupancy</div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-primary">142</div>
                    <div className="text-xs text-muted-foreground">Active Patients</div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-primary">24</div>
                    <div className="text-xs text-muted-foreground">Pending Admits</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Revenue Today</span>
                    <span className="font-semibold">$284,500</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full w-[72%] bg-gradient-to-r from-primary to-emerald-500 rounded-full" />
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>72% of daily target</span>
                    <span className="text-primary">+12% vs yesterday</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Case Studies */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Award className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Success Stories</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Trusted by Leading Hospitals
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              See how hospitals around the world have transformed their operations with CareBrew+
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {caseStudies.map((study, i) => (
              <motion.div
                key={study.hospital}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-gradient-to-br from-primary/5 to-emerald-500/5 border border-primary/20 rounded-2xl p-6 hover:shadow-lg transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <Building2 className="w-10 h-10 text-primary" />
                  <span className="text-sm font-medium text-muted-foreground">{study.beds} beds</span>
                </div>
                <h3 className="text-lg font-semibold mb-1">{study.hospital}</h3>
                <p className="text-sm text-muted-foreground mb-4">{study.location}</p>
                <div className="pt-4 border-t border-border">
                  <div className="text-3xl font-bold text-primary mb-1">{study.improvement}</div>
                  <div className="text-sm text-muted-foreground">{study.metric} Improvement</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 lg:py-28 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Heart className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Testimonials</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              What Hospital Leaders Say
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, i) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-2xl p-6 hover:border-primary/30 hover:shadow-lg transition-all"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, j) => (
                    <Star key={j} className="w-5 h-5 fill-yellow-500 text-yellow-500" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6 leading-relaxed">"{testimonial.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center text-white font-bold">
                    {testimonial.image}
                  </div>
                  <div>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-primary">{testimonial.role}</div>
                    <div className="text-xs text-muted-foreground">{testimonial.hospital}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Integration & Compliance */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Shield className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Enterprise Ready</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Built for Enterprise Healthcare
              </h2>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                CareBrew+ is designed for the demanding requirements of modern hospitals. Enterprise-grade security, global compliance, and seamless integration with existing systems.
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-card border border-border rounded-xl p-4">
                  <Shield className="w-8 h-8 text-primary mb-3" />
                  <h4 className="font-semibold mb-1">HIPAA Compliant</h4>
                  <p className="text-xs text-muted-foreground">Full regulatory compliance</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-4">
                  <Globe className="w-8 h-8 text-primary mb-3" />
                  <h4 className="font-semibold mb-1">GDPR Ready</h4>
                  <p className="text-xs text-muted-foreground">EU data protection</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-4">
                  <Award className="w-8 h-8 text-primary mb-3" />
                  <h4 className="font-semibold mb-1">JCI Standards</h4>
                  <p className="text-xs text-muted-foreground">International accreditation</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-4">
                  <Settings className="w-8 h-8 text-primary mb-3" />
                  <h4 className="font-semibold mb-1">HL7/FHIR</h4>
                  <p className="text-xs text-muted-foreground">Standard integrations</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="bg-gradient-to-br from-primary/10 to-emerald-500/10 border border-primary/20 rounded-3xl p-8 lg:p-12">
                <div className="text-center mb-8">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center mx-auto mb-4">
                    <Shield className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Security First</h3>
                  <p className="text-sm text-muted-foreground">Enterprise-grade protection for your data</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-3 bg-card/50 backdrop-blur-sm rounded-lg p-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="text-sm">256-bit AES encryption at rest</span>
                  </div>
                  <div className="flex items-center gap-3 bg-card/50 backdrop-blur-sm rounded-lg p-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="text-sm">TLS 1.3 for data in transit</span>
                  </div>
                  <div className="flex items-center gap-3 bg-card/50 backdrop-blur-sm rounded-lg p-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="text-sm">SOC 2 Type II certified</span>
                  </div>
                  <div className="flex items-center gap-3 bg-card/50 backdrop-blur-sm rounded-lg p-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span className="text-sm">Annual penetration testing</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-28 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary via-emerald-500 to-teal-500" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]" />

            <div className="relative px-8 py-16 lg:px-16 lg:py-24 text-center text-white">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
              >
                <Building2 className="w-16 h-16 mx-auto mb-6 opacity-80" />
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                  Ready to Modernize Your Hospital?
                </h2>
                <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
                  Schedule a personalized demo and see how CareBrew+ can transform your hospital operations. Our team will show you exactly how to achieve 40%+ efficiency gains.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 text-base">
                    <Sparkles className="w-5 h-5 mr-2" />
                    Schedule Free Demo
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-base">
                    View Pricing
                  </Button>
                </div>

                <div className="mt-10 pt-10 border-t border-white/20 flex flex-wrap justify-center gap-8">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Free consultation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Custom implementation plan</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>ROI analysis included</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
