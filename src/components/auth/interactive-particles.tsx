"use client";

import * as React from "react";
import { useTheme } from "next-themes";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  anchorX: number;
  anchorY: number;
  angle: number;
  length: number;
  thickness: number;
  color: string;
  baseAlpha: number;
  phase: number;
}

const LIGHT_PALETTE = [
  "37, 99, 235",   // Professional Blue
  "79, 70, 229",   // Indigo
  "109, 40, 217",  // Violet
  "13, 148, 136",  // Teal
];

const DARK_PALETTE = [
  "96, 165, 250",  // Bright Blue
  "129, 140, 248", // Bright Indigo
  "167, 139, 250", // Bright Violet
  "45, 212, 191",  // Bright Teal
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

    const detectDark = () =>
      resolvedTheme === "dark" ||
      document.documentElement.classList.contains("dark");

    let isDark = detectDark();
    let palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;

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
    let tick = 0;

    const createParticles = () => {
      const spacing = width < 640 ? 44 : 40;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const next: Particle[] = [];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const jitterX = (Math.random() - 0.5) * spacing * 0.45;
          const jitterY = (Math.random() - 0.5) * spacing * 0.45;
          const ax = c * spacing + jitterX;
          const ay = r * spacing + jitterY;
          const colorIdx = (r + c) % palette.length;

          next.push({
            x: ax,
            y: ay,
            vx: 0,
            vy: 0,
            anchorX: ax,
            anchorY: ay,
            angle: Math.random() * Math.PI * 2,
            length: 4.5 + Math.random() * 4.5,
            thickness: 1.6 + Math.random() * 0.8,
            color: palette[colorIdx],
            baseAlpha: isDark ? 0.24 + Math.random() * 0.2 : 0.2 + Math.random() * 0.18,
            phase: (r * 0.35 + c * 0.25) % (Math.PI * 2),
          });
        }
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

    const updatePointer = (clientX: number, clientY: number) => {
      const prevX = pointer.active ? pointer.x : clientX;
      const prevY = pointer.active ? pointer.y : clientY;
      pointer.vx = clientX - prevX;
      pointer.vy = clientY - prevY;
      pointer.x = clientX;
      pointer.y = clientY;
      pointer.active = true;
    };

    const handleMouseMove = (e: MouseEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const observer = new MutationObserver(() => {
      const nextDark = detectDark();
      if (nextDark !== isDark) {
        isDark = nextDark;
        palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;
        particles.forEach((p, idx) => {
          p.color = palette[idx % palette.length];
        });
      }
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    const interactionRadius = 220;

    const render = () => {
      tick += 0.018;
      ctx.clearRect(0, 0, width, height);

      if (pointer.active) {
        const aura = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          interactionRadius * 1.1
        );
        aura.addColorStop(
          0,
          isDark ? "rgba(96, 165, 250, 0.14)" : "rgba(37, 99, 235, 0.09)"
        );
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, interactionRadius * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let proximity = 0;

        if (!prefersReducedMotion) {
          // Subtle ambient wave
          const waveX = Math.cos(tick + p.phase) * 3.5;
          const waveY = Math.sin(tick * 0.9 + p.phase) * 3.5;
          const targetX = p.anchorX + waveX;
          const targetY = p.anchorY + waveY;

          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);

            if (dist < interactionRadius && dist > 0.001) {
              proximity = 1 - dist / interactionRadius;
              const force = proximity ** 1.5;
              const nx = dx / dist;
              const ny = dy / dist;

              // Antigravity fluid repulsion + cursor wake swirl
              p.vx += nx * force * 5.2 - ny * force * 0.9 + pointer.vx * force * 0.14;
              p.vy += ny * force * 5.2 + nx * force * 0.9 + pointer.vy * force * 0.14;

              // Orient capsule away from cursor
              p.angle = Math.atan2(dy, dx);
            } else {
              p.angle += (tick * 0.25 + p.phase - p.angle) * 0.03;
            }
          } else {
            p.angle += (tick * 0.25 + p.phase - p.angle) * 0.03;
          }

          // Elastic spring return
          p.vx += (targetX - p.x) * 0.065;
          p.vy += (targetY - p.y) * 0.065;
          p.vx *= 0.82;
          p.vy *= 0.82;

          p.x += p.vx;
          p.y += p.vy;
        }

        const alpha = Math.min(0.95, p.baseAlpha + proximity * 0.65);
        const len = p.length + proximity * 6;
        const thick = p.thickness + proximity * 1.1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.strokeStyle = `rgba(${p.color}, ${alpha})`;
        ctx.lineWidth = thick;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-len * 0.5, 0);
        ctx.lineTo(len * 0.5, 0);
        ctx.stroke();
        ctx.restore();
      }

      pointer.vx *= 0.75;
      pointer.vy *= 0.75;

      if (!prefersReducedMotion) {
        animationId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.cancelAnimationFrame(animationId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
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
