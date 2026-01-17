'use client'

import { motion } from "framer-motion";
import {
  ArrowRight, Sparkles, ChevronRight, Shield,
  Users, Building2, Stethoscope, Settings, BarChart3,
  Terminal, Monitor, Zap, Lock, Clock,
  Heart, Star, Activity, Globe, Award, Play,
  Database, Cpu, Bell, Key, Layers, Network,
  Server, Eye, Gauge, CheckCircle, RefreshCw,
  FileText, Workflow, GitBranch
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const features = [
  { icon: Users, title: "Unified User Management", desc: "Complete control over all user accounts across portals. Role-based access control, SSO integration, and automated provisioning for seamless identity management." },
  { icon: Building2, title: "Multi-Tenant Architecture", desc: "Manage hospitals, agencies, and insurance partners from one dashboard. Configure tenant-specific settings, branding, and feature access." },
  { icon: Stethoscope, title: "Provider Network", desc: "Global provider directory with credential verification, performance tracking, and network optimization. Real-time availability and capacity management." },
  { icon: Settings, title: "Platform Configuration", desc: "Dynamic feature flags, system parameters, and workflow customization. A/B testing capabilities and staged rollouts for safe deployments." },
  { icon: BarChart3, title: "Business Intelligence", desc: "Executive dashboards with cross-portal analytics. Revenue insights, user engagement metrics, and predictive forecasting for strategic decisions." },
  { icon: Terminal, title: "Developer Tools", desc: "API management console, webhook configuration, and integration monitoring. Comprehensive logs and debugging tools for technical teams." },
  { icon: Shield, title: "Security Operations", desc: "Security event monitoring, threat detection, and incident response. Compliance reporting and audit management across all portals." },
  { icon: Workflow, title: "Workflow Automation", desc: "Build and deploy automated workflows across the platform. Rule engine for business logic with visual workflow designer." },
];

const systemMetrics = [
  { label: "System Health", value: "99.99%", status: "healthy" },
  { label: "Active Sessions", value: "12,847", status: "healthy" },
  { label: "API Requests/min", value: "45,231", status: "healthy" },
  { label: "Avg Response Time", value: "124ms", status: "healthy" },
];

const stats = [
  { value: "500+", label: "Partner Organizations", icon: Building2 },
  { value: "2M+", label: "Total Users", icon: Users },
  { value: "99.99%", label: "Platform Uptime", icon: Activity },
  { value: "150+", label: "Countries", icon: Globe },
];

const recentActivity = [
  { type: "user", action: "New hospital onboarded", detail: "City Medical Center", time: "2 min ago" },
  { type: "system", action: "Deployment completed", detail: "v2.4.1 rolled out", time: "15 min ago" },
  { type: "security", action: "Security scan completed", detail: "No vulnerabilities", time: "1 hour ago" },
  { type: "user", action: "Bulk user import", detail: "1,247 users added", time: "2 hours ago" },
];

const adminModules = [
  { name: "User Management", icon: Users, count: "2.1M users" },
  { name: "Organizations", icon: Building2, count: "547 orgs" },
  { name: "Security Center", icon: Shield, count: "0 alerts" },
  { name: "API Gateway", icon: Terminal, count: "45K req/min" },
  { name: "Billing", icon: FileText, count: "$12.4M MRR" },
  { name: "Analytics", icon: BarChart3, count: "Live" },
  { name: "Integrations", icon: GitBranch, count: "89 active" },
  { name: "Support Queue", icon: Bell, count: "12 tickets" },
];

const platformFeatures = [
  { icon: Database, title: "Data Management", desc: "Centralized data governance" },
  { icon: Cpu, title: "AI/ML Engine", desc: "Platform-wide intelligence" },
  { icon: Network, title: "API Gateway", desc: "Unified API management" },
  { icon: Server, title: "Infrastructure", desc: "Multi-region deployment" },
];

const securityFeatures = [
  { icon: Lock, title: "Zero Trust Security", desc: "Continuous verification model" },
  { icon: Key, title: "SSO & MFA", desc: "Enterprise authentication" },
  { icon: Eye, title: "Audit Logging", desc: "Complete activity trails" },
  { icon: RefreshCw, title: "Auto Compliance", desc: "Automated reporting" },
];

export function AdminPortalContent() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero - Command Center */}
      <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-32 overflow-hidden">
        {/* Background - Tech Grid Effect */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
          <div className="absolute top-20 right-20 w-[500px] h-[500px] bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-[400px] h-[400px] bg-gradient-to-tr from-emerald-500/10 to-transparent rounded-full blur-3xl" />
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
            <span className="text-foreground font-medium">Super Admin Portal</span>
          </motion.div>

          <div className="grid lg:grid-cols-5 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-3"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Terminal className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Platform Command Center</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold mb-6 leading-tight">
                Complete Platform
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-500">Control</span>
              </h1>

              <p className="text-lg lg:text-xl text-muted-foreground mb-8 max-w-xl leading-relaxed">
                The ultimate command center for managing the entire CareBrew+ ecosystem. Monitor, configure, and optimize every aspect of the platform from one unified dashboard.
              </p>

              <div className="flex flex-wrap gap-4 mb-10">
                <Button variant="hero" size="lg" className="group text-base">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Access Dashboard
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button variant="outline" size="lg" className="text-base">
                  <Play className="w-5 h-5 mr-2" />
                  Platform Tour
                </Button>
              </div>

              {/* System Status Bar */}
              <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-sm font-medium">System Status: All Systems Operational</span>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {systemMetrics.map((metric) => (
                    <div key={metric.label} className="text-center">
                      <div className="text-lg font-bold text-primary">{metric.value}</div>
                      <div className="text-xs text-muted-foreground">{metric.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Live Activity Panel */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="lg:col-span-2"
            >
              <div className="bg-card border border-border rounded-2xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="font-semibold">Live Activity</div>
                    <div className="text-xs text-muted-foreground">Real-time platform events</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs text-muted-foreground">Live</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {recentActivity.map((item, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + i * 0.1 }}
                      className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        item.type === 'user' ? 'bg-blue-500/10' :
                        item.type === 'system' ? 'bg-green-500/10' :
                        'bg-yellow-500/10'
                      }`}>
                        {item.type === 'user' ? (
                          <Users className={`w-4 h-4 ${item.type === 'user' ? 'text-blue-500' : ''}`} />
                        ) : item.type === 'system' ? (
                          <Server className="w-4 h-4 text-green-500" />
                        ) : (
                          <Shield className="w-4 h-4 text-yellow-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">{item.action}</div>
                        <div className="text-xs text-muted-foreground truncate">{item.detail}</div>
                      </div>
                      <div className="text-xs text-muted-foreground whitespace-nowrap">{item.time}</div>
                    </motion.div>
                  ))}
                </div>

                <Button variant="outline" className="w-full mt-4" size="sm">
                  View All Activity
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Admin Modules Grid */}
      <section className="py-16 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h3 className="text-xl font-semibold mb-2">Admin Modules</h3>
            <p className="text-muted-foreground">Quick access to all platform management tools</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {adminModules.map((module, i) => (
              <motion.div
                key={module.name}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="bg-card border border-border rounded-xl p-4 text-center hover:border-primary/30 hover:shadow-lg transition-all group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-2 group-hover:bg-primary/20 transition-colors">
                  <module.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="text-xs font-medium mb-1">{module.name}</div>
                <div className="text-xs text-muted-foreground">{module.count}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Stats */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-2xl p-6 text-center hover:border-primary/30 transition-all group"
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-emerald-500/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <stat.icon className="w-7 h-7 text-primary" />
                </div>
                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 lg:py-28 bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">Admin Capabilities</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Total Platform Control
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Powerful tools to manage every aspect of the CareBrew+ ecosystem from one centralized dashboard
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

      {/* Platform Architecture */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <Layers className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Platform Architecture</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Enterprise-Grade Infrastructure
              </h2>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Built on a modern, scalable architecture designed for global healthcare operations. Multi-region deployment with automatic failover ensures maximum availability.
              </p>

              <div className="grid grid-cols-2 gap-4">
                {platformFeatures.map((feature, i) => (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-card border border-border rounded-xl p-4 hover:border-primary/30 transition-all"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                      <feature.icon className="w-5 h-5 text-primary" />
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
            >
              <div className="bg-card border border-border rounded-2xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="font-semibold">Infrastructure Monitor</div>
                    <div className="text-xs text-muted-foreground">Real-time health status</div>
                  </div>
                  <div className="px-2 py-1 rounded-full bg-green-500/10 text-green-500 text-xs font-medium">
                    All Healthy
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Primary Database</span>
                      <span className="text-sm text-green-500">Healthy</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Gauge className="w-4 h-4 text-muted-foreground" />
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full w-[32%] bg-gradient-to-r from-primary to-emerald-500 rounded-full" />
                      </div>
                      <span className="text-xs text-muted-foreground">32% CPU</span>
                    </div>
                  </div>

                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">API Gateway</span>
                      <span className="text-sm text-green-500">Healthy</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-muted-foreground" />
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full w-[58%] bg-gradient-to-r from-primary to-emerald-500 rounded-full" />
                      </div>
                      <span className="text-xs text-muted-foreground">45K req/min</span>
                    </div>
                  </div>

                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Cache Layer</span>
                      <span className="text-sm text-green-500">Healthy</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-muted-foreground" />
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full w-[78%] bg-gradient-to-r from-primary to-emerald-500 rounded-full" />
                      </div>
                      <span className="text-xs text-muted-foreground">78% hit rate</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-muted/30 to-background">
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
                <span className="text-sm font-medium text-primary">Security First</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Enterprise Security
              </h2>

              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Military-grade security with comprehensive compliance coverage. Zero-trust architecture ensures data protection at every layer of the platform.
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>SOC 2 Type II & ISO 27001 Certified</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>HIPAA, GDPR, and CCPA Compliant</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>24/7 Security Operations Center</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>Real-time Threat Detection & Response</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>Automated Vulnerability Scanning</span>
                </div>
              </div>
            </motion.div>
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
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(255,255,255,0.1),transparent_50%)]" />

            <div className="relative px-8 py-16 lg:px-16 lg:py-24 text-center text-white">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
              >
                <Terminal className="w-16 h-16 mx-auto mb-6 opacity-80" />
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                  Take Control of Your Platform
                </h2>
                <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
                  Experience the power of unified platform management. Request admin access or schedule a demo to see how CareBrew+ can transform your healthcare operations.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 text-base">
                    <Sparkles className="w-5 h-5 mr-2" />
                    Request Admin Access
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-base">
                    View Documentation
                  </Button>
                </div>

                <div className="mt-10 pt-10 border-t border-white/20 flex flex-wrap justify-center gap-8">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Enterprise support included</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Custom training available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Dedicated success manager</span>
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
