'use client'

import { motion } from "framer-motion";
import { ArrowRight, MessageSquare, Sparkles, Star, Zap, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
    <section className="py-24 lg:py-32 relative overflow-hidden">
      {/* Deep Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-secondary to-accent" />

      {/* Animated Aurora Overlay */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(45deg, hsl(152, 55%, 25%, 0.8), hsl(158, 60%, 35%, 0.6), hsl(165, 70%, 30%, 0.8))',
          backgroundSize: '400% 400%',
        }}
        animate={{
          backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Floating Orbs */}
      <motion.div
        className="absolute top-20 left-20 w-64 h-64 rounded-full bg-white/10 blur-3xl"
        animate={{
          x: [0, 60, 0],
          y: [0, -40, 0],
          scale: [1, 1.3, 1],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-20 right-20 w-80 h-80 rounded-full bg-white/10 blur-3xl"
        animate={{
          x: [0, -50, 0],
          y: [0, 30, 0],
          scale: [1.2, 1, 1.2],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 3 }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-accent/20 blur-3xl"
        animate={{
          scale: [1, 1.5, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Animated Pattern Overlay */}
      <div className="absolute inset-0 opacity-10">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="cta-grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <circle cx="30" cy="30" r="2" fill="white" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cta-grid)" />
        </svg>
      </div>

      {/* Floating Stars */}
      {[...Array(10)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{
            left: `${5 + i * 10}%`,
            top: `${15 + (i % 4) * 20}%`,
          }}
          animate={{
            y: [0, -20, 0],
            opacity: [0.2, 0.8, 0.2],
            rotate: [0, 180, 360],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 3 + i * 0.3,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.2,
          }}
        >
          <Star className="w-3 h-3 text-white/40" fill="white" />
        </motion.div>
      ))}

      {/* Floating Medical Hearts */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={`heart-${i}`}
          className="absolute"
          style={{
            right: `${10 + i * 15}%`,
            bottom: `${20 + (i % 3) * 25}%`,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, 10, 0],
            opacity: [0.1, 0.4, 0.1],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: 4 + i * 0.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.5,
          }}
        >
          <Heart className="w-4 h-4 text-white/30" />
        </motion.div>
      ))}

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto text-center"
        >
          {/* Badge */}
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm text-white text-sm font-medium mb-6 border border-white/20"
            whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(255,255,255,0.3)' }}
            animate={{
              boxShadow: [
                '0 0 15px rgba(255,255,255,0.1)',
                '0 0 25px rgba(255,255,255,0.2)',
                '0 0 15px rgba(255,255,255,0.1)',
              ]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Sparkles className="w-4 h-4" />
            Start Your Transformation
          </motion.div>

          {/* 3D Headline */}
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-display font-bold text-white leading-tight"
            style={{
              textShadow: `
                2px 2px 0 hsl(152, 55%, 25%),
                4px 4px 0 hsl(152, 55%, 20%),
                6px 6px 15px rgba(0,0,0,0.3)
              `,
            }}
          >
            Ready to Revolutionize Your{" "}
            <motion.span
              className="relative inline-block"
              whileHover={{ scale: 1.05 }}
            >
              <span
                className="relative z-10"
                style={{
                  textShadow: `
                    2px 2px 0 hsl(165, 70%, 30%),
                    4px 4px 0 hsl(165, 70%, 25%),
                    6px 6px 15px rgba(0,0,0,0.4)
                  `,
                }}
              >
                Healthcare Operations?
              </span>
              {/* Animated Underline */}
              <motion.svg
                className="absolute -bottom-2 left-0 w-full"
                viewBox="0 0 300 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.5 }}
              >
                <motion.path
                  d="M2 10C50 3 150 3 298 10"
                  stroke="white"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeOpacity={0.6}
                />
              </motion.svg>
            </motion.span>
          </h2>

          {/* Subtext */}
          <p className="mt-6 text-xl text-white/80 max-w-2xl mx-auto">
            Join 500+ healthcare providers who trust CareBrew+ to deliver exceptional care
          </p>

          {/* 3D CTAs */}
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center perspective-1200">
            <motion.div
              initial={{ opacity: 0, y: 20, rotateX: -15 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              whileHover={{
                scale: 1.08,
                rotateX: 5,
                y: -5,
              }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <Button
                variant="hero"
                size="xl"
                className="group relative overflow-hidden bg-white text-primary hover:bg-white/95"
                style={{
                  boxShadow: '0 15px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.5)',
                }}
              >
                <motion.span
                  className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-primary/20"
                  animate={{
                    x: ['-100%', '100%'],
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
                <span className="relative z-10 flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Request a Free Demo
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20, rotateX: -15 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.4 }}
              whileHover={{
                scale: 1.08,
                rotateX: 5,
                y: -5,
              }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <Button
                variant="heroOutline"
                size="xl"
                className="group border-2 border-white/50 text-white hover:bg-white/10 backdrop-blur-sm"
                style={{
                  boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                }}
              >
                <MessageSquare className="w-5 h-5" />
                Talk to Sales
              </Button>
            </motion.div>
          </div>

          {/* Trust Text */}
          <motion.p
            className="mt-8 text-sm text-white/60"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
          >
            No credit card required • Free 14-day trial • Cancel anytime
          </motion.p>

          {/* 3D Floating Info Cards */}
          <div className="mt-16 perspective-1200">
            <motion.div
              initial={{ opacity: 0, y: 30, rotateX: -20 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap justify-center gap-4"
            >
              {[
                { label: "Setup Time", value: "< 2 weeks", icon: Zap },
                { label: "Training", value: "Included", icon: Star },
                { label: "Support", value: "24/7", icon: MessageSquare },
                { label: "Uptime SLA", value: "99.9%", icon: Sparkles },
              ].map((item, index) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  whileHover={{
                    y: -10,
                    rotateX: 10,
                    rotateY: index % 2 === 0 ? -5 : 5,
                    scale: 1.05,
                  }}
                  className="group relative"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Glow Effect */}
                  <div className="absolute -inset-2 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500" />

                  <div
                    className="relative px-6 py-4 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 overflow-hidden"
                    style={{
                      boxShadow: '0 10px 30px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-5 h-5 text-white/60 group-hover:text-white transition-colors" />
                      <div>
                        <p className="text-xs text-white/60">{item.label}</p>
                        <p className="text-lg font-bold text-white">{item.value}</p>
                      </div>
                    </div>

                    {/* Shimmer Effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                      initial={{ x: '-100%' }}
                      animate={{ x: '100%' }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatDelay: 3,
                        delay: index * 0.5,
                      }}
                    />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full"
        >
          <path
            d="M0 120V60C240 20 480 0 720 0C960 0 1200 20 1440 60V120H0Z"
            fill="hsl(var(--background))"
          />
        </svg>
      </div>
    </section>
  );
}
