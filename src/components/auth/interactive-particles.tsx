"use client";

import * as React from "react";

interface NetworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  radius: number;
  color: string;
  alpha: number;
  glow: boolean;
}

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

const PARTICLE_COLORS = [
  "56, 189, 248",  // Cyan (#38BDF8)
  "59, 130, 246",  // Electric Blue (#3B82F6)
  "139, 92, 246",  // Subtle Violet (#8B5CF6)
  "148, 163, 184", // Cool Slate (#94A3B8)
];

export function InteractiveParticles() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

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

    let particles: NetworkParticle[] = [];
    const trails: TrailParticle[] = [];
    let animationId = 0;
    let isTabHidden = document.hidden;

    const createParticles = () => {
      const area = width * height;
      const count = width < 640
        ? Math.min(55, Math.max(32, Math.floor(area / 14000)))
        : Math.min(130, Math.max(65, Math.floor(area / 11500)));

      const next: NetworkParticle[] = [];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.18 + Math.random() * 0.42;
        const baseVx = Math.cos(angle) * speed;
        const baseVy = Math.sin(angle) * speed;

        next.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: baseVx,
          vy: baseVy,
          baseVx,
          baseVy,
          radius: 1.3 + Math.random() * 2.2,
          color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
          alpha: 0.35 + Math.random() * 0.45,
          glow: i % 4 === 0,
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

    const spawnTrail = (x: number, y: number, vx: number, vy: number) => {
      if (prefersReducedMotion || trails.length > 65) return;
      const speed = Math.hypot(vx, vy);
      if (speed < 1.5) return;

      const count = speed > 14 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        trails.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          vx: vx * 0.06 + (Math.random() - 0.5) * 0.6,
          vy: vy * 0.06 - (0.35 + Math.random() * 0.55), // anti-gravity float upward
          radius: 1.2 + Math.random() * 1.8,
          color: Math.random() > 0.35 ? "56, 189, 248" : "139, 92, 246",
          life: 1,
          maxLife: 24 + Math.random() * 18,
        });
      }
    };

    const updatePointer = (clientX: number, clientY: number) => {
      const prevX = pointer.active ? pointer.x : clientX;
      const prevY = pointer.active ? pointer.y : clientY;
      pointer.vx = clientX - prevX;
      pointer.vy = clientY - prevY;
      pointer.x = clientX;
      pointer.y = clientY;
      pointer.active = true;
      spawnTrail(clientX, clientY, pointer.vx, pointer.vy);
    };

    const handleMouseMove = (e: MouseEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const handleMouseLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const handleVisibilityChange = () => {
      isTabHidden = document.hidden;
      if (isTabHidden) {
        window.cancelAnimationFrame(animationId);
        animationId = 0;
      } else if (!prefersReducedMotion && !animationId) {
        animationId = window.requestAnimationFrame(render);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const cursorRadius = 180;
    const linkRadius = width < 640 ? 105 : 135;

    const render = () => {
      if (isTabHidden) return;

      ctx.clearRect(0, 0, width, height);

      // Subtle radial cursor aura
      if (pointer.active) {
        const aura = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          cursorRadius
        );
        aura.addColorStop(0, "rgba(56, 189, 248, 0.10)");
        aura.addColorStop(0.55, "rgba(59, 130, 246, 0.04)");
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, cursorRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update & draw network particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!prefersReducedMotion) {
          // Gentle return toward natural velocity
          p.vx += (p.baseVx - p.vx) * 0.03;
          p.vy += (p.baseVy - p.vy) * 0.03;

          if (pointer.active) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);

            if (dist < cursorRadius && dist > 0.001) {
              const proximity = 1 - dist / cursorRadius;
              const nx = dx / dist;
              const ny = dy / dist;

              // Subtle wave/distortion + smooth push & swirl around cursor
              const push = proximity * proximity * 1.15;
              p.vx += nx * push - ny * proximity * 0.22 + pointer.vx * proximity * 0.025;
              p.vy += ny * push + nx * proximity * 0.22 + pointer.vy * proximity * 0.025;
            }
          }

          p.x += p.vx;
          p.y += p.vy;

          // Wrap around viewport smoothly
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        // Dynamic connection lines between nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);

          if (dist < linkRadius) {
            let boost = 1;
            if (pointer.active) {
              const midDist = Math.hypot(
                (p.x + q.x) * 0.5 - pointer.x,
                (p.y + q.y) * 0.5 - pointer.y
              );
              if (midDist < cursorRadius) {
                boost = 1 + (1 - midDist / cursorRadius) * 1.4;
              }
            }
            const lineAlpha = Math.min(
              0.38,
              (1 - dist / linkRadius) * 0.16 * boost
            );
            ctx.strokeStyle = `rgba(56, 189, 248, ${lineAlpha})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        // Connect nearby particles lightly to cursor
        let cursorBoost = 0;
        if (pointer.active) {
          const distToCursor = Math.hypot(p.x - pointer.x, p.y - pointer.y);
          if (distToCursor < cursorRadius) {
            cursorBoost = (1 - distToCursor / cursorRadius) * 0.45;
            if (distToCursor < linkRadius * 1.1) {
              ctx.strokeStyle = `rgba(56, 189, 248, ${cursorBoost * 0.35})`;
              ctx.lineWidth = 0.7;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(pointer.x, pointer.y);
              ctx.stroke();
            }
          }
        }

        const finalAlpha = Math.min(0.95, p.alpha + cursorBoost);
        const finalRadius = p.radius + cursorBoost * 1.1;

        ctx.save();
        if (p.glow || cursorBoost > 0.15) {
          ctx.shadowBlur = p.glow ? 10 : 12;
          ctx.shadowColor = `rgba(${p.color}, 0.65)`;
        }
        ctx.fillStyle = `rgba(${p.color}, ${finalAlpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, finalRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Update & draw anti-gravity cursor particle trails
      for (let i = trails.length - 1; i >= 0; i--) {
        const t = trails[i];
        t.x += t.vx;
        t.y += t.vy;
        t.life -= 1 / t.maxLife;

        if (t.life <= 0) {
          trails.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${t.color}, ${t.life * 0.7})`;
        ctx.fillStyle = `rgba(${t.color}, ${t.life * 0.8})`;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius * t.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      pointer.vx *= 0.78;
      pointer.vy *= 0.78;

      if (!prefersReducedMotion) {
        animationId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
