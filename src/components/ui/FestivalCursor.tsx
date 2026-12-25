"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  color: string;
}

const SPARK_COLORS = ["#FFC928", "#FF5B25", "#ff9370", "#d04ea0", "#fff3b8"];

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], select, summary, [data-cursor="pointer"], label[for]';
const TEXT_INPUT_SELECTOR =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"]';

/**
 * Physics-driven JUBILATION 2K27 custom cursor for fine-pointer desktop devices.
 * Pure requestAnimationFrame + GPU transforms + tiny 2D canvas (zero React re-renders
 * on mousemove). Automatically disabled on touch screens, reduced-motion setups,
 * and inside /admin or /volunteer operational dashboards.
 */
export function FestivalCursor() {
  const pathname = usePathname();
  const isOperationalRoute =
    pathname?.startsWith("/admin") || pathname?.startsWith("/volunteer");

  const [enabled, setEnabled] = React.useState(false);

  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const auraRef = React.useRef<HTMLDivElement | null>(null);
  const ringRef = React.useRef<HTMLDivElement | null>(null);
  const dotRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (isOperationalRoute) {
      setEnabled(false);
      document.documentElement.classList.remove("has-festival-cursor");
      return;
    }

    const canHover = window.matchMedia("(pointer: fine) and (hover: hover)").matches;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(canHover && !prefersReduced);
  }, [isOperationalRoute]);

  React.useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    const aura = auraRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!canvas || !aura || !ring || !dot) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let targetX = -120;
    let targetY = -120;
    let ringX = -120;
    let ringY = -120;
    let auraX = -120;
    let auraY = -120;
    let lastEmitX = -120;
    let lastEmitY = -120;

    let visible = false;
    let pressing = false;
    let mode: "default" | "hover" | "text" = "default";
    let hoverScale = 1;
    let smoothScale = 1;
    let dotScale = 1;
    let smoothDotScale = 1;

    const sparks: Spark[] = [];
    const ripples: Ripple[] = [];
    let rafId = 0;

    const emitSparks = (x: number, y: number, count: number, speed = 1.4, spread = true) => {
      for (let i = 0; i < count; i += 1) {
        if (sparks.length >= 56) sparks.shift();
        const angle = spread
          ? Math.random() * Math.PI * 2
          : Math.random() * Math.PI * 2;
        const mag = (0.3 + Math.random() * 0.9) * speed;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - (spread ? 0.2 : 0),
          life: 1,
          maxLife: 24 + Math.random() * 18,
          size: 1.2 + Math.random() * 2.1,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
        });
      }
    };

    const setCursorMode = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        mode = "default";
        hoverScale = 1;
        dotScale = 1;
        return;
      }
      if (target.closest(TEXT_INPUT_SELECTOR)) {
        mode = "text";
        hoverScale = 0.65;
        dotScale = 0.4;
      } else if (target.closest(INTERACTIVE_SELECTOR)) {
        mode = "hover";
        hoverScale = 1.58;
        dotScale = 0.55;
      } else {
        mode = "default";
        hoverScale = 1;
        dotScale = 1;
      }
    };

    const updateVisualMode = () => {
      ring.dataset.mode = mode;
      ring.dataset.pressing = pressing ? "true" : "false";
      dot.dataset.mode = mode;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;

      if (!visible) {
        visible = true;
        ringX = e.clientX;
        ringY = e.clientY;
        auraX = e.clientX;
        auraY = e.clientY;
        lastEmitX = e.clientX;
        lastEmitY = e.clientY;
        document.documentElement.classList.add("has-festival-cursor");
      }

      targetX = e.clientX;
      targetY = e.clientY;
      setCursorMode(e.target);
      updateVisualMode();

      const dx = targetX - lastEmitX;
      const dy = targetY - lastEmitY;
      const dist = Math.hypot(dx, dy);
      if (dist > 14 && mode !== "text") {
        const count = Math.min(3, Math.floor(dist / 16));
        emitSparks(targetX, targetY, count, Math.min(1.6, dist * 0.045));
        lastEmitX = targetX;
        lastEmitY = targetY;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      pressing = true;
      updateVisualMode();

      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: mode === "hover" ? 56 : 44,
        life: 1,
        color: mode === "hover" ? "#FFC928" : "#FF5B25",
      });
      emitSparks(e.clientX, e.clientY, 8, 2.5, true);
    };

    const onPointerUp = () => {
      pressing = false;
      updateVisualMode();
    };

    const onMouseLeave = () => {
      visible = false;
      aura.style.opacity = "0";
      ring.style.opacity = "0";
      dot.style.opacity = "0";
    };

    const onMouseEnter = () => {
      if (targetX > 0 && targetY > 0) {
        visible = true;
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave);
    document.documentElement.addEventListener("mouseenter", onMouseEnter);

    const draw = () => {
      const vx = targetX - ringX;
      const vy = targetY - ringY;
      const speed = Math.hypot(vx, vy);

      ringX += vx * 0.17;
      ringY += vy * 0.17;
      auraX += (targetX - auraX) * 0.07;
      auraY += (targetY - auraY) * 0.07;

      const targetRingScale = pressing ? hoverScale * 0.78 : hoverScale;
      smoothScale += (targetRingScale - smoothScale) * 0.2;
      smoothDotScale += ((pressing ? dotScale * 1.4 : dotScale) - smoothDotScale) * 0.25;

      // Subtle aerodynamic velocity stretch along travel direction
      const stretch = mode === "default" ? Math.min(0.28, speed * 0.0085) : 0;
      const angleRad = speed > 0.8 ? Math.atan2(vy, vx) : 0;

      if (visible) {
        aura.style.opacity = mode === "text" ? "0.2" : "1";
        ring.style.opacity = mode === "text" ? "0.25" : "1";
        dot.style.opacity = mode === "text" ? "0" : "1";
      }

      aura.style.transform = `translate3d(${auraX}px, ${auraY}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) rotate(${angleRad}rad) scale(${smoothScale * (1 + stretch)}, ${smoothScale * (1 - stretch * 0.55)})`;
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%) rotate(45deg) scale(${smoothDotScale})`;

      ctx.clearRect(0, 0, width, height);

      // Draw expanding click ripples
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * 0.16 + 0.8;
        r.life -= 0.045;
        if (r.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = r.life * 0.75;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = Math.max(0.8, 2 * r.life);
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw stardust trail & click sparks
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.94;
        s.vy *= 0.94;
        s.life -= 1 / s.maxLife;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life * 0.85);
        ctx.fillStyle = s.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove("has-festival-cursor");
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
      document.documentElement.removeEventListener("mouseenter", onMouseEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
      aria-hidden="true"
    >
      {/* Ambient soft spotlight following the pointer */}
      <div
        ref={auraRef}
        className="festival-cursor-aura pointer-events-none fixed left-0 top-0 opacity-0 will-change-transform"
      />

      {/* Sparks & click shockwaves canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 h-full w-full"
      />

      {/* Trailing precision ring with hover morph */}
      <div
        ref={ringRef}
        data-mode="default"
        data-pressing="false"
        className="festival-cursor-ring pointer-events-none fixed left-0 top-0 opacity-0 will-change-transform"
      />

      {/* Zero-latency glowing diamond tip */}
      <div
        ref={dotRef}
        data-mode="default"
        className="festival-cursor-dot pointer-events-none fixed left-0 top-0 opacity-0 will-change-transform"
      />
    </div>
  );
}
