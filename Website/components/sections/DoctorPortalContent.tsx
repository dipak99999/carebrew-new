'use client'

import { motion } from "framer-motion";
import {
  ArrowRight, Sparkles, ChevronRight, Stethoscope,
  ClipboardList, FileText, Eye, Video, Award, Users,
  Tablet, TrendingUp, CheckCircle, Zap, Brain, Shield,
  Clock, Globe, Star, MessageSquare, Calendar, Heart,
  Microscope, Activity, BookOpen, Play, Monitor, Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const features = [
  { icon: ClipboardList, title: "Smart Patient Cases", desc: "Access comprehensive patient histories with AI-organized medical records, lab results, and imaging. Get instant summaries and risk assessments." },
  { icon: Brain, title: "AI Diagnostic Assistant", desc: "Leverage advanced AI to analyze symptoms, suggest differential diagnoses, and recommend evidence-based treatment protocols." },
  { icon: Eye, title: "Advanced Imaging Viewer", desc: "State-of-the-art DICOM viewer with AI-enhanced analysis for X-rays, CT scans, MRIs, and ultrasounds. Annotate and share with colleagues." },
  { icon: Video, title: "HD Video Consultations", desc: "Crystal-clear telemedicine platform with real-time translation in 50+ languages. Screen sharing and virtual examination tools included." },
  { icon: Award, title: "Credentials & Portfolio", desc: "Showcase your certifications, publications, and achievements. Build trust with patients through verified credentials." },
  { icon: Users, title: "Global Peer Network", desc: "Connect and collaborate with specialists worldwide. Get second opinions, refer patients, and share knowledge." },
  { icon: FileText, title: "Smart Documentation", desc: "AI-powered clinical notes with voice-to-text. Auto-generate discharge summaries, referral letters, and prescriptions." },
  { icon: Calendar, title: "Intelligent Scheduling", desc: "Smart appointment management with buffer times, patient prioritization, and automatic conflict resolution." },
];

const benefits = [
  { icon: Brain, title: "AI-Powered Diagnostics", desc: "98.7% accuracy with AI assistance" },
  { icon: Shield, title: "Seamless EMR Integration", desc: "Works with 500+ EMR systems" },
  { icon: Video, title: "Secure Telemedicine", desc: "HIPAA compliant video platform" },
  { icon: FileText, title: "Auto Documentation", desc: "Save 2+ hours daily" },
];

const stats = [
  { value: "50K+", label: "Registered Doctors", icon: Stethoscope },
  { value: "98.7%", label: "Diagnosis Accuracy", icon: TrendingUp },
  { value: "1M+", label: "Cases Reviewed", icon: ClipboardList },
  { value: "150+", label: "Countries", icon: Globe },
];

const testimonials = [
  {
    name: "Dr. James Wilson",
    specialty: "Cardiologist",
    location: "United Kingdom",
    image: "JW",
    text: "The AI diagnostic assistant has transformed my practice. It catches subtle patterns I might miss and helps me provide better care for my patients.",
    rating: 5,
  },
  {
    name: "Dr. Priya Sharma",
    specialty: "Oncologist",
    location: "India",
    image: "PS",
    text: "The peer network feature is invaluable. I can get second opinions from top specialists around the world within hours.",
    rating: 5,
  },
  {
    name: "Dr. Michael Chen",
    specialty: "Surgeon",
    location: "Singapore",
    image: "MC",
    text: "Documentation used to take hours. Now with smart notes, I spend that time with patients instead. Incredible time-saver.",
    rating: 5,
  },
];

const specialties = [
  "Cardiology", "Oncology", "Neurology", "Orthopedics",
  "Pediatrics", "Dermatology", "Psychiatry", "Radiology",
  "Surgery", "Internal Medicine", "Emergency", "OB/GYN"
];

const integrations = [
  "Epic", "Cerner", "Allscripts", "Meditech", "athenahealth", "NextGen"
];

export function DoctorPortalContent() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero - Asymmetric Professional Design */}
      <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-32 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent" />
        <div className="absolute top-20 right-20 w-[500px] h-[500px] bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-gradient-to-tr from-emerald-500/10 to-transparent rounded-full blur-3xl" />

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
            <span className="text-foreground font-medium">Doctor Portal</span>
          </motion.div>

          <div className="grid lg:grid-cols-5 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-3"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Tablet className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Web + Tablet + Mobile</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold mb-6 leading-tight">
                Excellence in
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-500">Every Diagnosis</span>
              </h1>

              <p className="text-lg lg:text-xl text-muted-foreground mb-8 max-w-xl leading-relaxed">
                Empower your practice with AI-assisted diagnostics, seamless patient management, and global collaboration tools designed for modern healthcare professionals.
              </p>

              <div className="flex flex-wrap gap-4 mb-10">
                <Button variant="hero" size="lg" className="group text-base">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button variant="outline" size="lg" className="group text-base">
                  <Play className="w-5 h-5 mr-2" />
                  Schedule Demo
                </Button>
              </div>

              {/* Quick Benefits */}
              <div className="grid grid-cols-2 gap-4">
                {benefits.map((benefit, i) => (
                  <motion.div
                    key={benefit.title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <benefit.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">{benefit.title}</div>
                      <div className="text-xs text-muted-foreground">{benefit.desc}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Stats Column */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="lg:col-span-2 space-y-4"
            >
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-6 hover:border-primary/30 hover:shadow-lg transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-emerald-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <stat.icon className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                      <div className="text-3xl font-bold">{stat.value}</div>
                      <div className="text-sm text-muted-foreground">{stat.label}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Specialties Section */}
      <section className="py-16 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <p className="text-sm text-muted-foreground uppercase tracking-wider mb-2">Trusted by specialists across</p>
            <h3 className="text-xl font-semibold">All Medical Specialties</h3>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {specialties.map((specialty, i) => (
              <motion.div
                key={specialty}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03 }}
                className="px-4 py-2 bg-card border border-border rounded-full text-sm hover:border-primary/30 hover:bg-primary/5 transition-all cursor-default"
              >
                {specialty}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features - Premium Grid */}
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
              <span className="text-sm font-medium text-primary">Powerful Clinical Tools</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Everything for Modern Practice
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive tools designed to help you deliver exceptional patient care while saving time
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
                  i === 0 || i === 3 ? 'lg:col-span-2' : ''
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

      {/* AI Diagnostic Feature Highlight */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-muted/30 to-background relative overflow-hidden">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-3xl" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-2 lg:order-1"
            >
              <div className="bg-card border border-border rounded-2xl p-8 shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold">AI Diagnostic Assistant</div>
                    <div className="text-xs text-muted-foreground">Analyzing symptoms...</div>
                  </div>
                  <div className="ml-auto w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                </div>

                <div className="space-y-4 mb-6">
                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="text-sm font-medium mb-2">Patient Symptoms</div>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">Chest pain</span>
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">Shortness of breath</span>
                      <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-full">Fatigue</span>
                    </div>
                  </div>

                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="text-sm font-medium mb-2">AI Suggested Diagnoses</div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Angina Pectoris</span>
                        <span className="text-sm text-primary font-medium">87%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full w-[87%] bg-gradient-to-r from-primary to-emerald-500 rounded-full" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button size="sm" className="flex-1">View Full Analysis</Button>
                  <Button size="sm" variant="outline">Get Second Opinion</Button>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-1 lg:order-2"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Brain className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">AI-Powered</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Diagnose with Confidence
              </h2>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Our AI diagnostic assistant analyzes patient data, medical literature, and similar cases to provide evidence-based suggestions. It's like having a team of specialists at your fingertips.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Microscope className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Evidence-Based Suggestions</h4>
                    <p className="text-sm text-muted-foreground">Recommendations backed by latest medical research and clinical guidelines</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Activity className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Real-Time Analysis</h4>
                    <p className="text-sm text-muted-foreground">Instant processing of symptoms, vitals, and test results</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Continuous Learning</h4>
                    <p className="text-sm text-muted-foreground">AI improves with every case, learning from global medical data</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* EMR Integration Section */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Monitor className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Seamless Integration</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Works With Your Existing Systems
              </h2>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                CareBrew+ integrates seamlessly with major EMR/EHR systems. No need to change your workflow – we adapt to yours.
              </p>

              <div className="grid grid-cols-3 gap-4 mb-8">
                {integrations.map((integration, i) => (
                  <motion.div
                    key={integration}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-card border border-border rounded-xl p-4 text-center hover:border-primary/30 transition-all"
                  >
                    <span className="font-medium text-sm">{integration}</span>
                  </motion.div>
                ))}
              </div>

              <p className="text-sm text-muted-foreground">
                + 500 more EMR systems supported through our universal API
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 gap-4"
            >
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-primary/10 to-emerald-500/10 border border-primary/20 rounded-2xl p-6">
                  <Lock className="w-8 h-8 text-primary mb-4" />
                  <h4 className="font-semibold mb-2">HIPAA Compliant</h4>
                  <p className="text-sm text-muted-foreground">Full compliance with healthcare data regulations</p>
                </div>
                <div className="bg-card border border-border rounded-2xl p-6">
                  <Zap className="w-8 h-8 text-primary mb-4" />
                  <h4 className="font-semibold mb-2">Quick Setup</h4>
                  <p className="text-sm text-muted-foreground">Connect your EMR in under 10 minutes</p>
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="bg-card border border-border rounded-2xl p-6">
                  <Shield className="w-8 h-8 text-primary mb-4" />
                  <h4 className="font-semibold mb-2">Data Security</h4>
                  <p className="text-sm text-muted-foreground">Enterprise-grade encryption and security</p>
                </div>
                <div className="bg-gradient-to-br from-primary/10 to-emerald-500/10 border border-primary/20 rounded-2xl p-6">
                  <Clock className="w-8 h-8 text-primary mb-4" />
                  <h4 className="font-semibold mb-2">24/7 Sync</h4>
                  <p className="text-sm text-muted-foreground">Real-time data synchronization</p>
                </div>
              </div>
            </motion.div>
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
              Trusted by Doctors Worldwide
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              See how CareBrew+ is helping healthcare professionals deliver better patient care
            </p>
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
                    <div className="text-sm text-primary">{testimonial.specialty}</div>
                    <div className="text-xs text-muted-foreground">{testimonial.location}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Peer Network Section */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-card to-muted/50 border border-border rounded-3xl p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                  <Users className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Global Network</span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-display font-bold mb-6">
                  Connect with Specialists Worldwide
                </h2>

                <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                  Join a global community of 50,000+ healthcare professionals. Get second opinions, collaborate on complex cases, and expand your knowledge.
                </p>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span>Instant peer consultations</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span>Multi-disciplinary case discussions</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span>CME credits for participation</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span>Anonymous case sharing</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="grid grid-cols-3 gap-2"
              >
                {[...Array(9)].map((_, i) => (
                  <div
                    key={i}
                    className={`aspect-square rounded-2xl flex items-center justify-center text-white font-bold text-lg ${
                      i % 2 === 0
                        ? 'bg-gradient-to-br from-primary to-emerald-500'
                        : 'bg-card border border-border text-muted-foreground'
                    }`}
                  >
                    {i % 2 === 0 ? ['JW', 'PS', 'MC', 'AL', 'RK'][i / 2] || 'MD' : <Users className="w-6 h-6" />}
                  </div>
                ))}
              </motion.div>
            </div>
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
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(255,255,255,0.1),transparent_50%)]" />

            <div className="relative px-8 py-16 lg:px-16 lg:py-24 text-center text-white">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
              >
                <Stethoscope className="w-16 h-16 mx-auto mb-6 opacity-80" />
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                  Ready to Transform Your Practice?
                </h2>
                <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
                  Join thousands of healthcare professionals already using CareBrew+ to deliver exceptional patient care.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 text-base">
                    <Sparkles className="w-5 h-5 mr-2" />
                    Start Free Trial
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-base">
                    Schedule a Demo
                  </Button>
                </div>

                <div className="mt-10 pt-10 border-t border-white/20 flex flex-wrap justify-center gap-8">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>No credit card required</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>30-day free trial</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Full feature access</span>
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
