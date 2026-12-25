"use client";

import * as React from "react";
import { motion, useInView, useMotionValue, useSpring, useTransform } from "framer-motion";

const WORD_MAIN = "JUBILATION";
const WORD_YEAR = "2K27";
const ALL_LETTERS = [...WORD_MAIN.split(""), ...WORD_YEAR.split("")];

const EMBERS = [
  { left: "6%", size: 4, delay: "0s", duration: "6.4s", drift: "18px" },
  { left: "14%", size: 3, delay: "1.8s", duration: "7.2s", drift: "-14px" },
  { left: "22%", size: 5, delay: "0.9s", duration: "5.8s", drift: "22px" },
  { left: "31%", size: 3, delay: "2.6s", duration: "6.8s", drift: "-18px" },
  { left: "40%", size: 4, delay: "0.4s", duration: "7.5s", drift: "14px" },
  { left: "49%", size: 5, delay: "2.1s", duration: "6.1s", drift: "-20px" },
  { left: "58%", size: 3, delay: "1.1s", duration: "6.9s", drift: "16px" },
  { left: "67%", size: 4, delay: "3.0s", duration: "5.6s", drift: "-12px" },
  { left: "76%", size: 5, delay: "0.7s", duration: "7.1s", drift: "20px" },
  { left: "84%", size: 3, delay: "2.4s", duration: "6.2s", drift: "-16px" },
  { left: "92%", size: 4, delay: "1.5s", duration: "6.7s", drift: "12px" },
];

