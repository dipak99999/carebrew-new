'use client'

import { useEffect, useState } from "react";
import { motion, type Easing } from "framer-motion";
import { Play, ArrowRight, Shield, Award, CheckCircle, Heart, Stethoscope, Pill, Activity, Syringe, Plus, Globe, Users, Building2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MeshGradient } from "@/components/effects/MeshGradient";
import { FloatingParticles } from "@/components/effects/FloatingParticles";

const headlines = [
  "Transforming Healthcare",
  "Powering Medical Tourism",
  "Streamlining Hospitals",
];

const easeOut: Easing = [0.4, 0, 0.2, 1];

// Floating medical icons for magical effect
const floatingIcons = [
  { Icon: Heart, delay: 0, x: "10%", y: "20%" },
  { Icon: Stethoscope, delay: 0.5, x: "85%", y: "15%" },
  { Icon: Pill, delay: 1, x: "15%", y: "70%" },
  { Icon: Activity, delay: 1.5, x: "80%", y: "75%" },
  { Icon: Syringe, delay: 2, x: "50%", y: "10%" },
  { Icon: Plus, delay: 0.3, x: "90%", y: "45%" },
  { Icon: Heart, delay: 0.8, x: "5%", y: "45%" },
];

// Feature highlights for the visual section
const features = [
  { icon: Globe, label: "Global Network", value: "35+ Countries" },
  { icon: Users, label: "Patients Served", value: "2M+" },
  { icon: Building2, label: "Hospitals", value: "500+" },
  { icon: Zap, label: "Uptime", value: "99.9%" },
];

