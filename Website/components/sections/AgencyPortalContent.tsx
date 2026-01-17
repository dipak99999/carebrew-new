'use client'

import { motion } from "framer-motion";
import {
  ArrowRight, Sparkles, ChevronRight, Globe,
  Users, Building2, Plane, CreditCard, MapPin,
  MessageSquare, Monitor, Star, Map, Briefcase,
  Heart, CheckCircle, Zap, Clock, Shield, Phone,
  FileText, TrendingUp, Award, Play, Hotel, Car,
  Wallet, Languages, HeartPulse, Stethoscope
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const features = [
  { icon: Users, title: "Patient Matching", desc: "AI-powered matching algorithm connects patients with the perfect healthcare providers based on medical needs, budget, and preferences. Access to 500+ verified hospitals worldwide." },
  { icon: Building2, title: "Global Hospital Network", desc: "Direct partnerships with accredited hospitals in 35+ countries. Real-time availability, pricing, and quality metrics for informed decision making." },
  { icon: Plane, title: "Travel Coordination", desc: "Complete travel management including flights, medical visas, airport transfers, and accommodation. One-click booking with preferred partner rates." },
  { icon: CreditCard, title: "Financial Management", desc: "Multi-currency billing, payment processing, and commission tracking. Transparent pricing with real-time exchange rates and split payment options." },
  { icon: MapPin, title: "Journey Tracking", desc: "Real-time patient journey monitoring from inquiry to follow-up. GPS tracking, appointment alerts, and milestone notifications for peace of mind." },
  { icon: MessageSquare, title: "Communication Hub", desc: "Multi-language support with real-time translation in 50+ languages. Unified inbox for patient, hospital, and partner communications." },
  { icon: Hotel, title: "Accommodation Booking", desc: "Partner hotels near hospitals with special medical tourism rates. Extended stay options with patient-friendly amenities and services." },
  { icon: Languages, title: "Translation Services", desc: "Professional medical interpreters and document translation. Ensure accurate communication throughout the healthcare journey." },
];

const journeySteps = [
  { step: "01", title: "Inquiry", desc: "Patient submits treatment request with medical history", icon: FileText },
  { step: "02", title: "Match", desc: "AI matches patient with best hospitals and doctors", icon: Stethoscope },
  { step: "03", title: "Quote", desc: "Receive detailed treatment plans and cost estimates", icon: Wallet },
  { step: "04", title: "Book", desc: "Arrange travel, accommodation, and appointments", icon: Plane },
  { step: "05", title: "Care", desc: "Treatment delivery with real-time monitoring", icon: HeartPulse },
  { step: "06", title: "Follow-up", desc: "Post-treatment care coordination and support", icon: Heart },
];

const stats = [
  { value: "35+", label: "Countries", icon: Globe },
  { value: "100K+", label: "Successful Journeys", icon: Plane },
  { value: "500+", label: "Partner Hospitals", icon: Building2 },
  { value: "4.8", label: "Average Rating", icon: Star },
];

const destinations = [
  { country: "Thailand", flag: "🇹🇭", specialties: ["Cosmetic Surgery", "Dental", "Wellness"], savings: "40-60%" },
  { country: "India", flag: "🇮🇳", specialties: ["Cardiac", "Orthopedic", "Oncology"], savings: "60-80%" },
  { country: "Turkey", flag: "🇹🇷", specialties: ["Hair Transplant", "Dental", "Eye Surgery"], savings: "50-70%" },
  { country: "Mexico", flag: "🇲🇽", specialties: ["Dental", "Bariatric", "Cosmetic"], savings: "40-60%" },
  { country: "Singapore", flag: "🇸🇬", specialties: ["Oncology", "Cardiac", "Neurology"], savings: "20-40%" },
  { country: "Germany", flag: "🇩🇪", specialties: ["Orthopedic", "Cardiac", "Oncology"], savings: "10-30%" },
];

const testimonials = [
  {
    name: "Global Health Tours",
    type: "Medical Tourism Agency",
    location: "United States",
    image: "GH",
    text: "CareBrew+ has revolutionized how we manage patient journeys. Our booking efficiency increased by 60% and patient satisfaction scores are at an all-time high.",
    rating: 5,
  },
  {
    name: "MedTravel Solutions",
    type: "Healthcare Facilitator",
    location: "United Kingdom",
    image: "MT",
    text: "The hospital network access and real-time pricing have been game-changers. We can now offer competitive packages that were impossible before.",
    rating: 5,
  },
  {
    name: "Asia Medical Connect",
    type: "Regional Agency",
    location: "Singapore",
    image: "AM",
    text: "Managing multi-country medical tourism has never been easier. The journey tracking feature gives our patients complete peace of mind.",
    rating: 5,
  },
];

const benefits = [
  { icon: TrendingUp, title: "Grow Revenue", desc: "Access more hospitals and destinations" },
  { icon: Clock, title: "Save Time", desc: "Automate repetitive booking tasks" },
  { icon: Shield, title: "Reduce Risk", desc: "Verified hospitals and transparent pricing" },
  { icon: Heart, title: "Better Experience", desc: "Seamless journey for your patients" },
];

export function AgencyPortalContent() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero - Journey Focused */}
      <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-32 overflow-hidden">
        {/* Background */}
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-primary/5 to-transparent" />
        <div className="absolute top-20 left-20 w-[500px] h-[500px] bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-[400px] h-[400px] bg-gradient-to-tl from-emerald-500/10 to-transparent rounded-full blur-3xl" />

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
            <span className="text-foreground font-medium">Agency Portal</span>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Globe className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Medical Tourism Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold mb-6 leading-tight">
                Seamless Healthcare
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-500">Journeys</span>
              </h1>

              <p className="text-lg lg:text-xl text-muted-foreground mb-8 max-w-lg leading-relaxed">
                Orchestrate world-class medical tourism experiences. Manage patient journeys, hospital partnerships, and travel logistics from one powerful platform.
              </p>

              <div className="flex flex-wrap gap-4 mb-10">
                <Button variant="hero" size="lg" className="group text-base">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Partner With Us
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button variant="outline" size="lg" className="text-base">
                  <Play className="w-5 h-5 mr-2" />
                  Watch Demo
                </Button>
              </div>

              {/* Quick Stats Row */}
              <div className="grid grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="text-center"
                  >
                    <div className="text-2xl lg:text-3xl font-bold text-primary">{stat.value}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Journey Visualization */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-card border border-border rounded-2xl p-6 shadow-xl"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center">
                  <Map className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-semibold">Patient Journey Flow</div>
                  <div className="text-xs text-muted-foreground">End-to-end management</div>
                </div>
              </div>

              <div className="space-y-3">
                {journeySteps.map((item, i) => (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-emerald-500/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                      {item.step}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm">{item.title}</div>
                      <div className="text-xs text-muted-foreground truncate">{item.desc}</div>
                    </div>
                    <item.icon className="w-5 h-5 text-primary/50 flex-shrink-0" />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Benefits Bar */}
      <section className="py-12 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, i) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-emerald-500/10 flex items-center justify-center flex-shrink-0">
                  <benefit.icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div className="font-semibold">{benefit.title}</div>
                  <div className="text-sm text-muted-foreground">{benefit.desc}</div>
                </div>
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
              <span className="text-sm font-medium text-primary">Complete Agency Toolkit</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Powerful tools to manage every aspect of medical tourism operations efficiently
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

      {/* Popular Destinations */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-muted/30 to-background relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-primary/5 to-transparent rounded-full blur-3xl" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Globe className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Global Network</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Popular Destinations
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Access top medical tourism destinations with pre-negotiated rates and verified hospitals
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {destinations.map((destination, i) => (
              <motion.div
                key={destination.country}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-2xl p-6 hover:border-primary/30 hover:shadow-lg transition-all group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{destination.flag}</span>
                    <h3 className="text-lg font-semibold">{destination.country}</h3>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                    Save {destination.savings}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {destination.specialties.map((specialty) => (
                    <span
                      key={specialty}
                      className="px-3 py-1 bg-muted rounded-full text-xs text-muted-foreground"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <p className="text-muted-foreground mb-4">And many more destinations available through our global network</p>
            <Button variant="outline">
              <Globe className="w-4 h-4 mr-2" />
              View All Destinations
            </Button>
          </div>
        </div>
      </section>

      {/* Dashboard Preview */}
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
                <span className="text-sm font-medium text-primary">Powerful Dashboard</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Manage Everything From One Place
              </h2>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Our intuitive dashboard gives you complete visibility and control over all your medical tourism operations. Track patients, manage bookings, and monitor performance in real-time.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Patient Pipeline</h4>
                    <p className="text-sm text-muted-foreground">Visual funnel from inquiry to completion with stage-wise tracking</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Performance Analytics</h4>
                    <p className="text-sm text-muted-foreground">Revenue tracking, conversion rates, and commission reports</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Hospital Management</h4>
                    <p className="text-sm text-muted-foreground">Direct access to partner hospitals with real-time availability</p>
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
                    <div className="font-semibold">Agency Dashboard</div>
                    <div className="text-xs text-muted-foreground">This Month</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-xs text-muted-foreground">Live</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-primary">47</div>
                    <div className="text-xs text-muted-foreground">Active Patients</div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-primary">$284K</div>
                    <div className="text-xs text-muted-foreground">Revenue</div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-primary">23</div>
                    <div className="text-xs text-muted-foreground">Pending Quotes</div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-primary">89%</div>
                    <div className="text-xs text-muted-foreground">Satisfaction</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-medium">Recent Activity</div>
                  <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/30">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Plane className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm">Flight booked for John D.</div>
                      <div className="text-xs text-muted-foreground">Bangkok, Thailand</div>
                    </div>
                    <div className="text-xs text-muted-foreground">2m ago</div>
                  </div>
                  <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/30">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <FileText className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm">New inquiry received</div>
                      <div className="text-xs text-muted-foreground">Cardiac Surgery</div>
                    </div>
                    <div className="text-xs text-muted-foreground">15m ago</div>
                  </div>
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
              Trusted by Leading Agencies
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              See how medical tourism agencies around the world are growing with CareBrew+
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
                    <div className="text-sm text-primary">{testimonial.type}</div>
                    <div className="text-xs text-muted-foreground">{testimonial.location}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Partnership Benefits */}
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
                  <Award className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Partner Benefits</span>
                </div>

                <h2 className="text-3xl sm:text-4xl font-display font-bold mb-6">
                  Why Partner With CareBrew+?
                </h2>

                <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                  Join our global network and unlock exclusive benefits that help you grow your medical tourism business.
                </p>

                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span>Access to 500+ verified hospitals worldwide</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span>Pre-negotiated rates and priority booking</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span>Dedicated account manager support</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span>Marketing and lead generation support</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span>Training and certification programs</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="bg-gradient-to-br from-primary/10 to-emerald-500/10 border border-primary/20 rounded-2xl p-8">
                  <div className="text-center mb-6">
                    <Briefcase className="w-12 h-12 text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Become a Partner</h3>
                    <p className="text-sm text-muted-foreground">Join our growing network of successful agencies</p>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div className="bg-card/50 backdrop-blur-sm rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm">Commission Structure</span>
                        <span className="text-sm font-semibold text-primary">Up to 15%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full w-[75%] bg-gradient-to-r from-primary to-emerald-500 rounded-full" />
                      </div>
                    </div>
                    <div className="bg-card/50 backdrop-blur-sm rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm">Partner Satisfaction</span>
                        <span className="text-sm font-semibold text-primary">98%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full w-[98%] bg-gradient-to-r from-primary to-emerald-500 rounded-full" />
                      </div>
                    </div>
                  </div>

                  <Button className="w-full" size="lg">
                    Apply for Partnership
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </div>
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
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.1),transparent_50%)]" />

            <div className="relative px-8 py-16 lg:px-16 lg:py-24 text-center text-white">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
              >
                <Globe className="w-16 h-16 mx-auto mb-6 opacity-80" />
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                  Ready to Grow Your Agency?
                </h2>
                <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
                  Join our network and start offering world-class medical tourism services to your patients. Get started with a free consultation.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 text-base">
                    <Sparkles className="w-5 h-5 mr-2" />
                    Apply Now
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-base">
                    <Phone className="w-5 h-5 mr-2" />
                    Contact Sales
                  </Button>
                </div>

                <div className="mt-10 pt-10 border-t border-white/20 flex flex-wrap justify-center gap-8">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Free consultation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>No setup fees</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Dedicated support</span>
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