export function FooterShowcase() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { once: false, amount: 0.2 });

  // Cycle the sequential appearance automatically while visible so it feels alive
  const [cycle, setCycle] = React.useState(0);
  const [waveReady, setWaveReady] = React.useState(false);

  React.useEffect(() => {
    if (!inView) {
      setWaveReady(false);
      return;
    }
    const totalRevealMs = ALL_LETTERS.length * 105 + 650;
    const waveTimer = window.setTimeout(() => setWaveReady(true), totalRevealMs);
    const replayTimer = window.setTimeout(() => {
      setWaveReady(false);
      setCycle((c) => c + 1);
    }, 8500);

    return () => {
      window.clearTimeout(waveTimer);
      window.clearTimeout(replayTimer);
    };
  }, [inView, cycle]);

  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);
  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 24, mass: 0.6 });

  const spotlightBg = useTransform(
    [smoothX, smoothY],
    ([x, y]) =>
      `radial-gradient(580px circle at ${x}% ${y}%, rgba(255, 201, 40, 0.20), rgba(255, 91, 37, 0.12) 34%, rgba(133, 20, 95, 0.10) 58%, transparent 74%)`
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
      className="relative overflow-hidden bg-[#0e0415] pb-16 pt-20 sm:pb-20 sm:pt-28 lg:pb-24 lg:pt-32"
      aria-label="JUBILATION 2K27 animated showcase"
    >
      {/* Top animated traveling light horizon */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] overflow-hidden bg-white/10"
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

      {/* Ambient pulsing glow & grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25 hairline-grid"
        aria-hidden="true"
      />
      <div
        className="footer-ambient-orb pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[860px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(133,20,95,0.42)_0%,rgba(255,91,37,0.16)_46%,transparent_74%)] blur-3xl"
        aria-hidden="true"
      />

      {/* Rising live embers */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {EMBERS.map((ember, idx) => (
          <span
            key={idx}
            className="footer-ember absolute bottom-0 rounded-full"
            style={
              {
                left: ember.left,
                width: `${ember.size}px`,
                height: `${ember.size}px`,
                animationDelay: ember.delay,
                animationDuration: ember.duration,
                "--ember-drift": ember.drift,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Rotating/pulsing orbit rings */}
      <div
        className="footer-orbit-ring pointer-events-none absolute left-1/2 top-1/2 h-[220px] w-[92%] max-w-[1140px] -translate-x-1/2 -translate-y-1/2 rounded-[100%] border border-brand-gold/[0.12]"
        aria-hidden="true"
      />
      <div
        className="footer-orbit-ring-reverse pointer-events-none absolute left-1/2 top-1/2 h-[140px] w-[72%] max-w-[840px] -translate-x-1/2 -translate-y-1/2 rounded-[100%] border border-brand-orange/[0.16]"
        aria-hidden="true"
      />

      <div className="container-festival relative z-10 flex flex-col items-center">
        {/* Shimmering diamond crest */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0.3 }}
          animate={inView ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0.3 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 flex items-center gap-3 sm:mb-8"
        >
          <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-brand-gold/90 sm:w-20" />
          <span className="animate-pulse h-2.5 w-2.5 rotate-45 rounded-[1px] bg-brand-gold shadow-[0_0_22px_rgba(255,201,40,0.95)]" />
          <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-brand-orange/90 sm:w-20" />
        </motion.div>

        {/* Monumental sequential one-by-one + continuously live wordmark */}
        <div
          key={cycle}
          className="relative flex w-full flex-col items-center justify-center select-none"
          style={{ perspective: "1200px" }}
        >
          <h2
            className="flex flex-wrap items-baseline justify-center gap-x-[0.22em] font-display font-bold leading-[0.88] tracking-[-0.04em]"
            style={{ fontSize: "clamp(2.85rem, 11vw, 9.6rem)" }}
          >
            {/* JUBILATION — enters strictly one after another, then waves continuously */}
            <span className="inline-flex items-baseline" aria-label="JUBILATION">
              {WORD_MAIN.split("").map((char, idx) => (
                <motion.span
                  key={`m-${idx}`}
                  aria-hidden="true"
                  initial={{
                    opacity: 0,
                    y: 78,
                    rotateX: -82,
                    scale: 0.78,
                    filter: "blur(8px)",
                  }}
                  animate={
                    inView
                      ? {
                          opacity: 1,
                          y: 0,
                          rotateX: 0,
                          scale: 1,
                          filter: "blur(0px)",
                        }
                      : {
                          opacity: 0,
                          y: 78,
                          rotateX: -82,
                          scale: 0.78,
                          filter: "blur(8px)",
                        }
                  }
                  transition={{
                    duration: 0.62,
                    delay: idx * 0.1,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{
                    y: -16,
                    scale: 1.1,
                    transition: { type: "spring", stiffness: 420, damping: 16 },
                  }}
                  className="inline-block cursor-default will-change-transform"
                >
                  <span
                    className={`footer-letter-main inline-block ${
                      waveReady ? "footer-letter-live" : ""
                    }`}
                    style={{ animationDelay: `${idx * 0.16}s` }}
                  >
                    {char}
                  </span>
                </motion.span>
              ))}
            </span>

            {/* 2K27 — follows immediately after N, one by one, in molten gold/orange */}
            <span className="inline-flex items-baseline" aria-label="2K27">
              {WORD_YEAR.split("").map((char, idx) => {
                const seqIdx = WORD_MAIN.length + idx;
                return (
                  <motion.span
                    key={`y-${idx}`}
                    aria-hidden="true"
                    initial={{
                      opacity: 0,
                      x: 34,
                      y: 64,
                      rotateY: 68,
                      scale: 0.74,
                      filter: "blur(10px)",
                    }}
                    animate={
                      inView
                        ? {
                            opacity: 1,
                            x: 0,
                            y: 0,
                            rotateY: 0,
                            scale: 1,
                            filter: "blur(0px)",
                          }
                        : {
                            opacity: 0,
                            x: 34,
                            y: 64,
                            rotateY: 68,
                            scale: 0.74,
                            filter: "blur(10px)",
                          }
                    }
                    transition={{
                      duration: 0.68,
                      delay: seqIdx * 0.105,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    whileHover={{
                      y: -18,
                      scale: 1.12,
                      transition: { type: "spring", stiffness: 440, damping: 14 },
                    }}
                    className="inline-block cursor-default will-change-transform"
                  >
                    <span
                      className={`footer-letter-year inline-block ${
                        waveReady ? "footer-letter-live-year" : ""
                      }`}
                      style={{ animationDelay: `${seqIdx * 0.16}s` }}
                    >
                      {char}
                    </span>
                  </motion.span>
                );
              })}
            </span>
          </h2>

          {/* Realistic soft stage floor reflection */}
          <div
            aria-hidden="true"
            className="footer-wordmark-reflection pointer-events-none -mt-1 hidden select-none flex-wrap items-baseline justify-center gap-x-[0.22em] font-display font-bold leading-[0.88] tracking-[-0.04em] sm:flex"
            style={{ fontSize: "clamp(2.85rem, 11vw, 9.6rem)" }}
          >
            <span>{WORD_MAIN}</span>
            <span>{WORD_YEAR}</span>
          </div>
        </div>

        {/* Continuous bottom energy rail */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={inView ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0 }}
          transition={{ duration: 0.9, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-7 h-[2px] w-full max-w-4xl overflow-hidden rounded-full bg-white/10"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-gold/80 to-transparent" />
          <div className="h-full w-1/4 animate-beam-travel bg-gradient-to-r from-transparent via-white to-transparent" />
        </motion.div>
      </div>
    </div>
  );
}