export function HeroSection() {
  const [currentHeadline, setCurrentHeadline] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeadline((prev) => (prev + 1) % headlines.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: easeOut },
    },
  };

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden mesh-gradient">
      {/* Animated Mesh Gradient Background */}
      <MeshGradient
        colors={[
          'hsl(152, 55%, 32%)',   // Primary forest green
          'hsl(158, 60%, 42%)',   // Secondary emerald
          'hsl(165, 70%, 38%)',   // Accent mint
        ]}
        opacity={0.3}
      />

      {/* Floating Particles */}
      <FloatingParticles
        particleCount={60}
        color="rgba(34, 197, 94, 0.6)"
        opacity={0.7}
      />

      {/* Floating Medical Icons - Magical Effect */}
      {floatingIcons.map((item, index) => (
        <motion.div
          key={index}
          className="absolute pointer-events-none z-0"
          style={{ left: item.x, top: item.y }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{
            opacity: [0.2, 0.5, 0.2],
            scale: [0.8, 1.2, 0.8],
            rotate: [0, 360],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 6,
            delay: item.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <item.Icon className="w-8 h-8 text-primary/30" />
        </motion.div>
      ))}

      {/* DNA Helix Animation */}
      <div className="absolute left-0 top-1/4 w-20 h-96 pointer-events-none opacity-20">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-3 h-3 rounded-full bg-primary"
            style={{ top: `${i * 8}%` }}
            animate={{
              x: [0, 40, 0, -40, 0],
              scale: [1, 1.5, 1, 1.5, 1],
            }}
            transition={{
              duration: 4,
              delay: i * 0.15,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Heartbeat Line */}
      <svg className="absolute bottom-20 left-0 w-full h-20 pointer-events-none opacity-10" viewBox="0 0 1200 100">
        <motion.path
          d="M0,50 L200,50 L230,20 L260,80 L290,30 L320,70 L350,50 L1200,50"
          fill="none"
          stroke="hsl(152, 55%, 32%)"
          strokeWidth="3"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        />
      </svg>

      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-primary/15 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.15, 0.25, 0.15],
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-secondary/15 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.2, 0.1, 0.2],
          }}
          transition={{ duration: 8, repeat: Infinity, delay: 2 }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] bg-accent/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left Content */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center lg:text-left"
            style={{
              transform: `perspective(1000px) rotateY(${mousePosition.x * 0.02}deg) rotateX(${-mousePosition.y * 0.02}deg)`,
            }}
          >
            {/* Badge */}
            <motion.div variants={itemVariants}>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20 shadow-lg shadow-primary/10">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                Trusted by 500+ Healthcare Providers
              </span>
            </motion.div>

            {/* 3D Headline */}
            <motion.h1
              variants={itemVariants}
              className="mt-8 text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-display leading-tight"
            >
              <span className="text-foreground relative">
                <motion.span
                  key={currentHeadline}
                  initial={{ opacity: 0, y: 40, rotateX: -90 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  exit={{ opacity: 0, y: -40, rotateX: 90 }}
                  transition={{ duration: 0.8, ease: easeOut }}
                  className="inline-block"
                  style={{
                    transformStyle: 'preserve-3d',
                    perspective: '1000px',
                  }}
                >
                  {/* 3D Text with depth - lighter font weight */}
                  <span
                    className="relative inline-block font-semibold italic hero-gradient-text"
                  >
                    {headlines[currentHeadline]}
                  </span>
                </motion.span>
              </span>
              <br />
              <motion.span
                className="text-foreground/90 dark:text-foreground relative inline-block mt-2 font-bold"
                animate={{
                  textShadow: [
                    '2px 2px 4px rgba(0,0,0,0.1)',
                    '4px 4px 8px rgba(0,0,0,0.15)',
                    '2px 2px 4px rgba(0,0,0,0.1)',
                  ],
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                with Intelligent Technology
              </motion.span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              variants={itemVariants}
              className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-xl mx-auto lg:mx-0"
            >
              From seamless hospital operations to trusted cross-border care —
              CareBrew+ powers the future of healthcare delivery.
            </motion.p>

            {/* 3D CTAs */}
            <motion.div
              variants={itemVariants}
              className="mt-10 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <Button
                variant="hero"
                size="lg"
                className="group relative overflow-hidden btn-3d"
                style={{
                  background: 'linear-gradient(135deg, hsl(152, 55%, 32%) 0%, hsl(158, 60%, 42%) 100%)',
                  boxShadow: `
                    0 4px 0 hsl(152, 55%, 22%),
                    0 6px 20px rgba(34, 197, 94, 0.4),
                    inset 0 1px 0 rgba(255,255,255,0.2)
                  `,
                }}
              >
                <span className="relative z-10 flex items-center gap-2">
                  Request a Demo
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="group relative backdrop-blur-sm"
                style={{
                  boxShadow: '0 4px 15px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.5)',
                  border: '2px solid hsl(152, 55%, 32%)',
                }}
              >
                <Play className="w-5 h-5" />
                Watch Video
              </Button>
            </motion.div>

            {/* Trust Badges */}
            <motion.div
              variants={itemVariants}
              className="mt-12 flex flex-wrap gap-6 justify-center lg:justify-start"
            >
              {[
                { icon: Shield, label: "HIPAA Compliant" },
                { icon: Award, label: "ISO 27001" },
                { icon: CheckCircle, label: "NABH Ready" },
              ].map((badge, i) => (
                <motion.div
                  key={badge.label}
                  className="flex items-center gap-2 text-sm text-muted-foreground px-3 py-2 rounded-lg bg-card/70 dark:bg-card/50 backdrop-blur-sm shadow-md border border-border/30"
                  whileHover={{
                    scale: 1.05,
                    boxShadow: '0 8px 25px rgba(34, 197, 94, 0.2)',
                    y: -2,
                  }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  <badge.icon className="w-5 h-5 text-primary" />
                  <span>{badge.label}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Visual - 3D Healthcare Network */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative perspective-1200"
            style={{
              transform: `perspective(1200px) rotateY(${mousePosition.x * 0.05}deg) rotateX(${-mousePosition.y * 0.05}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Central Hexagon Network */}
            <div className="relative w-full aspect-square max-w-lg mx-auto">
              {/* Outer Rotating Ring */}
              <motion.div
                className="absolute inset-0"
                animate={{ rotate: 360 }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              >
                <svg viewBox="0 0 400 400" className="w-full h-full">
                  <defs>
                    <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="hsl(152, 55%, 32%)" stopOpacity="0.3" />
                      <stop offset="50%" stopColor="hsl(158, 60%, 42%)" stopOpacity="0.5" />
                      <stop offset="100%" stopColor="hsl(165, 70%, 38%)" stopOpacity="0.3" />
                    </linearGradient>
                  </defs>
                  <circle cx="200" cy="200" r="180" fill="none" stroke="url(#ringGradient)" strokeWidth="2" strokeDasharray="20 10" />
                  <circle cx="200" cy="200" r="150" fill="none" stroke="url(#ringGradient)" strokeWidth="1" strokeDasharray="10 15" />
                </svg>
              </motion.div>

              {/* Inner Pulsing Circle */}
              <motion.div
                className="absolute inset-[15%] rounded-full"
                style={{
                  background: 'radial-gradient(circle, hsl(152, 55%, 32%, 0.15) 0%, transparent 70%)',
                }}
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 0.8, 0.5],
                }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />

              {/* Central Logo/Icon */}
              <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, hsl(152, 55%, 32%) 0%, hsl(158, 60%, 42%) 100%)',
                  boxShadow: `
                    0 20px 60px rgba(34, 197, 94, 0.4),
                    0 0 80px rgba(34, 197, 94, 0.3),
                    inset 0 2px 0 rgba(255,255,255,0.3)
                  `,
                  transform: 'translateZ(60px)',
                }}
                animate={{
                  boxShadow: [
                    '0 20px 60px rgba(34, 197, 94, 0.4), 0 0 80px rgba(34, 197, 94, 0.3)',
                    '0 30px 80px rgba(34, 197, 94, 0.6), 0 0 120px rgba(34, 197, 94, 0.5)',
                    '0 20px 60px rgba(34, 197, 94, 0.4), 0 0 80px rgba(34, 197, 94, 0.3)',
                  ],
                }}
                transition={{ duration: 3, repeat: Infinity }}
                whileHover={{ scale: 1.1 }}
              >
                <div className="text-center">
                  <Plus className="w-12 h-12 text-white mx-auto" strokeWidth={3} />
                  <span className="text-white font-bold text-sm mt-1 block">CareBrew+</span>
                </div>
              </motion.div>

              {/* Orbiting Feature Cards */}
              {features.map((feature, index) => {
                const angle = (index * 90) * (Math.PI / 180);
                const radius = 42; // percentage from center
                const x = 50 + radius * Math.cos(angle - Math.PI / 2);
                const y = 50 + radius * Math.sin(angle - Math.PI / 2);

                return (
                  <motion.div
                    key={feature.label}
                    className="absolute"
                    style={{
                      left: `${x}%`,
                      top: `${y}%`,
                      transform: 'translate(-50%, -50%) translateZ(40px)',
                    }}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: [0, -8, 0],
                    }}
                    transition={{
                      opacity: { delay: 0.5 + index * 0.15, duration: 0.5 },
                      scale: { delay: 0.5 + index * 0.15, duration: 0.5 },
                      y: { duration: 3, repeat: Infinity, ease: "easeInOut", delay: index * 0.5 },
                    }}
                    whileHover={{
                      scale: 1.15,
                      zIndex: 10,
                    }}
                  >
                    <div
                      className="px-4 py-3 rounded-xl backdrop-blur-md relative overflow-hidden group cursor-pointer bg-card/95 dark:bg-card/90 border border-border/50"
                      style={{
                        boxShadow: `
                          0 15px 40px rgba(0,0,0,0.1),
                          0 0 30px rgba(34, 197, 94, 0.15)
                        `,
                      }}
                    >
                      {/* Glow on hover */}
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                      <div className="relative flex items-center gap-3">
                        <motion.div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{
                            background: 'linear-gradient(135deg, hsl(152, 55%, 32%) 0%, hsl(158, 60%, 42%) 100%)',
                            boxShadow: '0 4px 15px rgba(34, 197, 94, 0.3)',
                          }}
                          whileHover={{ rotate: 360 }}
                          transition={{ duration: 0.5 }}
                        >
                          <feature.icon className="w-5 h-5 text-white" />
                        </motion.div>
                        <div>
                          <p className="text-xs text-muted-foreground">{feature.label}</p>
                          <p className="text-lg font-bold text-foreground">{feature.value}</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {/* Connecting Lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 400 400">
                {features.map((_, index) => {
                  const angle = (index * 90) * (Math.PI / 180);
                  const radius = 168;
                  const x = 200 + radius * Math.cos(angle - Math.PI / 2);
                  const y = 200 + radius * Math.sin(angle - Math.PI / 2);

                  return (
                    <motion.line
                      key={index}
                      x1="200"
                      y1="200"
                      x2={x}
                      y2={y}
                      stroke="url(#ringGradient)"
                      strokeWidth="2"
                      strokeDasharray="5 5"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.5 }}
                      transition={{ duration: 1, delay: 0.8 + index * 0.2 }}
                    />
                  );
                })}
              </svg>

              {/* Floating Particles around the network */}
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 rounded-full bg-primary/60"
                  style={{
                    left: `${20 + i * 10}%`,
                    top: `${15 + (i % 4) * 20}%`,
                  }}
                  animate={{
                    y: [0, -20, 0],
                    x: [0, 10, 0],
                    opacity: [0.3, 0.8, 0.3],
                    scale: [1, 1.5, 1],
                  }}
                  transition={{
                    duration: 3 + i * 0.3,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: i * 0.2,
                  }}
                />
              ))}
            </div>

            {/* Floating Card - Verified */}
            <motion.div
              className="absolute -top-4 -right-4 rounded-xl p-4 shadow-xl bg-card/95 dark:bg-card/90 backdrop-blur-xl border border-border/50"
              style={{
                boxShadow: `
                  0 20px 40px rgba(0,0,0,0.1),
                  0 0 30px rgba(34, 197, 94, 0.15)
                `,
                transform: 'translateZ(80px)',
              }}
              initial={{ opacity: 0, y: 20, rotateX: -20 }}
              animate={{
                opacity: 1,
                y: [0, -10, 0],
                rotateX: 0,
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.8,
              }}
            >
              <div className="flex items-center gap-3">
                <motion.div
                  className="w-12 h-12 rounded-full flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, hsl(152, 55%, 90%) 0%, hsl(158, 60%, 85%) 100%)',
                  }}
                  animate={{
                    boxShadow: [
                      '0 0 20px rgba(34, 197, 94, 0.3)',
                      '0 0 40px rgba(34, 197, 94, 0.5)',
                      '0 0 20px rgba(34, 197, 94, 0.3)',
                    ],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <CheckCircle className="w-6 h-6 text-primary" />
                </motion.div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Blockchain Verified</p>
                  <p className="text-xs text-primary">Secure & Trusted</p>
                </div>
              </div>
            </motion.div>

            {/* Floating Card - Live */}
            <motion.div
              className="absolute -bottom-4 -left-4 rounded-xl p-4 shadow-xl bg-card/95 dark:bg-card/90 backdrop-blur-xl border border-border/50"
              style={{
                boxShadow: `
                  0 20px 40px rgba(0,0,0,0.1),
                  0 0 30px rgba(34, 197, 94, 0.15)
                `,
                transform: 'translateZ(60px)',
              }}
              initial={{ opacity: 0, y: 20, rotateX: -20 }}
              animate={{
                opacity: 1,
                y: [0, -8, 0],
                rotateX: 0,
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1.2,
              }}
            >
              <div className="flex items-center gap-3">
                <motion.div
                  className="w-12 h-12 rounded-full flex items-center justify-center relative"
                  style={{
                    background: 'linear-gradient(135deg, hsl(152, 55%, 90%) 0%, hsl(158, 60%, 85%) 100%)',
                  }}
                >
                  <Activity className="w-6 h-6 text-primary" />
                  <motion.div
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-green-500 border-2 border-white"
                    animate={{
                      scale: [1, 1.2, 1],
                    }}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                </motion.div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Live Operations</p>
                  <p className="text-xs text-muted-foreground">Real-time Sync</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 rounded-full border-2 border-primary/30 flex items-start justify-center p-2 backdrop-blur-sm"
          style={{
            boxShadow: '0 4px 15px rgba(34, 197, 94, 0.2)',
          }}
        >
          <motion.div
            className="w-1.5 h-3 rounded-full bg-primary/50"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
