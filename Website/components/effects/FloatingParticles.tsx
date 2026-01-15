'use client'

import { useEffect, useRef } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';

interface FloatingParticlesProps {
  particleCount?: number;
  color?: string;
  opacity?: number;
}

class Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  maxOpacity: number;

  constructor(canvasWidth: number, canvasHeight: number, maxOpacity: number) {
    this.x = Math.random() * canvasWidth;
    this.y = canvasHeight + Math.random() * 100;
    this.size = Math.random() * 3 + 1;
    this.speedY = Math.random() * 0.5 + 0.2;
    this.speedX = (Math.random() - 0.5) * 0.3;
    this.opacity = 0;
    this.maxOpacity = maxOpacity;
  }

  update(canvasHeight: number) {
    this.y -= this.speedY;
    this.x += this.speedX;

    // Fade in/out based on position
    if (this.y > canvasHeight * 0.8) {
      this.opacity = Math.min(this.opacity + 0.02, this.maxOpacity);
    } else if (this.y < canvasHeight * 0.2) {
      this.opacity = Math.max(this.opacity - 0.02, 0);
    } else {
      this.opacity = Math.min(this.opacity + 0.01, this.maxOpacity);
    }

    // Reset if out of bounds
    if (this.y < -10 || this.opacity <= 0 && this.y < canvasHeight * 0.1) {
      this.y = canvasHeight + 10;
      this.x = Math.random() * canvasHeight;
      this.opacity = 0;
    }
  }

  draw(ctx: CanvasRenderingContext2D, color: string) {
    ctx.fillStyle = color;
    ctx.globalAlpha = this.opacity;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

export function FloatingParticles({
  particleCount,
  color = 'rgba(173, 216, 230, 1)',
  opacity = 0.6
}: FloatingParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>();
  const isMobile = useIsMobile();

  const count = particleCount || (isMobile ? 20 : 50);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;

      // Reinitialize particles on resize
      particlesRef.current = Array.from(
        { length: count },
        () => new Particle(canvas.width, canvas.height, opacity)
      );
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particlesRef.current.forEach(particle => {
        particle.update(canvas.height);
        particle.draw(ctx, color);
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [count, color, opacity, isMobile]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches && animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none -z-10"
      style={{ width: '100%', height: '100%' }}
    />
  );
}
