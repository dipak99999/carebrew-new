'use client'

import { motion } from "framer-motion";
import {
  ArrowRight, Sparkles, ChevronRight, Shield,
  FileText, AlertTriangle, CheckCircle, DollarSign,
  Eye, BarChart3, Monitor, Zap, Lock, Clock,
  Heart, Star, TrendingUp, Activity, Users, Settings,
  Bell, Globe, Award, Play, Brain, Search,
  Database, RefreshCw, Scale, Fingerprint
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const features = [
  { icon: FileText, title: "Smart Claims Processing", desc: "AI-powered claims verification with intelligent routing and auto-adjudication. Process claims 3x faster with 95%+ accuracy and reduced manual intervention." },
  { icon: AlertTriangle, title: "Fraud Detection", desc: "Real-time anomaly detection using machine learning algorithms. Identify suspicious patterns, duplicate claims, and provider collusion before payment." },
  { icon: CheckCircle, title: "Provider Verification", desc: "Instant credential verification against global databases. Automated network status checks, license validation, and accreditation confirmation." },
  { icon: DollarSign, title: "Payment Processing", desc: "Streamlined disbursement workflows with multi-currency support. Automated payment scheduling, reconciliation, and comprehensive audit trails." },
  { icon: Eye, title: "Audit Trail", desc: "Complete compliance documentation with immutable audit logs. Track every action, decision, and modification for regulatory compliance." },
  { icon: BarChart3, title: "Claims Analytics", desc: "Real-time dashboards showing claims patterns, processing times, and financial metrics. Predictive analytics for reserve management." },
  { icon: Brain, title: "AI Pre-Authorization", desc: "Intelligent pre-authorization engine that reviews medical necessity and policy coverage in seconds. Reduce approval time from days to minutes." },
  { icon: Scale, title: "Compliance Engine", desc: "Automated compliance checks for HIPAA, SOC 2, and regional regulations. Stay audit-ready with continuous monitoring and reporting." },
];

const stats = [
  { value: "$500M+", label: "Claims Processed Monthly", icon: DollarSign },
  { value: "95%", label: "Fraud Detection Rate", icon: Shield },
  { value: "48hrs", label: "Average Processing Time", icon: Clock },
  { value: "50+", label: "Insurance Partners", icon: Users },
];

const claimTypes = [
  { name: "Medical Claims", volume: "45%", color: "from-primary to-emerald-500" },
  { name: "Surgical Procedures", volume: "25%", color: "from-emerald-500 to-teal-500" },
  { name: "Pharmacy", volume: "15%", color: "from-teal-500 to-cyan-500" },
  { name: "Diagnostic", volume: "10%", color: "from-cyan-500 to-blue-500" },
  { name: "Other", volume: "5%", color: "from-blue-500 to-primary" },
];

const testimonials = [
  {
    name: "Jennifer Martinez",
    role: "VP Claims Operations",
    company: "National Health Insurance",
    location: "United States",
    image: "JM",
    text: "CareBrew+ reduced our claims processing time by 60%. The AI fraud detection alone has saved us millions in prevented payouts.",
    rating: 5,
  },
  {
    name: "Thomas Weber",
    role: "Chief Technology Officer",
    company: "European Health Partners",
    location: "Germany",
    image: "TW",
    text: "The integration was seamless. We were processing claims through the platform within weeks, not months. Incredible team support.",
    rating: 5,
  },
  {
    name: "Priya Patel",
    role: "Director of Operations",
    company: "Asia Pacific Insurance",
    location: "Singapore",
    image: "PP",
    text: "The compliance engine gives us peace of mind. We're always audit-ready and our regulatory reporting is now fully automated.",
    rating: 5,
  },
];

const workflow = [
  { step: "01", title: "Claim Submission", desc: "Digital claim submission with auto-extraction from documents", icon: FileText },
  { step: "02", title: "AI Verification", desc: "Automated verification of eligibility, coverage, and medical necessity", icon: Brain },
  { step: "03", title: "Fraud Screening", desc: "Real-time fraud detection and anomaly analysis", icon: AlertTriangle },
  { step: "04", title: "Adjudication", desc: "Auto-adjudication based on policy rules and guidelines", icon: Scale },
  { step: "05", title: "Payment", desc: "Automated payment processing and disbursement", icon: DollarSign },
];

const securityFeatures = [
  { icon: Lock, title: "End-to-End Encryption", desc: "256-bit AES encryption" },
  { icon: Fingerprint, title: "Biometric Access", desc: "Multi-factor authentication" },
  { icon: Database, title: "Data Residency", desc: "Regional data centers" },
  { icon: RefreshCw, title: "Disaster Recovery", desc: "99.99% uptime SLA" },
];

export function InsurancePortalContent() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero - Security Focused */}
      <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-32 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-3xl" />
        </div>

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
            <span className="text-foreground font-medium">Insurance Portal</span>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Shield className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Secure Claims Platform</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold mb-6 leading-tight">
                Intelligent Claims
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-500">Processing</span>
              </h1>

              <p className="text-lg lg:text-xl text-muted-foreground mb-8 max-w-lg leading-relaxed">
                Revolutionize your claims workflow with AI-powered verification, real-time fraud detection, and accelerated reimbursement processing.
              </p>

              <div className="flex flex-wrap gap-4 mb-10">
                <Button variant="hero" size="lg" className="group text-base">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Get Started
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button variant="outline" size="lg" className="text-base">
                  <Play className="w-5 h-5 mr-2" />
                  Watch Demo
                </Button>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="text-center lg:text-left"
                  >
                    <div className="text-2xl font-bold text-primary">{stat.value}</div>
                    <div className="text-xs text-muted-foreground">{stat.label}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Claims Dashboard Preview */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="bg-card border border-border rounded-2xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="font-semibold">Claims Dashboard</div>
                    <div className="text-xs text-muted-foreground">Real-time processing</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs text-muted-foreground">Live</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-primary">1,247</div>
                    <div className="text-xs text-muted-foreground">Pending</div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-green-500">3,891</div>
                    <div className="text-xs text-muted-foreground">Approved</div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3 text-center">
                    <div className="text-xl font-bold text-red-500">23</div>
                    <div className="text-xs text-muted-foreground">Flagged</div>
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="text-sm font-medium">Claims by Type</div>
                  {claimTypes.map((type) => (
                    <div key={type.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{type.name}</span>
                        <span className="font-medium">{type.volume}</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${type.color}`}
                          style={{ width: type.volume }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button size="sm" className="flex-1">View All Claims</Button>
                  <Button size="sm" variant="outline">Export Report</Button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="py-16 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-xl font-semibold mb-2">Automated Claims Workflow</h3>
            <p className="text-muted-foreground">From submission to payment in record time</p>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            {workflow.map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4"
              >
                <div className="bg-card border border-border rounded-xl p-4 text-center hover:border-primary/30 transition-all min-w-[160px]">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-emerald-500 flex items-center justify-center text-white text-sm font-bold mx-auto mb-2">
                    {item.step}
                  </div>
                  <div className="font-medium text-sm mb-1">{item.title}</div>
                  <div className="text-xs text-muted-foreground">{item.desc}</div>
                </div>
                {i < workflow.length - 1 && (
                  <ArrowRight className="w-5 h-5 text-muted-foreground hidden md:block" />
                )}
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
              Built for Modern Insurance
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Advanced AI combined with robust security to streamline every aspect of claims processing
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

      {/* Fraud Detection Highlight */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-muted/30 to-background relative overflow-hidden">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-3xl" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <AlertTriangle className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">AI-Powered Protection</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Advanced Fraud Detection
              </h2>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Our machine learning algorithms analyze thousands of data points in real-time to identify fraudulent claims before payment. Protect your bottom line with industry-leading 95% fraud detection accuracy.
              </p>

              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Brain className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Pattern Recognition</h4>
                    <p className="text-sm text-muted-foreground">Identify unusual billing patterns and duplicate claims automatically</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Search className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Provider Analysis</h4>
                    <p className="text-sm text-muted-foreground">Detect provider collusion and upcoding schemes</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Activity className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Real-Time Alerts</h4>
                    <p className="text-sm text-muted-foreground">Instant notifications for suspicious activity requiring review</p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-primary/10 to-emerald-500/10 border border-primary/20 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium">Fraud Prevention Savings</span>
                  <span className="text-2xl font-bold text-primary">$12.4M</span>
                </div>
                <p className="text-sm text-muted-foreground">Average annual savings per partner through fraud prevention</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="bg-card border border-border rounded-2xl p-6 shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <div className="font-semibold">Fraud Alert</div>
                    <div className="text-xs text-muted-foreground">Anomaly detected</div>
                  </div>
                  <div className="ml-auto px-2 py-1 rounded-full bg-red-500/10 text-red-500 text-xs font-medium">
                    High Risk
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Risk Score</span>
                      <span className="text-sm font-bold text-red-500">87/100</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full w-[87%] bg-gradient-to-r from-yellow-500 to-red-500 rounded-full" />
                    </div>
                  </div>

                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="text-sm font-medium mb-2">Detected Issues</div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        <span>Duplicate claim submission detected</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                        <span>Provider billing pattern anomaly</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                        <span>Service date inconsistency</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button size="sm" variant="destructive" className="flex-1">Flag for Review</Button>
                  <Button size="sm" variant="outline">View Details</Button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-2 lg:order-1"
            >
              <div className="grid grid-cols-2 gap-4">
                {securityFeatures.map((feature, i) => (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-card border border-border rounded-2xl p-6 hover:border-primary/30 transition-all"
                  >
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-emerald-500/10 flex items-center justify-center mb-4">
                      <feature.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h4 className="font-semibold mb-1">{feature.title}</h4>
                    <p className="text-sm text-muted-foreground">{feature.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-1 lg:order-2"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Shield className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Enterprise Security</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Security You Can Trust
              </h2>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Built with enterprise-grade security from the ground up. SOC 2 Type II certified with HIPAA compliance and complete audit trails.
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>SOC 2 Type II Certified</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>HIPAA Compliant Platform</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>GDPR Ready for EU Operations</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>Annual Third-Party Penetration Testing</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>24/7 Security Operations Center</span>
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
              Trusted by Insurance Leaders
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              See how insurance companies around the world are transforming their claims operations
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
                    <div className="text-sm text-primary">{testimonial.role}</div>
                    <div className="text-xs text-muted-foreground">{testimonial.company}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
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
                <Zap className="w-16 h-16 mx-auto mb-6 opacity-80" />
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                  Process Claims 3x Faster
                </h2>
                <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
                  See how our AI-powered platform can transform your claims operations. Schedule a demo and get a custom ROI analysis for your organization.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 text-base">
                    <Sparkles className="w-5 h-5 mr-2" />
                    Request Demo
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-base">
                    View Documentation
                  </Button>
                </div>

                <div className="mt-10 pt-10 border-t border-white/20 flex flex-wrap justify-center gap-8">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Free consultation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Custom ROI analysis</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Enterprise support</span>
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
