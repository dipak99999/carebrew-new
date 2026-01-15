'use client'

import { motion } from "framer-motion";
import {
  Cpu,
  Brain,
  Fingerprint,
  Scan,
  Activity,
  Dna,
  HeartPulse,
  Stethoscope,
  Microscope,
  Pill,
  Syringe,
  Thermometer,
  Eye,
  Ear,
  Bone,
  Baby,
  ArrowRight,
  Sparkles,
  Zap,
  Shield,
  Clock,
  TrendingUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const capabilities = [
  {
    id: "ai-diagnosis",
    icon: Brain,
    title: "AI-Powered Diagnosis",
    description: "Deep learning algorithms analyze symptoms, medical history, and lab results to provide accurate diagnostic suggestions in seconds.",
    stat: "98.7%",
    statLabel: "Accuracy Rate",
    color: "from-emerald-400 to-teal-500",
  },
  {
    id: "real-time",
    icon: Activity,
    title: "Real-Time Monitoring",
    description: "Continuous patient vitals tracking with instant alerts for critical changes. Never miss a vital sign anomaly.",
    stat: "24/7",
    statLabel: "Active Monitoring",
    color: "from-teal-400 to-cyan-500",
  },
  {
    id: "genomics",
    icon: Dna,
    title: "Genomic Analysis",
    description: "Personalized treatment plans based on genetic markers. Predict drug responses and disease susceptibility.",
    stat: "50K+",
    statLabel: "Genetic Markers",
    color: "from-cyan-400 to-emerald-500",
  },
  {
    id: "imaging",
    icon: Scan,
    title: "Smart Imaging",
    description: "AI-enhanced radiology with automatic anomaly detection. Faster, more accurate medical imaging analysis.",
    stat: "3X",
    statLabel: "Faster Analysis",
    color: "from-emerald-500 to-green-400",
  },
];

const specialties = [
  { icon: HeartPulse, name: "Cardiology", cases: "125K+" },
  { icon: Brain, name: "Neurology", cases: "89K+" },
  { icon: Microscope, name: "Oncology", cases: "67K+" },
  { icon: Bone, name: "Orthopedics", cases: "156K+" },
  { icon: Eye, name: "Ophthalmology", cases: "94K+" },
  { icon: Baby, name: "Pediatrics", cases: "203K+" },
  { icon: Stethoscope, name: "Internal Med", cases: "312K+" },
  { icon: Pill, name: "Pharmacology", cases: "445K+" },
];

const stats = [
  { value: "500+", label: "Healthcare Partners", icon: Shield },
  { value: "2M+", label: "Patients Served", icon: HeartPulse },
  { value: "99.9%", label: "System Uptime", icon: Clock },
  { value: "35+", label: "Countries", icon: TrendingUp },
];

// Pre-generated positions to avoid hydration mismatch
const floatingParticlePositions = [
  { left: 15, top: 10 }, { left: 85, top: 25 }, { left: 42, top: 68 }, { left: 73, top: 45 },
  { left: 28, top: 82 }, { left: 91, top: 12 }, { left: 8, top: 55 }, { left: 62, top: 92 },
  { left: 35, top: 38 }, { left: 78, top: 72 }, { left: 18, top: 28 }, { left: 55, top: 15 },
  { left: 95, top: 58 }, { left: 48, top: 85 }, { left: 22, top: 48 }, { left: 68, top: 32 },
  { left: 5, top: 75 }, { left: 82, top: 88 }, { left: 38, top: 5 }, { left: 58, top: 62 },
];

const floatingDataPointPositions = [
  { left: 25, top: 30 }, { left: 70, top: 45 }, { left: 40, top: 65 },
  { left: 55, top: 25 }, { left: 30, top: 55 }, { left: 65, top: 70 },
];

export function ProductsSection() {
  const [activeCapability, setActiveCapability] = useState(0);
  const [hoveredSpecialty, setHoveredSpecialty] = useState<number | null>(null);

  return (
    <section id="products" className="py-24 lg:py-32 relative overflow-hidden bg-gradient-to-b from-background via-muted/20 to-background">
      {/* Animated DNA Helix Background */}
      <div className="absolute inset-0 overflow-hidden opacity-[0.03]">
        <svg className="absolute w-full h-full" viewBox="0 0 1000 1000">
          <motion.path
            d="M100,0 Q250,250 100,500 T100,1000"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            className="text-primary"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 3, repeat: Infinity, repeatType: "loop" }}
          />
          <motion.path
            d="M150,0 Q0,250 150,500 T150,1000"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            className="text-secondary"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 3, repeat: Infinity, repeatType: "loop", delay: 0.5 }}
          />
        </svg>
      </div>

      {/* Floating Medical Particles */}
      {floatingParticlePositions.map((pos, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full bg-primary/20"
          style={{
            left: `${pos.left}%`,
            top: `${pos.top}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.6, 0.2],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 3 + (i % 5) * 0.4,
            repeat: Infinity,
            delay: (i % 10) * 0.2,
          }}
        />
      ))}

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <motion.div
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 mb-6"
            whileHover={{ scale: 1.05 }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            >
              <Cpu className="w-5 h-5 text-primary" />
            </motion.div>
            <span className="text-primary font-semibold">Next-Gen Healthcare Intelligence</span>
          </motion.div>

          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold">
            <span className="text-foreground">The Future of </span>
            <span
              className="relative inline-block"
              style={{
                background: 'linear-gradient(135deg, hsl(152, 55%, 32%), hsl(158, 60%, 42%), hsl(165, 70%, 38%))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Healthcare
              <motion.svg
                className="absolute -bottom-2 left-0 w-full"
                viewBox="0 0 300 12"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
              >
                <motion.path
                  d="M0 6 Q75 0 150 6 T300 6"
                  stroke="url(#gradient)"
                  strokeWidth="4"
                  fill="none"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="hsl(152, 55%, 32%)" />
                    <stop offset="50%" stopColor="hsl(158, 60%, 42%)" />
                    <stop offset="100%" stopColor="hsl(165, 70%, 38%)" />
                  </linearGradient>
                </defs>
              </motion.svg>
            </span>
            <span className="text-foreground"> is Here</span>
          </h2>

          <p className="mt-6 text-xl text-muted-foreground max-w-3xl mx-auto">
            Revolutionary AI-powered healthcare platform transforming patient care with cutting-edge technology
          </p>
        </motion.div>

        {/* Main Interactive Showcase */}
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center mb-24">
          {/* Left: 3D Rotating Capability Cards */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-4"
          >
            {capabilities.map((cap, index) => (
              <motion.div
                key={cap.id}
                onClick={() => setActiveCapability(index)}
                className={`relative cursor-pointer rounded-2xl p-6 transition-all duration-500 ${
                  activeCapability === index
                    ? 'bg-gradient-to-r from-primary/10 to-secondary/10 border-2 border-primary/30 shadow-xl shadow-primary/10'
                    : 'bg-card/50 border border-border/50 hover:border-primary/20'
                }`}
                whileHover={{ x: 10, scale: 1.02 }}
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div className="flex items-start gap-4">
                  <motion.div
                    className={`w-14 h-14 rounded-xl bg-gradient-to-br ${cap.color} flex items-center justify-center flex-shrink-0`}
                    animate={activeCapability === index ? {
                      rotateY: [0, 360],
                      scale: [1, 1.1, 1],
                    } : {}}
                    transition={{ duration: 2, repeat: activeCapability === index ? Infinity : 0 }}
                    style={{
                      boxShadow: activeCapability === index
                        ? '0 10px 30px rgba(34, 197, 94, 0.4)'
                        : '0 5px 15px rgba(0,0,0,0.1)',
                      transformStyle: 'preserve-3d'
                    }}
                  >
                    <cap.icon className="w-7 h-7 text-white" />
                  </motion.div>

                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-foreground mb-1">{cap.title}</h3>
                    <p className={`text-sm transition-all duration-300 ${
                      activeCapability === index ? 'text-foreground/80' : 'text-muted-foreground'
                    }`}>
                      {cap.description}
                    </p>
                  </div>

                  <div className="text-right">
                    <motion.div
                      className="text-2xl font-bold text-primary"
                      animate={activeCapability === index ? { scale: [1, 1.1, 1] } : {}}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      {cap.stat}
                    </motion.div>
                    <div className="text-xs text-muted-foreground">{cap.statLabel}</div>
                  </div>
                </div>

                {/* Active Indicator */}
                {activeCapability === index && (
                  <motion.div
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 bg-gradient-to-b from-primary to-secondary rounded-full"
                    layoutId="activeIndicator"
                  />
                )}
              </motion.div>
            ))}
          </motion.div>

          {/* Right: 3D Visualization */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            {/* Central 3D Element */}
            <div className="relative aspect-square max-w-lg mx-auto">
              {/* Outer Rotating Ring */}
              <motion.div
                className="absolute inset-0 rounded-full border-4 border-dashed border-primary/20"
                animate={{ rotate: 360 }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              />

              {/* Middle Ring with Specialties */}
              <motion.div
                className="absolute inset-8 rounded-full border-2 border-secondary/30"
                animate={{ rotate: -360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                {specialties.map((spec, i) => {
                  const angle = (i / specialties.length) * 360;
                  const radius = 45;
                  const x = Math.cos((angle * Math.PI) / 180) * radius;
                  const y = Math.sin((angle * Math.PI) / 180) * radius;

                  return (
                    <motion.div
                      key={spec.name}
                      className="absolute"
                      style={{
                        left: `${50 + x}%`,
                        top: `${50 + y}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      onMouseEnter={() => setHoveredSpecialty(i)}
                      onMouseLeave={() => setHoveredSpecialty(null)}
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    >
                      <motion.div
                        className={`w-12 h-12 rounded-xl bg-gradient-to-br from-primary/80 to-secondary/80 flex items-center justify-center cursor-pointer transition-all duration-300 ${
                          hoveredSpecialty === i ? 'scale-125 shadow-xl shadow-primary/40' : ''
                        }`}
                        whileHover={{ scale: 1.3 }}
                      >
                        <spec.icon className="w-6 h-6 text-white" />
                      </motion.div>

                      {/* Tooltip */}
                      {hoveredSpecialty === i && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-2 bg-card border border-border rounded-lg shadow-xl whitespace-nowrap z-50"
                        >
                          <div className="text-sm font-bold text-foreground">{spec.name}</div>
                          <div className="text-xs text-primary">{spec.cases} cases</div>
                        </motion.div>
                      )}
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* Inner Pulsing Core */}
              <motion.div
                className="absolute inset-24 rounded-full bg-gradient-to-br from-primary via-secondary to-accent flex items-center justify-center"
                animate={{
                  boxShadow: [
                    '0 0 30px rgba(34, 197, 94, 0.3)',
                    '0 0 60px rgba(34, 197, 94, 0.5)',
                    '0 0 30px rgba(34, 197, 94, 0.3)',
                  ],
                  scale: [1, 1.05, 1],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <motion.div
                  className="text-center"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Fingerprint className="w-16 h-16 text-white mx-auto mb-2" />
                  <div className="text-white font-bold text-xl">CareBrew+</div>
                  <div className="text-white/80 text-sm">AI Core</div>
                </motion.div>
              </motion.div>

              {/* Floating Data Points */}
              {floatingDataPointPositions.map((pos, i) => (
                <motion.div
                  key={i}
                  className="absolute w-3 h-3 rounded-full bg-primary"
                  style={{
                    left: `${pos.left}%`,
                    top: `${pos.top}%`,
                  }}
                  animate={{
                    scale: [0, 1, 0],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.3,
                  }}
                />
              ))}
            </div>
          </motion.div>
        </div>

        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{
                y: -10,
                scale: 1.05,
                boxShadow: '0 20px 40px rgba(34, 197, 94, 0.2)'
              }}
              className="relative group"
            >
              <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-6 text-center transition-all duration-300 group-hover:border-primary/30">
                {/* Glow Effect */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/5 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity" />

                <motion.div
                  className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center"
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                >
                  <stat.icon className="w-6 h-6 text-white" />
                </motion.div>

                <motion.div
                  className="text-3xl font-bold text-primary mb-1"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                >
                  {stat.value}
                </motion.div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant="hero"
              size="xl"
              className="group relative overflow-hidden"
            >
              <motion.span
                className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0"
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="relative z-10 flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Experience the Future
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Button>
          </motion.div>

          <p className="mt-4 text-sm text-muted-foreground">
            Join 500+ healthcare providers already transforming patient care
          </p>
        </motion.div>
      </div>
    </section>
  );
}
