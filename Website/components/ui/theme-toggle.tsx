'use client'

import { useTheme } from "next-themes"
import { motion, AnimatePresence } from "framer-motion"
import { Sun, Moon } from "lucide-react"
import { useEffect, useState } from "react"

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="w-11 h-11 rounded-xl bg-primary/20 border-2 border-primary/40 animate-pulse" />
    )
  }

  const isDark = resolvedTheme === 'dark'

  return (
    <motion.button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="relative w-11 h-11 rounded-xl flex items-center justify-center overflow-hidden group border-2"
      style={{
        background: isDark
          ? 'linear-gradient(145deg, hsl(155, 25%, 12%) 0%, hsl(158, 30%, 8%) 100%)'
          : 'linear-gradient(145deg, hsl(152, 55%, 95%) 0%, hsl(152, 50%, 90%) 100%)',
        boxShadow: isDark
          ? '0 4px 20px rgba(34, 197, 94, 0.25), inset 0 1px 0 rgba(255,255,255,0.1)'
          : '0 4px 15px rgba(34, 197, 94, 0.2), inset 0 1px 0 rgba(255,255,255,0.8)',
        borderColor: isDark
          ? 'hsl(152, 60%, 45%)'
          : 'hsl(152, 55%, 32%)',
      }}
      whileHover={{
        scale: 1.08,
        boxShadow: isDark
          ? '0 8px 30px rgba(34, 197, 94, 0.3), inset 0 1px 0 rgba(255,255,255,0.15)'
          : '0 8px 30px rgba(34, 197, 94, 0.25), inset 0 1px 0 rgba(255,255,255,0.9)',
      }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {/* Background glow effect */}
      <motion.div
        className="absolute inset-0 rounded-xl"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 50%, hsl(152, 60%, 45%, 0.2) 0%, transparent 70%)'
            : 'radial-gradient(circle at 50% 50%, hsl(45, 100%, 60%, 0.2) 0%, transparent 70%)',
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.5, 0.8, 0.5],
        }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Icon container with rotation animation */}
      <AnimatePresence mode="wait">
        {isDark ? (
          <motion.div
            key="moon"
            initial={{ rotate: -90, scale: 0, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 90, scale: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="relative z-10"
          >
            <Moon className="w-5 h-5 text-primary" />
            {/* Stars around moon */}
            <motion.div
              className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-primary/60"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
            />
            <motion.div
              className="absolute -bottom-0.5 -left-1 w-1 h-1 rounded-full bg-primary/40"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.3, 0.8, 0.3],
              }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="sun"
            initial={{ rotate: 90, scale: 0, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: -90, scale: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="relative z-10"
          >
            <Sun className="w-5 h-5 text-amber-500" />
            {/* Sun rays */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            >
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-0.5 h-1 bg-amber-400/50 rounded-full"
                  style={{
                    transform: `rotate(${i * 45}deg) translateY(-12px)`,
                  }}
                  animate={{
                    opacity: [0.3, 0.7, 0.3],
                    scaleY: [1, 1.3, 1],
                  }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    delay: i * 0.1,
                  }}
                />
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shimmer effect on hover */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
        initial={{ x: '-100%' }}
        whileHover={{ x: '100%' }}
        transition={{ duration: 0.5 }}
      />
    </motion.button>
  )
}
