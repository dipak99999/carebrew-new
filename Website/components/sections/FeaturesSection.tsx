'use client'

import { motion } from "framer-motion";
import {
  Shield,
  Link2,
  BarChart3,
  Cloud,
  Smartphone,
  Award,
  Brain,
  Headphones,
  Sparkles
} from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "Blockchain-Verified Trust",
    description: "Immutable credential verification and tamper-proof medical records on distributed ledger.",
    gradient: "from-primary to-secondary",
  },
  {
    icon: Link2,
    title: "Seamless Integration",
    description: "FHIR R4, HL7, and DICOM compliant. Connect with any healthcare system worldwide.",
    gradient: "from-secondary to-accent",
  },
  {
    icon: BarChart3,
    title: "Actionable Insights",
    description: "Real-time dashboards and predictive analytics for informed decision-making.",
    gradient: "from-accent to-primary",
  },
  {
    icon: Cloud,
    title: "Scalable Infrastructure",
    description: "AWS/Azure hosted, auto-scaling architecture with 99.9% uptime guaranteed.",
    gradient: "from-primary to-accent",
  },
  {
    icon: Smartphone,
    title: "Access Anywhere",
    description: "Native mobile apps for patients, doctors, and staff. Work from anywhere.",
    gradient: "from-secondary to-primary",
  },
  {
    icon: Award,
    title: "Regulatory Compliance",
    description: "HIPAA, GDPR, NABH, and JCI compliant out of the box.",
    gradient: "from-accent to-secondary",
  },
  {
    icon: Brain,
    title: "Intelligent Automation",
    description: "AI-driven clinical decision support, fraud detection, and workflow optimization.",
    gradient: "from-primary to-secondary",
  },
  {
    icon: Headphones,
    title: "Always Available",
    description: "Round-the-clock support with dedicated customer success managers.",
    gradient: "from-secondary to-accent",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 lg:py-32 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-muted/30 via-background to-muted/50" />

      {/* Floating Orbs */}
      <motion.div
        className="absolute top-20 right-20 w-96 h-96 rounded-full bg-primary/10 blur-3xl"
        animate={{
          x: [0, -50, 0],
          y: [0, 50, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-20 left-20 w-80 h-80 rounded-full bg-secondary/10 blur-3xl"
        animate={{
          x: [0, 40, 0],
          y: [0, -30, 0],
          scale: [1.1, 1, 1.1],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />
      <motion.div
        className="absolute top-1/2 left-1/3 w-64 h-64 rounded-full bg-accent/10 blur-3xl"
        animate={{
          scale: [1, 1.4, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 4 }}
      />

      {/* Animated Hexagon Grid Pattern */}
      <div className="absolute inset-0 opacity-10">
        <svg width="100%" height="100%" className="absolute inset-0">
          <defs>
            <pattern id="hexagons" width="50" height="43.4" patternUnits="userSpaceOnUse" patternTransform="scale(2)">
              <polygon
                points="24.8,22 37.3,29.2 37.3,43.4 24.8,50.6 12.3,43.4 12.3,29.2"
                fill="none"
                stroke="hsl(152, 55%, 32%)"
                strokeWidth="0.5"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hexagons)" />
        </svg>
      </div>

      {/* Floating Particles */}
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-primary/50 rounded-full"
          style={{
            left: `${5 + i * 8}%`,
            top: `${10 + (i % 4) * 20}%`,
          }}
          animate={{
            y: [0, -40, 0],
            opacity: [0.2, 0.8, 0.2],
            scale: [1, 2, 1],
          }}
          transition={{
            duration: 4 + i * 0.3,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.2,
          }}
        />
      ))}

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header with 3D Effect */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <motion.span
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4 border border-primary/20"
            whileHover={{ scale: 1.05, boxShadow: '0 0 25px hsl(152, 55%, 32%, 0.4)' }}
          >
            <Sparkles className="w-4 h-4" />
            Why CareBrew+
          </motion.span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-foreground">
            Built for Healthcare,{" "}
            <span
              className="text-primary"
              style={{
                textShadow: `
                  1px 1px 0 hsl(152, 55%, 28%),
                  2px 2px 0 hsl(152, 55%, 26%),
                  3px 3px 0 hsl(152, 55%, 24%),
                  4px 4px 10px rgba(0,0,0,0.2)
                `,
              }}
            >
              Designed for the Future
            </span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Enterprise-grade features that empower healthcare providers to deliver exceptional care
          </p>
        </motion.div>

        {/* Features Grid - Crazy 3D Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 perspective-1200">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 50, rotateX: -15 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.08 }}
              whileHover={{
                y: -20,
                rotateX: 8,
                rotateY: index % 2 === 0 ? -5 : 5,
                scale: 1.02,
                transition: { duration: 0.4 },
              }}
              className="group relative"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Glow Effect Behind Card */}
              <motion.div
                className={`absolute -inset-3 rounded-3xl bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-30 blur-xl transition-all duration-500`}
              />

              {/* Main Card */}
              <div
                className="relative h-full p-6 lg:p-8 rounded-2xl bg-card/90 backdrop-blur-md border border-border/50 overflow-hidden"
                style={{
                  transformStyle: 'preserve-3d',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.3)',
                }}
              >
                {/* Animated Border Gradient */}
                <div className="absolute inset-0 rounded-2xl p-[1px] overflow-hidden">
                  <motion.div
                    className="absolute inset-0 rounded-2xl"
                    style={{
                      background: `linear-gradient(90deg, hsl(152, 55%, 32%), hsl(158, 60%, 42%), hsl(165, 70%, 38%), hsl(152, 55%, 32%))`,
                      backgroundSize: '300% 100%',
                      opacity: 0,
                    }}
                    whileHover={{
                      opacity: 1,
                    }}
                    animate={{
                      backgroundPosition: ['0% 0%', '100% 0%', '0% 0%'],
                    }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  />
                </div>

                {/* Inner Content */}
                <div className="relative" style={{ transform: 'translateZ(25px)' }}>
                  {/* Icon with 3D Effect */}
                  <motion.div
                    className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5 relative`}
                    whileHover={{
                      rotateY: 360,
                      scale: 1.15,
                      boxShadow: '0 20px 40px rgba(34, 197, 94, 0.4)',
                    }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    style={{
                      transformStyle: "preserve-3d",
                      boxShadow: '0 10px 25px rgba(34, 197, 94, 0.25)',
                    }}
                  >
                    <feature.icon className="w-7 h-7 text-white" />
                    {/* Icon Shine */}
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-white/30 to-transparent" />
                  </motion.div>

                  {/* Title */}
                  <h3 className="text-lg font-display font-bold text-foreground mb-3 group-hover:text-primary transition-colors duration-300">
                    {feature.title}
                  </h3>

                  {/* Description */}
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                {/* Corner Sparkle */}
                <motion.div
                  className="absolute top-3 right-3 text-primary/30 group-hover:text-primary/60 transition-colors duration-300"
                  animate={{
                    rotate: [0, 180, 360],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Sparkles className="w-4 h-4" />
                </motion.div>

                {/* Bottom Gradient Shine */}
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                />

                {/* Floating Dots on Hover */}
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    className={`absolute w-2 h-2 rounded-full bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-60`}
                    style={{
                      left: `${20 + i * 30}%`,
                      bottom: '20%',
                    }}
                    initial={{ y: 0 }}
                    whileHover={{
                      y: [-10, -30, -10],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                  />
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom Decorative Element */}
        <motion.div
          className="mt-20 flex justify-center items-center gap-4"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          <div className="w-20 h-px bg-gradient-to-r from-transparent to-primary/50" />
          <motion.div
            className="w-3 h-3 rounded-full bg-primary"
            animate={{
              scale: [1, 1.5, 1],
              boxShadow: [
                '0 0 10px hsl(152, 55%, 32%, 0.3)',
                '0 0 30px hsl(152, 55%, 32%, 0.6)',
                '0 0 10px hsl(152, 55%, 32%, 0.3)',
              ]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <div className="w-20 h-px bg-gradient-to-l from-transparent to-primary/50" />
        </motion.div>
      </div>
    </section>
  );
}
