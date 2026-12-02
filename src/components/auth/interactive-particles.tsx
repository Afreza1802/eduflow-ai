"use client";

import * as React from "react";
import { useTheme } from "next-themes";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseX: number;
  baseY: number;
  radius: number;
  color: string;
  alpha: number;
  phase: number;
  speed: number;
}

const LIGHT_PALETTE = [
  "37, 99, 235",   // Professional Blue
  "13, 148, 136",  // Muted Teal
  "109, 40, 217",  // Restrained Violet
  "100, 116, 139", // Slate
];

const DARK_PALETTE = [
  "96, 165, 250",  // Soft Blue
  "45, 212, 191",  // Soft Teal
  "167, 139, 250", // Soft Violet
  "148, 163, 184", // Slate
];

export function InteractiveParticles() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useTheme();

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const isDark = resolvedTheme === "dark";
    const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    let particles: Particle[] = [];
    let animationId = 0;

    const createParticles = () => {
      const area = width * height;
      const count = Math.min(140, Math.max(55, Math.floor(area / 12500)));
      const next: Particle[] = [];

      for (let i = 0; i < count; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        next.push({
          x,
          y,
          baseX: x,
          baseY: y,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          radius: 1.4 + Math.random() * 2.2,
          color: palette[i % palette.length],
          alpha: 0.25 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          speed: 0.008 + Math.random() * 0.012,
        });
      }
      particles = next;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const handlePointerMove = (e: PointerEvent) => {
      const prevX = pointer.active ? pointer.x : e.clientX;
      const prevY = pointer.active ? pointer.y : e.clientY;
      pointer.vx = e.clientX - prevX;
      pointer.vy = e.clientY - prevY;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);

    const interactionRadius = 180;
    const connectionRadius = 110;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle radial cursor aura
      if (pointer.active) {
        const aura = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          interactionRadius * 1.15
        );
        aura.addColorStop(
          0,
          isDark ? "rgba(59, 130, 246, 0.12)" : "rgba(37, 99, 235, 0.08)"
        );
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, interactionRadius * 1.15, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          p.phase += p.speed;
          // Gentle ambient floating around anchor
          const driftX = Math.cos(p.phase) * 0.22;
          const driftY = Math.sin(p.phase * 0.9) * 0.22;

          p.baseX += driftX * 0.35;
          p.baseY += driftY * 0.35;

          // Wrap base anchor smoothly at screen edges
          if (p.baseX < -20) p.baseX = width + 20;
          if (p.baseX > width + 20) p.baseX = -20;
          if (p.baseY < -20) p.baseY = height + 20;
          if (p.baseY > height + 20) p.baseY = -20;

          // Cursor antigravity force (repel + swirl along cursor velocity)
          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);

            if (dist < interactionRadius && dist > 0.001) {
              const force = (1 - dist / interactionRadius) ** 1.6;
              const nx = dx / dist;
              const ny = dy / dist;

              // Repel outward + subtle tangential swirl
              p.vx += nx * force * 1.45 - ny * force * 0.35 + pointer.vx * force * 0.04;
              p.vy += ny * force * 1.45 + nx * force * 0.35 + pointer.vy * force * 0.04;
            }
          }

          // Spring pull back toward drifting anchor
          p.vx += (p.baseX - p.x) * 0.024;
          p.vy += (p.baseY - p.y) * 0.024;

          // Smooth damping
          p.vx *= 0.88;
          p.vy *= 0.88;

          p.x += p.vx;
          p.y += p.vy;
        }

        // Boost particle visibility near cursor
        let proximityBoost = 0;
        if (pointer.active) {
          const dist = Math.hypot(p.x - pointer.x, p.y - pointer.y);
          if (dist < interactionRadius) {
            proximityBoost = (1 - dist / interactionRadius) * 0.45;
          }
        }

        const finalAlpha = Math.min(0.95, p.alpha + proximityBoost);
        const finalRadius = p.radius + proximityBoost * 1.4;

        ctx.fillStyle = `rgba(${p.color}, ${finalAlpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, finalRadius, 0, Math.PI * 2);
        ctx.fill();

        // Delicate connecting lines between nearby particles around cursor
        if (pointer.active && proximityBoost > 0.05) {
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const distPQ = Math.hypot(p.x - q.x, p.y - q.y);
            if (distPQ < connectionRadius) {
              const lineAlpha =
                (1 - distPQ / connectionRadius) * proximityBoost * 0.38;
              ctx.strokeStyle = `rgba(${p.color}, ${lineAlpha})`;
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }
      }

      // Decay pointer velocity
      pointer.vx *= 0.8;
      pointer.vy *= 0.8;

      if (!prefersReducedMotion) {
        animationId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [resolvedTheme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
