'use client'

import { motion } from 'framer-motion';

interface MeshGradientProps {
  colors?: string[];
  opacity?: number;
}

export function MeshGradient({
  colors = ['hsl(152, 55%, 32%)', 'hsl(158, 60%, 42%)', 'hsl(165, 70%, 38%)'],
  opacity = 0.3
}: MeshGradientProps) {
  const positions = [
    { initial: { x: -200, y: -200 }, path: [100, -100, 100] },
    { initial: { x: 500, y: -100 }, path: [-200, 300, -200] },
    { initial: { x: 300, y: 400 }, path: [-100, -200, -100] },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden -z-10 pointer-events-none">
      {colors.map((color, i) => (
        <motion.div
          key={i}
          className="absolute w-[600px] h-[600px] rounded-full blur-3xl"
          style={{
            background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
            opacity,
            left: positions[i]?.initial.x || 0,
            top: positions[i]?.initial.y || 0,
          }}
          animate={{
            x: positions[i]?.path || [0, 100, 0],
            y: positions[i]?.path.map(v => -v) || [0, -100, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 15 + i * 5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 2,
          }}
        />
      ))}
    </div>
  );
}
