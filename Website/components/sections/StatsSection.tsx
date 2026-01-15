'use client'

import { useEffect, useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Building2, Users, Globe, Clock, Zap, Sparkles } from "lucide-react";

const stats = [
  {
    icon: Building2,
    value: 500,
    suffix: "+",
    label: "Healthcare Providers",
    color: "from-primary to-secondary",
  },
  {
    icon: Users,
    value: 2,
    suffix: "M+",
    label: "Patients Served",
    color: "from-secondary to-accent",
  },
  {
    icon: Globe,
    value: 35,
    suffix: "+",
    label: "Countries",
    color: "from-accent to-primary",
  },
  {
    icon: Clock,
    value: 99.9,
    suffix: "%",
    label: "Uptime",
    decimals: 1,
    color: "from-primary to-accent",
  },
  {
    icon: Zap,
    value: 50,
    suffix: "M+",
    label: "Transactions",
    color: "from-secondary to-primary",
  },
];

function AnimatedCounter({
  value,
  suffix = "",
  decimals = 0,
  isInView
}: {
  value: number;
  suffix?: string;
  decimals?: number;
  isInView: boolean;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;

    const duration = 2000;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(current);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [isInView, value]);

  return (
    <span
      className="text-3d-ultra"
      style={{
        background: 'linear-gradient(135deg, hsl(152, 55%, 32%), hsl(158, 60%, 42%), hsl(165, 70%, 38%))',
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        color: 'transparent',
        textShadow: `
          1px 1px 0 hsl(152, 55%, 28%),
          2px 2px 0 hsl(152, 55%, 26%),
          3px 3px 6px rgba(0,0,0,0.15)
        `,
      }}
    >
      {decimals > 0 ? count.toFixed(decimals) : Math.floor(count)}
      {suffix}
    </span>
  );
}

export function StatsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="py-20 lg:py-28 relative overflow-hidden">
      {/* Animated Mesh Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-secondary/10 to-accent/5" />

      {/* Floating Orbs */}
      <motion.div
        className="absolute top-10 left-10 w-80 h-80 rounded-full bg-primary/15 blur-3xl"
        animate={{
          x: [0, 80, 0],
          y: [0, 40, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-secondary/15 blur-3xl"
        animate={{
          x: [0, -60, 0],
          y: [0, -40, 0],
          scale: [1.2, 1, 1.2],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 3 }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-accent/10 blur-3xl"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />

      {/* Animated Grid Pattern */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(hsl(152, 55%, 32%, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, hsl(152, 55%, 32%, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }} />
      </div>

      {/* Floating Sparkles */}
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-primary/60 rounded-full"
          style={{
            left: `${10 + i * 12}%`,
            top: `${20 + (i % 3) * 25}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.3, 1, 0.3],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 3 + i * 0.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.3,
          }}
        />
      ))}

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10" ref={ref}>
        {/* Section Header with 3D Text */}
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
            Our Impact
          </motion.span>
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-foreground"
            style={{
              textShadow: '2px 2px 4px rgba(0,0,0,0.1)',
            }}
          >
            Trusted by{" "}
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
              Healthcare Leaders
            </span>{" "}
            Worldwide
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Join hundreds of organizations transforming healthcare delivery
          </p>
        </motion.div>

        {/* Stats Grid with 3D Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 lg:gap-8 perspective-1200">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 50, rotateX: -20 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: index * 0.1 }}
              whileHover={{
                y: -15,
                rotateX: 10,
                rotateY: index % 2 === 0 ? 5 : -5,
                transition: { duration: 0.3 },
              }}
              className="group relative"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Glow Effect */}
              <motion.div
                className={`absolute -inset-2 rounded-3xl bg-gradient-to-r ${stat.color} opacity-0 group-hover:opacity-40 blur-xl transition-opacity duration-500`}
              />

              {/* 3D Card */}
              <div
                className="relative p-6 rounded-2xl bg-card/80 backdrop-blur-md border border-border/50 overflow-hidden"
                style={{
                  transformStyle: 'preserve-3d',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.2)',
                }}
              >
                {/* Animated Gradient Border */}
                <motion.div
                  className="absolute inset-0 rounded-2xl p-[1px]"
                  style={{
                    background: `linear-gradient(90deg, hsl(152, 55%, 32%), hsl(158, 60%, 42%), hsl(165, 70%, 38%), hsl(152, 55%, 32%))`,
                    backgroundSize: '300% 100%',
                    opacity: 0,
                  }}
                  whileHover={{
                    opacity: 1,
                    backgroundPosition: ['0% 0%', '100% 0%'],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                />

                {/* Inner Content */}
                <div className="relative" style={{ transform: 'translateZ(30px)' }}>
                  {/* Icon Container */}
                  <motion.div
                    className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center relative`}
                    whileHover={{
                      scale: 1.15,
                      rotateY: 180,
                      boxShadow: '0 15px 30px rgba(34, 197, 94, 0.4)',
                    }}
                    transition={{ duration: 0.5, type: "spring" }}
                    style={{
                      transformStyle: "preserve-3d",
                      boxShadow: '0 10px 25px rgba(34, 197, 94, 0.3)',
                    }}
                  >
                    <stat.icon className="w-8 h-8 text-white" />
                    {/* Icon Reflection */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/30 to-transparent" />
                  </motion.div>

                  {/* Counter with 3D Effect */}
                  <motion.div
                    className="text-4xl sm:text-5xl font-display font-bold mb-2 text-center"
                    animate={isInView ? {
                      textShadow: [
                        '0 0 20px rgba(34, 197, 94, 0.3)',
                        '0 0 40px rgba(34, 197, 94, 0.5)',
                        '0 0 20px rgba(34, 197, 94, 0.3)',
                      ]
                    } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <AnimatedCounter
                      value={stat.value}
                      suffix={stat.suffix}
                      decimals={stat.decimals}
                      isInView={isInView}
                    />
                  </motion.div>

                  {/* Label */}
                  <p className="text-muted-foreground text-sm text-center font-medium">
                    {stat.label}
                  </p>
                </div>

                {/* Corner Sparkle */}
                <motion.div
                  className="absolute top-2 right-2 text-primary/40"
                  animate={{
                    rotate: [0, 360],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Sparkles className="w-4 h-4" />
                </motion.div>

                {/* Bottom Shine Effect */}
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom Decorative Line */}
        <motion.div
          className="mt-16 flex justify-center"
          initial={{ opacity: 0, scaleX: 0 }}
          whileInView={{ opacity: 1, scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          <div className="w-48 h-1 rounded-full bg-gradient-to-r from-transparent via-primary to-transparent" />
        </motion.div>
      </div>
    </section>
  );
}
