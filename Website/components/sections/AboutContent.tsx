'use client'

import { motion } from "framer-motion";
import {
  ArrowRight, Heart, Globe, Shield, Users, Zap,
  Target, Lightbulb, Award, Building2, Stethoscope,
  CheckCircle, Star, TrendingUp, Clock, MapPin,
  Linkedin, Twitter, Mail, ChevronRight, Play,
  Sparkles, HeartHandshake, Rocket, Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const stats = [
  { value: "2M+", label: "Patients Served", icon: Users },
  { value: "500+", label: "Healthcare Partners", icon: Building2 },
  { value: "35+", label: "Countries", icon: Globe },
  { value: "99.9%", label: "Uptime", icon: Zap },
];

const values = [
  {
    icon: Heart,
    title: "Patient First",
    desc: "Every decision we make starts with one question: How does this improve patient outcomes?"
  },
  {
    icon: Shield,
    title: "Trust & Security",
    desc: "Healthcare data is sacred. We protect it with military-grade security and complete transparency."
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    desc: "We push boundaries with AI, blockchain, and cutting-edge technology to solve healthcare's toughest challenges."
  },
  {
    icon: HeartHandshake,
    title: "Collaboration",
    desc: "We believe in the power of partnerships. Together with providers, we create better healthcare ecosystems."
  },
  {
    icon: Globe,
    title: "Global Access",
    desc: "Quality healthcare should know no borders. We're making world-class care accessible to everyone."
  },
  {
    icon: Eye,
    title: "Transparency",
    desc: "From pricing to processes, we believe in complete openness. No hidden fees, no surprises."
  },
];

const timeline = [
  {
    year: "2020",
    title: "The Spark",
    desc: "Founded with a vision to revolutionize healthcare through technology. Started with a small team of healthcare and tech enthusiasts."
  },
  {
    year: "2021",
    title: "First Platform",
    desc: "Launched our first patient portal, connecting 10,000 patients with healthcare providers across 5 countries."
  },
  {
    year: "2022",
    title: "Rapid Growth",
    desc: "Expanded to 20 countries, introduced AI diagnostics, and partnered with 100+ hospitals worldwide."
  },
  {
    year: "2023",
    title: "Enterprise Launch",
    desc: "Released hospital management suite and insurance portal. Reached 1M patients milestone."
  },
  {
    year: "2024",
    title: "Global Expansion",
    desc: "Entered 35+ countries, introduced blockchain verification, and launched medical tourism platform."
  },
  {
    year: "2025",
    title: "The Future",
    desc: "Continuing to innovate with AI-powered diagnostics, expanding to 50+ countries, and serving 5M+ patients."
  },
];

const team = [
  {
    name: "Dr. Sarah Chen",
    role: "CEO & Co-Founder",
    image: "SC",
    bio: "Former Chief Medical Officer at Johns Hopkins. 20+ years in healthcare innovation.",
    linkedin: "#",
    twitter: "#"
  },
  {
    name: "Michael Roberts",
    role: "CTO & Co-Founder",
    image: "MR",
    bio: "Ex-Google, Stanford PhD. Pioneer in healthcare AI and distributed systems.",
    linkedin: "#",
    twitter: "#"
  },
  {
    name: "Dr. Priya Sharma",
    role: "Chief Medical Officer",
    image: "PS",
    bio: "World-renowned cardiologist. Advisor to WHO on digital health initiatives.",
    linkedin: "#",
    twitter: "#"
  },
  {
    name: "James Wilson",
    role: "Chief Operating Officer",
    image: "JW",
    bio: "Former McKinsey partner. 15+ years scaling healthcare operations globally.",
    linkedin: "#",
    twitter: "#"
  },
];

const awards = [
  { title: "Best HealthTech Startup 2024", org: "TechCrunch Disrupt" },
  { title: "Innovation Award", org: "World Health Summit" },
  { title: "Top 50 Digital Health", org: "Forbes" },
  { title: "Excellence in AI Healthcare", org: "MIT Technology Review" },
];

const partners = [
  "Mayo Clinic", "Cleveland Clinic", "Johns Hopkins", "NHS UK",
  "Apollo Hospitals", "Bumrungrad", "Charité Berlin", "Singapore General"
];

export function AboutContent() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section - Inspirational */}
      <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-32 overflow-hidden">
        {/* Beautiful Background */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary/5 via-transparent to-emerald-500/5" />
          <div className="absolute top-20 right-20 w-[600px] h-[600px] bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-[400px] h-[400px] bg-gradient-to-tr from-emerald-500/10 to-transparent rounded-full blur-3xl" />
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
            <span className="text-foreground font-medium">About Us</span>
          </motion.div>

          <div className="max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Heart className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Our Story</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold mb-6 leading-tight">
                Reimagining Healthcare
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-500">
                  For Everyone, Everywhere
                </span>
              </h1>

              <p className="text-xl text-muted-foreground mb-8 leading-relaxed max-w-3xl">
                We started CareBrew+ with a simple belief: everyone deserves access to world-class healthcare,
                regardless of where they live. Today, we're turning that vision into reality for millions of patients worldwide.
              </p>

              <div className="flex flex-wrap gap-4">
                <Button variant="hero" size="lg" className="group">
                  <Play className="w-5 h-5 mr-2" />
                  Watch Our Story
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button variant="outline" size="lg">
                  Join Our Team
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-7 h-7 text-primary" />
                </div>
                <div className="text-4xl font-bold text-foreground mb-1">{stat.value}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Target className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Our Mission</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Making Quality Healthcare
                <span className="text-primary"> Borderless</span>
              </h2>

              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                We're on a mission to break down the barriers that prevent people from accessing quality healthcare.
                Through technology, partnerships, and relentless innovation, we're building a world where your location
                doesn't determine the quality of care you receive.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Connect Patients Globally</h4>
                    <p className="text-sm text-muted-foreground">Link patients with the best doctors and hospitals worldwide</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Empower Healthcare Providers</h4>
                    <p className="text-sm text-muted-foreground">Give doctors and hospitals tools to deliver exceptional care</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Transform Healthcare Delivery</h4>
                    <p className="text-sm text-muted-foreground">Use AI and technology to make healthcare smarter and faster</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="bg-gradient-to-br from-primary/10 to-emerald-500/10 border border-primary/20 rounded-3xl p-8 lg:p-12">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/50 dark:bg-black/20 border border-primary/20 mb-6">
                  <Rocket className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Our Vision</span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-display font-bold mb-6">
                  A World Where Healthcare Has No Boundaries
                </h3>

                <p className="text-muted-foreground mb-8 leading-relaxed">
                  We envision a future where every person on Earth can access the best healthcare,
                  where AI assists doctors in making life-saving decisions, and where your medical
                  records travel with you securely across any border.
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-card/50 backdrop-blur-sm rounded-xl p-4 text-center">
                    <div className="text-3xl font-bold text-primary mb-1">2030</div>
                    <div className="text-sm text-muted-foreground">50+ Countries</div>
                  </div>
                  <div className="bg-card/50 backdrop-blur-sm rounded-xl p-4 text-center">
                    <div className="text-3xl font-bold text-primary mb-1">10M+</div>
                    <div className="text-sm text-muted-foreground">Patients Goal</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-20 lg:py-28 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Star className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Our Values</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              What We Stand For
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our values guide every decision we make, from product development to patient interactions
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((value, i) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-2xl p-6 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 group"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-emerald-500/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <value.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{value.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{value.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Journey Timeline */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Clock className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Our Journey</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              From Vision to Reality
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A timeline of milestones that shaped CareBrew+ into what it is today
            </p>
          </motion.div>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-gradient-to-b from-primary via-emerald-500 to-teal-500 hidden lg:block" />

            <div className="space-y-8 lg:space-y-0">
              {timeline.map((item, i) => (
                <motion.div
                  key={item.year}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className={`relative lg:flex items-center ${i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}
                >
                  <div className={`lg:w-1/2 ${i % 2 === 0 ? 'lg:pr-12 lg:text-right' : 'lg:pl-12'}`}>
                    <div className={`bg-card border border-border rounded-2xl p-6 hover:border-primary/30 transition-all ${i % 2 === 0 ? 'lg:ml-auto' : ''} max-w-md`}>
                      <div className="text-2xl font-bold text-primary mb-2">{item.year}</div>
                      <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                      <p className="text-muted-foreground text-sm">{item.desc}</p>
                    </div>
                  </div>

                  {/* Center dot */}
                  <div className="hidden lg:flex absolute left-1/2 transform -translate-x-1/2 w-4 h-4 rounded-full bg-gradient-to-br from-primary to-emerald-500 border-4 border-background" />

                  <div className="lg:w-1/2" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <section className="py-20 lg:py-28 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Users className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Leadership</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Meet Our Team
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Experienced leaders from healthcare, technology, and business driving our mission forward
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member, i) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-2xl p-6 text-center hover:border-primary/30 hover:shadow-lg transition-all group"
              >
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 group-hover:scale-105 transition-transform">
                  {member.image}
                </div>
                <h3 className="text-lg font-semibold mb-1">{member.name}</h3>
                <div className="text-primary text-sm font-medium mb-3">{member.role}</div>
                <p className="text-muted-foreground text-sm mb-4">{member.bio}</p>
                <div className="flex justify-center gap-3">
                  <a href={member.linkedin} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-primary/10 transition-colors">
                    <Linkedin className="w-4 h-4 text-muted-foreground hover:text-primary" />
                  </a>
                  <a href={member.twitter} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-primary/10 transition-colors">
                    <Twitter className="w-4 h-4 text-muted-foreground hover:text-primary" />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Awards & Recognition */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Award className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Recognition</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Award-Winning Innovation
              </h2>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Our commitment to excellence has been recognized by leading organizations in healthcare and technology.
              </p>

              <div className="grid grid-cols-2 gap-4">
                {awards.map((award, i) => (
                  <motion.div
                    key={award.title}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-card border border-border rounded-xl p-4 hover:border-primary/30 transition-all"
                  >
                    <Award className="w-8 h-8 text-primary mb-3" />
                    <h4 className="font-semibold text-sm mb-1">{award.title}</h4>
                    <p className="text-xs text-muted-foreground">{award.org}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="bg-card border border-border rounded-2xl p-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                  <Building2 className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Trusted Partners</span>
                </div>

                <h3 className="text-xl font-semibold mb-6">World's Leading Healthcare Institutions</h3>

                <div className="flex flex-wrap gap-3">
                  {partners.map((partner, i) => (
                    <span
                      key={partner}
                      className="px-4 py-2 bg-muted rounded-full text-sm font-medium hover:bg-primary/10 transition-colors cursor-default"
                    >
                      {partner}
                    </span>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-border">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-3">
                      {['MC', 'CC', 'JH', 'NH'].map((initials, i) => (
                        <div
                          key={i}
                          className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center text-white text-xs font-bold border-2 border-background"
                        >
                          {initials}
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="font-semibold">500+ Healthcare Partners</div>
                      <div className="text-sm text-muted-foreground">Trusted by the world's best</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Contact / Join Us CTA */}
      <section className="py-20 lg:py-28 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Join Our Team */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-gradient-to-br from-primary/10 to-emerald-500/10 border border-primary/20 rounded-3xl p-8 lg:p-10"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center mb-6">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-display font-bold mb-4">Join Our Team</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                We're always looking for passionate individuals who want to make a difference in healthcare.
                Explore opportunities to grow your career while transforming lives.
              </p>
              <Button variant="hero" className="group">
                View Open Positions
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </motion.div>

            {/* Contact Us */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-card border border-border rounded-3xl p-8 lg:p-10"
            >
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-emerald-500/10 flex items-center justify-center mb-6">
                <Mail className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-2xl font-display font-bold mb-4">Get in Touch</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Have questions about CareBrew+? Want to explore a partnership?
                We'd love to hear from you. Our team is ready to help.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button variant="outline" className="group">
                  <Mail className="w-4 h-4 mr-2" />
                  Contact Sales
                </Button>
                <Button variant="outline" className="group">
                  <MapPin className="w-4 h-4 mr-2" />
                  Our Offices
                </Button>
              </div>
            </motion.div>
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
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]" />

            <div className="relative px-8 py-16 lg:px-16 lg:py-24 text-center text-white">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
              >
                <Sparkles className="w-16 h-16 mx-auto mb-6 opacity-80" />
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                  Ready to Transform Healthcare Together?
                </h2>
                <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
                  Join millions of patients and thousands of healthcare providers who are already part of the CareBrew+ ecosystem.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 text-base">
                    <Sparkles className="w-5 h-5 mr-2" />
                    Start Your Journey
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-base">
                    Request a Demo
                  </Button>
                </div>

                <div className="mt-10 pt-10 border-t border-white/20 flex flex-wrap justify-center gap-8">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Free to get started</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>24/7 support</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Enterprise ready</span>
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
