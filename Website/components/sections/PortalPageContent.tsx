'use client'

import { motion } from "framer-motion";
import { ArrowRight, Check, Sparkles, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PortalData } from "@/lib/portals-data";
import Link from "next/link";

interface PortalPageContentProps {
  portal: PortalData;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
};

export function PortalPageContent({ portal }: PortalPageContentProps) {
  const IconComponent = portal.icon;
  const PlatformIcon = portal.platformIcon;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Gradient Orbs */}
          <motion.div
            className={`absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br ${portal.gradient} opacity-20 blur-3xl`}
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className={`absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-tr ${portal.gradient} opacity-15 blur-3xl`}
            animate={{
              scale: [1.2, 1, 1.2],
              rotate: [90, 0, 90],
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          />

          {/* Grid Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px]" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Breadcrumb */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 text-sm text-muted-foreground mb-8"
          >
            <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
            <ChevronRight className="w-4 h-4" />
            <Link href="/#products" className="hover:text-foreground transition-colors">Products</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground">{portal.name}</span>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center"
          >
            {/* Left Content */}
            <div>
              <motion.div
                variants={itemVariants}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r ${portal.gradient} bg-opacity-10 border border-white/10 mb-6`}
              >
                <IconComponent className="w-5 h-5 text-white" />
                <span className="text-sm font-medium text-white">{portal.userType}</span>
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold mb-6"
              >
                <span className="text-foreground">{portal.heroTitle.split(' ').slice(0, -1).join(' ')} </span>
                <span
                  className="relative inline-block"
                  style={{
                    background: `linear-gradient(135deg, var(--tw-gradient-stops))`,
                    backgroundImage: `linear-gradient(135deg, ${getGradientColors(portal.gradient)})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {portal.heroTitle.split(' ').slice(-1)}
                </span>
              </motion.h1>

              <motion.p
                variants={itemVariants}
                className="text-lg lg:text-xl text-muted-foreground mb-8 leading-relaxed"
              >
                {portal.heroSubtitle}
              </motion.p>

              <motion.div
                variants={itemVariants}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Button variant="hero" size="lg" className="group">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Get Started
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button variant="outline" size="lg">
                  Watch Demo
                </Button>
              </motion.div>

              {/* Platform Badge */}
              <motion.div
                variants={itemVariants}
                className="mt-8 flex items-center gap-3 text-sm text-muted-foreground"
              >
                <PlatformIcon className="w-5 h-5" />
                <span>Available on {portal.platform}</span>
              </motion.div>
            </div>

            {/* Right Visual */}
            <motion.div
              variants={itemVariants}
              className="relative"
            >
              <div className="relative aspect-square max-w-lg mx-auto">
                {/* Outer Ring */}
                <motion.div
                  className={`absolute inset-0 rounded-full border-2 border-dashed opacity-30`}
                  style={{ borderColor: getFirstColor(portal.gradient) }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                />

                {/* Middle Ring */}
                <motion.div
                  className="absolute inset-8 rounded-full border opacity-20"
                  style={{ borderColor: getFirstColor(portal.gradient) }}
                  animate={{ rotate: -360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                />

                {/* Feature Icons Orbiting */}
                {portal.features.slice(0, 6).map((feature, i) => {
                  const angle = (i / 6) * 360;
                  const radius = 42;
                  const x = Math.cos((angle * Math.PI) / 180) * radius;
                  const y = Math.sin((angle * Math.PI) / 180) * radius;
                  const FeatureIcon = feature.icon;

                  return (
                    <motion.div
                      key={feature.title}
                      className="absolute w-12 h-12 rounded-xl bg-card/80 backdrop-blur-sm border border-border flex items-center justify-center"
                      style={{
                        left: `${50 + x}%`,
                        top: `${50 + y}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      animate={{
                        y: [0, -10, 0],
                        rotate: [0, 5, -5, 0],
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        delay: i * 0.3,
                      }}
                      whileHover={{ scale: 1.2 }}
                    >
                      <FeatureIcon className="w-6 h-6 text-primary" />
                    </motion.div>
                  );
                })}

                {/* Center Icon */}
                <motion.div
                  className={`absolute inset-24 rounded-full bg-gradient-to-br ${portal.gradient} flex items-center justify-center`}
                  animate={{
                    boxShadow: [
                      '0 0 40px rgba(34, 197, 94, 0.3)',
                      '0 0 80px rgba(34, 197, 94, 0.5)',
                      '0 0 40px rgba(34, 197, 94, 0.3)',
                    ],
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <IconComponent className="w-20 h-20 text-white" />
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-border bg-muted/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {portal.stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <motion.div
                  className={`text-4xl lg:text-5xl font-bold bg-gradient-to-r ${portal.gradient} bg-clip-text text-transparent`}
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: index * 0.2 }}
                >
                  {stat.value}
                </motion.div>
                <div className="text-sm text-muted-foreground mt-2">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 lg:py-32 relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-4">
              Powerful <span className={`bg-gradient-to-r ${portal.gradient} bg-clip-text text-transparent`}>Features</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {portal.description}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {portal.features.map((feature, index) => {
              const FeatureIcon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -10, scale: 1.02 }}
                  className="group relative"
                >
                  <div className="relative bg-card/80 backdrop-blur-sm border border-border rounded-2xl p-6 lg:p-8 h-full transition-all duration-300 group-hover:border-primary/30 group-hover:shadow-xl group-hover:shadow-primary/10">
                    {/* Gradient Glow on Hover */}
                    <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${portal.gradient} opacity-0 group-hover:opacity-5 transition-opacity`} />

                    <motion.div
                      className={`w-14 h-14 rounded-xl bg-gradient-to-br ${portal.gradient} flex items-center justify-center mb-6`}
                      whileHover={{ rotate: 360, scale: 1.1 }}
                      transition={{ duration: 0.5 }}
                    >
                      <FeatureIcon className="w-7 h-7 text-white" />
                    </motion.div>

                    <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 lg:py-32 bg-muted/30 relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
                Why Choose{' '}
                <span className={`bg-gradient-to-r ${portal.gradient} bg-clip-text text-transparent`}>
                  {portal.shortName} Portal
                </span>
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                {portal.purpose}. Experience the next generation of healthcare technology designed specifically for {portal.userType.toLowerCase()}.
              </p>

              <div className="space-y-4">
                {portal.benefits.map((benefit, index) => (
                  <motion.div
                    key={benefit}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${portal.gradient} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                      <Check className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-foreground">{benefit}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right Visual */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className={`relative bg-gradient-to-br ${portal.gradient} rounded-3xl p-8 lg:p-12`}>
                <div className="absolute inset-0 rounded-3xl bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:20px_20px]" />

                <div className="relative text-center text-white">
                  <IconComponent className="w-24 h-24 mx-auto mb-6 opacity-90" />
                  <h3 className="text-2xl font-bold mb-2">{portal.name}</h3>
                  <p className="text-white/80">{portal.platform}</p>
                </div>

                {/* Floating Elements */}
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-3 h-3 rounded-full bg-white/30"
                    style={{
                      left: `${15 + i * 18}%`,
                      top: `${20 + (i % 3) * 25}%`,
                    }}
                    animate={{
                      y: [0, -15, 0],
                      opacity: [0.3, 0.7, 0.3],
                    }}
                    transition={{
                      duration: 2 + i * 0.3,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                  />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 lg:py-32 relative overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-r ${portal.gradient} opacity-5`} />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold mb-6">
              Ready to Transform Your{' '}
              <span className={`bg-gradient-to-r ${portal.gradient} bg-clip-text text-transparent`}>
                Healthcare Experience
              </span>
              ?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join thousands of {portal.userType.toLowerCase()} who are already using {portal.name} to revolutionize their healthcare journey.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="hero" size="lg" className="group">
                <Sparkles className="w-5 h-5 mr-2" />
                Start Free Trial
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button variant="outline" size="lg">
                Contact Sales
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

// Helper functions to extract colors from gradient classes
function getGradientColors(gradient: string): string {
  // All green-based gradients
  return '#10b981, #14b8a6, #22c55e';
}

function getFirstColor(gradient: string): string {
  // Primary green color
  return '#10b981';
}
