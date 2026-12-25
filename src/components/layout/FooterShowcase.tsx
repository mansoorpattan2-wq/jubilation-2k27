"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

const WORD_MAIN = "JUBILATION";
const WORD_YEAR = "2K27";

export function FooterShowcase() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);

  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 24, mass: 0.6 });

  const spotlightBg = useTransform(
    [smoothX, smoothY],
    ([x, y]) =>
      `radial-gradient(560px circle at ${x}% ${y}%, rgba(255, 201, 40, 0.16), rgba(255, 91, 37, 0.10) 35%, rgba(133, 20, 95, 0.08) 55%, transparent 72%)`
  );

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(((e.clientX - rect.left) / rect.width) * 100);
    mouseY.set(((e.clientY - rect.top) / rect.height) * 100);
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      className="relative overflow-hidden bg-[#0e0415] pb-12 pt-16 sm:pb-16 sm:pt-24 lg:pb-20 lg:pt-28"
      aria-label="JUBILATION 2K27 showcase"
    >
      {/* Top animated traveling light horizon */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] overflow-hidden bg-white/10"
        aria-hidden="true"
      >
        <div className="h-full w-1/3 animate-beam-travel rounded-full bg-gradient-to-r from-transparent via-brand-gold to-brand-orange" />
      </div>

      {/* Mouse-tracking atmospheric spotlight */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ background: spotlightBg }}
        aria-hidden="true"
      />

      {/* Ambient core glow & subtle grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25 hairline-grid"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(133,20,95,0.34)_0%,rgba(255,91,37,0.12)_48%,transparent_74%)] blur-3xl"
        aria-hidden="true"
      />

      {/* Decorative orbit rings */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[220px] w-[92%] max-w-[1100px] -translate-x-1/2 -translate-y-1/2 rounded-[100%] border border-brand-gold/[0.08]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[140px] w-[72%] max-w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-[100%] border border-brand-orange/[0.10]"
        aria-hidden="true"
      />

      <div className="container-festival relative z-10 flex flex-col items-center">
        {/* Shimmering micro crest */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0.4 }}
          whileInView={{ opacity: 1, scaleX: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="mb-5 flex items-center gap-3 sm:mb-7"
        >
          <span className="h-[1px] w-10 bg-gradient-to-r from-transparent to-brand-gold/80 sm:w-16" />
          <span className="h-2 w-2 rotate-45 rounded-[1px] bg-brand-gold shadow-[0_0_16px_rgba(255,201,40,0.85)]" />
          <span className="h-[1px] w-10 bg-gradient-to-l from-transparent to-brand-orange/80 sm:w-16" />
        </motion.div>

        {/* Monumental kinetic letter-catch-up display */}
        <div
          className="group relative flex w-full flex-col items-center justify-center select-none"
          style={{ perspective: "1100px" }}
        >
          <h2
            className="flex flex-wrap items-baseline justify-center gap-x-[0.22em] font-display font-bold leading-[0.88] tracking-[-0.04em]"
            style={{ fontSize: "clamp(2.85rem, 11vw, 9.6rem)" }}
          >
            {/* JUBILATION — accelerating stagger so trailing letters catch up */}
            <span className="inline-flex items-baseline" aria-label="JUBILATION">
              {WORD_MAIN.split("").map((char, idx) => {
                // Non-linear catch-up easing: later letters arrive closer together
                const catchUpDelay = idx * 0.055 - idx * idx * 0.002;
                return (
                  <motion.span
                    key={`m-${idx}`}
                    aria-hidden="true"
                    initial={{
                      opacity: 0,
                      y: 68 + idx * 3,
                      rotateX: -72,
                      scale: 0.9,
                      filter: "blur(6px)",
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                      rotateX: 0,
                      scale: 1,
                      filter: "blur(0px)",
                    }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.68,
                      delay: Math.max(0.02, catchUpDelay),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{
                      y: -12,
                      scale: 1.06,
                      transition: { type: "spring", stiffness: 380, damping: 18 },
                    }}
                    className="footer-letter-main inline-block cursor-default will-change-transform"
                  >
                    {char}
                  </motion.span>
                );
              })}
            </span>

            {/* 2K27 — dramatic snap-in molten gold/orange highlight */}
            <span className="inline-flex items-baseline" aria-label="2K27">
              {WORD_YEAR.split("").map((char, idx) => (
                <motion.span
                  key={`y-${idx}`}
                  aria-hidden="true"
                  initial={{
                    opacity: 0,
                    x: 42,
                    y: 44,
                    rotateY: 55,
                    scale: 0.82,
                    filter: "blur(8px)",
                  }}
                  whileInView={{
                    opacity: 1,
                    x: 0,
                    y: 0,
                    rotateY: 0,
                    scale: 1,
                    filter: "blur(0px)",
                  }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.72,
                    delay: 0.38 + idx * 0.055,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{
                    y: -14,
                    scale: 1.09,
                    transition: { type: "spring", stiffness: 420, damping: 16 },
                  }}
                  className="footer-letter-year inline-block cursor-default will-change-transform"
                >
                  {char}
                </motion.span>
              ))}
            </span>
          </h2>

          {/* Realistic soft floor reflection */}
          <div
            aria-hidden="true"
            className="footer-wordmark-reflection pointer-events-none -mt-1 hidden select-none flex-wrap items-baseline justify-center gap-x-[0.22em] font-display font-bold leading-[0.88] tracking-[-0.04em] sm:flex"
            style={{ fontSize: "clamp(2.85rem, 11vw, 9.6rem)" }}
          >
            <span>{WORD_MAIN}</span>
            <span>{WORD_YEAR}</span>
          </div>
        </div>

        {/* Dynamic bottom specular bar */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          whileInView={{ opacity: 1, scaleX: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-6 h-[1.5px] w-full max-w-4xl overflow-hidden rounded-full bg-white/10"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-gold/75 to-transparent" />
          <div className="h-full w-1/4 animate-beam-travel bg-gradient-to-r from-transparent via-white to-transparent" />
        </motion.div>
      </div>
    </div>
  );
}
