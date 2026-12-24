"use client";

import * as React from "react";

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
}

const PALETTE = ["#FFC928", "#FF5B25", "#d04ea0", "#f6e7ff"];

export function StaticHeroFallback() {
  return (
    <div
      className="pointer-events-none relative flex h-full w-full items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      <div className="h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(133,20,95,0.42)_0%,rgba(255,91,37,0.16)_42%,transparent_72%)] blur-3xl sm:h-[520px] sm:w-[520px] lg:h-[680px] lg:w-[680px]" />
      <svg
        viewBox="0 0 420 420"
        className="absolute h-[290px] w-[290px] opacity-55 sm:h-[420px] sm:w-[420px] lg:h-[540px] lg:w-[540px]"
        fill="none"
      >
        <circle cx="210" cy="210" r="176" stroke="#85145F" strokeOpacity="0.45" strokeWidth="0.9" />
        <ellipse
          cx="210"
          cy="210"
          rx="168"
          ry="58"
          transform="rotate(-28 210 210)"
          stroke="#FFC928"
          strokeOpacity="0.48"
          strokeWidth="1.05"
        />
        <ellipse
          cx="210"
          cy="210"
          rx="160"
          ry="54"
          transform="rotate(32 210 210)"
          stroke="#FF5B25"
          strokeOpacity="0.52"
          strokeWidth="0.95"
        />
        <path
          d="M210 74L284 210L210 346L136 210L210 74Z"
          stroke="url(#fallback-diamond-clean)"
          strokeWidth="1.2"
          fill="url(#fallback-fill-clean)"
          fillOpacity="0.22"
        />
        <defs>
          <linearGradient id="fallback-diamond-clean" x1="136" y1="74" x2="284" y2="346" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFC928" stopOpacity="0.7" />
            <stop offset="0.5" stopColor="#FF5B25" stopOpacity="0.65" />
            <stop offset="1" stopColor="#85145F" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="fallback-fill-clean" x1="210" y1="74" x2="210" y2="346" gradientUnits="userSpaceOnUse">
            <stop stopColor="#85145F" stopOpacity="0.5" />
            <stop offset="1" stopColor="#17091F" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

/**
 * Ultra-fast 60fps stardust particle canvas + pointer-parallax CSS rings.
 * Replaces ~240 kB Three.js/R3F runtime on the homepage so load times stay
 * instant even for 100–200 simultaneous students on mobile & budget laptops.
 */
export default function HeroScene() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const crestRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 36 : 95;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 0.00018,
      vy: (Math.random() - 0.5) * 0.00014 - 0.00004,
      alpha: 0.25 + Math.random() * 0.55,
      color: PALETTE[i % PALETTE.length],
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    if (!isMobile) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    const draw = () => {
      smoothX += (pointerX - smoothX) * 0.04;
      smoothY += (pointerY - smoothY) * 0.04;

      if (crestRef.current && !isMobile) {
        crestRef.current.style.transform = `translate3d(${smoothX * 14}px, ${smoothY * 10}px, 0) rotateX(${-smoothY * 6}deg) rotateY(${smoothX * 6}deg)`;
      }

      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = 1;
        if (p.x > 1) p.x = 0;
        if (p.y < 0) p.y = 1;
        if (p.y > 1) p.y = 0;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <div className="relative flex h-full w-full items-center justify-center [perspective:1200px]">
      <div
        ref={crestRef}
        className="h-full w-full will-change-transform transition-transform duration-100 ease-out"
      >
        <StaticHeroFallback />
      </div>
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />
    </div>
  );
}
