"use client";

import * as React from "react";

const COLORS = [
  "56, 189, 248",  // Cyan (#38BDF8)
  "59, 130, 246",  // Electric Blue (#3B82F6)
  "139, 92, 246",  // Subtle Violet (#8B5CF6)
  "148, 163, 184", // Cool Slate (#94A3B8)
];

interface PointerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
}

class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  baseVx: number;
  baseVy: number;
  radius: number;
  color: string;
  alpha: number;
  glow: boolean;
  boost: number;

  constructor(width: number, height: number, index: number) {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.35 + Math.random() * 0.55;
    this.baseVx = Math.cos(angle) * speed;
    this.baseVy = Math.sin(angle) * speed;
    this.vx = this.baseVx;
    this.vy = this.baseVy;
    this.ax = 0;
    this.ay = 0;
    this.radius = 1.6 + Math.random() * 2.4;
    this.color = COLORS[index % COLORS.length];
    this.alpha = 0.45 + Math.random() * 0.45;
    this.glow = index % 3 === 0;
    this.boost = 0;
  }

  update(width: number, height: number, pointer: PointerState, influenceRadius: number) {
    this.ax = 0;
    this.ay = 0;
    this.boost = 0;

    if (pointer.active) {
      const dx = pointer.x - this.x;
      const dy = pointer.y - this.y;
      const dist = Math.hypot(dx, dy);

      if (dist < influenceRadius && dist > 0.001) {
        const strength = 1 - dist / influenceRadius;
        this.boost = strength;
        const nx = dx / dist;
        const ny = dy / dist;

        // Inner core (< 75px): smooth repulsion; Outer ring (75px..influenceRadius): magnetic attraction + swirl
        if (dist < 75) {
          const repel = (1 - dist / 75) * 1.6;
          this.ax -= nx * repel;
          this.ay -= ny * repel;
        } else {
          const attract = strength * 0.65;
          this.ax += nx * attract - ny * strength * 0.25 + pointer.vx * strength * 0.02;
          this.ay += ny * attract + nx * strength * 0.25 + pointer.vy * strength * 0.02;
        }
      }
    }

    // Apply acceleration + gentle restore toward natural drift
    this.vx += this.ax + (this.baseVx - this.vx) * 0.025;
    this.vy += this.ay + (this.baseVy - this.vy) * 0.025;

    // Friction
    this.vx *= 0.96;
    this.vy *= 0.96;

    // Clamp max velocity for smoothness
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > 7) {
      this.vx = (this.vx / speed) * 7;
      this.vy = (this.vy / speed) * 7;
    }

    this.x += this.vx;
    this.y += this.vy;

    // Wrap around viewport edges smoothly
    if (this.x < -12) this.x = width + 12;
    if (this.x > width + 12) this.x = -12;
    if (this.y < -12) this.y = height + 12;
    if (this.y > height + 12) this.y = -12;
  }

  draw(ctx: CanvasRenderingContext2D) {
    const finalAlpha = Math.min(1, this.alpha + this.boost * 0.5);
    const finalRadius = this.radius + this.boost * 1.6;

    ctx.save();
    if (this.glow || this.boost > 0.15) {
      ctx.shadowBlur = this.boost > 0.15 ? 16 : 10;
      ctx.shadowColor = `rgba(${this.color}, 0.85)`;
    }
    ctx.fillStyle = `rgba(${this.color}, ${finalAlpha})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, finalRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

interface TrailDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  decay: number;
}

interface RippleWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export function InteractiveParticles() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer: PointerState = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };

    let particles: Particle[] = [];
    const trails: TrailDot[] = [];
    const ripples: RippleWave[] = [];
    let animationId = 0;
    let isTabHidden = document.hidden;
    let lastRippleAt = 0;

    const initParticles = () => {
      const area = width * height;
      const count =
        width < 640
          ? Math.min(65, Math.max(40, Math.floor(area / 12000)))
          : Math.min(160, Math.max(85, Math.floor(area / 9000)));
      particles = Array.from({ length: count }, (_, i) => new Particle(width, height, i));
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
      initParticles();
    };

    const spawnTrailAndRipple = (x: number, y: number, vx: number, vy: number) => {
      const speed = Math.hypot(vx, vy);
      const count = speed > 10 ? 3 : 2;
      for (let i = 0; i < count; i++) {
        if (trails.length >= 90) trails.shift();
        trails.push({
          x: x + (Math.random() - 0.5) * 12,
          y: y + (Math.random() - 0.5) * 12,
          vx: vx * 0.08 + (Math.random() - 0.5) * 0.9,
          vy: vy * 0.08 - (0.35 + Math.random() * 0.75),
          radius: 1.4 + Math.random() * 2.2,
          color: Math.random() > 0.4 ? "56, 189, 248" : "139, 92, 246",
          life: 1,
          decay: 0.022 + Math.random() * 0.018,
        });
      }

      const now = performance.now();
      if (speed > 4 && now - lastRippleAt > 95) {
        lastRippleAt = now;
        if (ripples.length >= 10) ripples.shift();
        ripples.push({
          x,
          y,
          radius: 10,
          maxRadius: 150,
          alpha: 0.42,
        });
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const prevX = pointer.active ? pointer.x : e.clientX;
      const prevY = pointer.active ? pointer.y : e.clientY;
      pointer.vx = e.clientX - prevX;
      pointer.vy = e.clientY - prevY;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      spawnTrailAndRipple(e.clientX, e.clientY, pointer.vx, pointer.vy);
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (ripples.length >= 10) ripples.shift();
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 12,
        maxRadius: 210,
        alpha: 0.55,
      });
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
      } else if (!animationId) {
        animationId = window.requestAnimationFrame(animate);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const influenceRadius = 220;
    const linkRadius = width < 640 ? 115 : 145;

    const animate = () => {
      if (isTabHidden) return;

      ctx.clearRect(0, 0, width, height);

      // Subtle cursor radial illumination
      if (pointer.active) {
        const aura = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          influenceRadius
        );
        aura.addColorStop(0, "rgba(56, 189, 248, 0.14)");
        aura.addColorStop(0.5, "rgba(59, 130, 246, 0.05)");
        aura.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, influenceRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update particles first
      for (let i = 0; i < particles.length; i++) {
        particles[i].update(width, height, pointer, influenceRadius);
      }

      // Draw dynamic connection network
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);

          if (dist < linkRadius) {
            const boost = 1 + Math.max(p.boost, q.boost) * 1.8;
            const lineAlpha = Math.min(
              0.55,
              (1 - dist / linkRadius) * 0.2 * boost
            );
            ctx.strokeStyle = `rgba(56, 189, 248, ${lineAlpha})`;
            ctx.lineWidth = boost > 1.5 ? 1.05 : 0.75;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        // Direct interactive lines from cursor to nearby particles
        if (pointer.active && p.boost > 0.15) {
          ctx.strokeStyle = `rgba(56, 189, 248, ${p.boost * 0.42})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }

        p.draw(ctx);
      }

      // Update & draw expanding ripple waves
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 4.2;
        r.alpha *= 0.94;
        if (r.radius >= r.maxRadius || r.alpha < 0.015) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(56, 189, 248, ${r.alpha})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Update & draw cursor particle trails
      for (let i = trails.length - 1; i >= 0; i--) {
        const t = trails[i];
        t.x += t.vx;
        t.y += t.vy;
        t.life -= t.decay;
        if (t.life <= 0) {
          trails.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.shadowBlur = 12;
        ctx.shadowColor = `rgba(${t.color}, ${t.life * 0.85})`;
        ctx.fillStyle = `rgba(${t.color}, ${t.life * 0.9})`;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius * t.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      pointer.vx *= 0.8;
      pointer.vy *= 0.8;

      animationId = window.requestAnimationFrame(animate);
    };

    animationId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseleave", handleMouseLeave);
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
