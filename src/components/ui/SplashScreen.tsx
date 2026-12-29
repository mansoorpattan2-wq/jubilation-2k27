"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

const SESSION_KEY = "jub27_splash_seen";

const SPLASH_SPARKS = [
  { left: "14%", top: "68%", delay: "0.1s", duration: "2.4s", size: 3 },
  { left: "24%", top: "38%", delay: "0.35s", duration: "2.1s", size: 4 },
  { left: "34%", top: "74%", delay: "0.2s", duration: "2.5s", size: 3 },
  { left: "46%", top: "24%", delay: "0.45s", duration: "2.0s", size: 3 },
  { left: "58%", top: "76%", delay: "0.15s", duration: "2.3s", size: 4 },
  { left: "68%", top: "32%", delay: "0.3s", duration: "2.2s", size: 3 },
  { left: "78%", top: "66%", delay: "0.25s", duration: "2.4s", size: 4 },
  { left: "86%", top: "40%", delay: "0.5s", duration: "2.1s", size: 3 },
];

const SPLASH_DURATION_MS = 2350;

export function SplashScreen() {
  const pathname = usePathname();
  const [visible, setVisible] = React.useState(false);
  const [exiting, setExiting] = React.useState(false);

  const dismiss = React.useCallback(() => {
    setExiting(true);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore private-browsing storage restrictions
    }
    window.setTimeout(() => {
      setVisible(false);
    }, 620);
  }, []);

  React.useLayoutEffect(() => {
    // Skip instantly on organizer/coordinator operational portals
    if (pathname?.startsWith("/admin") || pathname?.startsWith("/volunteer")) {
      return;
    }

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const params = new URLSearchParams(window.location.search);
    const forceReplay = params.get("splash") === "1";

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen && !forceReplay) return;

    setVisible(true);
    setExiting(false);

    const timer = window.setTimeout(dismiss, SPLASH_DURATION_MS);
    return () => window.clearTimeout(timer);
    // Run once on initial document entry only (not on every client route change)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lock page scroll smoothly while splash curtain is visible
  React.useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        dismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [visible, dismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="jubilation-splash"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[10000] flex items-center justify-center overflow-hidden select-none"
          role="dialog"
          aria-modal="true"
          aria-label="JUBILATION 2K27 opening animation"
        >
          {/* Split Curtain Panels (Top & Bottom) parting cleanly on exit */}
          <motion.div
            initial={{ y: "0%" }}
            animate={{ y: exiting ? "-100%" : "0%" }}
            transition={{ duration: 0.62, ease: [0.76, 0, 0.24, 1] }}
            className="pointer-events-none fixed inset-x-0 top-0 h-1/2 bg-[#14071c]"
            aria-hidden="true"
          >
            <div className="absolute inset-0 hairline-grid opacity-30" />
            <div className="absolute bottom-0 left-1/2 h-[220px] w-[620px] -translate-x-1/2 translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(133,20,95,0.45)_0%,rgba(255,91,37,0.16)_46%,transparent_72%)] blur-3xl" />
            <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-brand-gold/45 to-transparent" />
          </motion.div>

          <motion.div
            initial={{ y: "0%" }}
            animate={{ y: exiting ? "100%" : "0%" }}
            transition={{ duration: 0.62, ease: [0.76, 0, 0.24, 1] }}
            className="pointer-events-none fixed inset-x-0 bottom-0 h-1/2 bg-[#17091F]"
            aria-hidden="true"
          >
            <div className="absolute inset-0 hairline-grid opacity-30" />
            <div className="absolute left-1/2 top-0 h-[220px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,91,37,0.22)_0%,rgba(133,20,95,0.28)_48%,transparent_72%)] blur-3xl" />
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-brand-orange/45 to-transparent" />
          </motion.div>

          {/* Subtle ambient floating sparks */}
          <motion.div
            animate={{ opacity: exiting ? 0 : 1 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
          >
            {SPLASH_SPARKS.map((spark, idx) => (
              <span
                key={idx}
                className="splash-spark absolute rounded-full"
                style={{
                  left: spark.left,
                  top: spark.top,
                  width: `${spark.size}px`,
                  height: `${spark.size}px`,
                  animationDelay: spark.delay,
                  animationDuration: spark.duration,
                }}
              />
            ))}
          </motion.div>

          {/* Centerpiece — Brand Diamond Emblem + Typography + Progress Rail */}
          <motion.div
            initial={{ scale: 0.92, opacity: 1 }}
            animate={{
              scale: exiting ? 1.12 : 1,
              opacity: exiting ? 0 : 1,
              filter: exiting ? "blur(6px)" : "blur(0px)",
            }}
            transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center px-6 text-center"
          >
            {/* Expanding energy shockwave ring */}
            <motion.div
              initial={{ scale: 0.35, opacity: 0 }}
              animate={{ scale: [0.35, 1.55], opacity: [0, 0.65, 0] }}
              transition={{ duration: 1.3, delay: 0.55, ease: "easeOut" }}
              className="pointer-events-none absolute top-1/2 h-48 w-48 -translate-y-[74%] rounded-full border border-brand-gold/70 shadow-[0_0_40px_rgba(255,201,40,0.4)] sm:h-60 sm:w-60"
              aria-hidden="true"
            />

            {/* Giant Self-Drawing Diamond Emblem (matches JubilationEmblem 1:1) */}
            <div className="relative flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44">
              <div
                className="pointer-events-none absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(255,201,40,0.22)_0%,rgba(255,91,37,0.14)_40%,rgba(133,20,95,0.12)_65%,transparent_80%)] blur-xl"
                aria-hidden="true"
              />

              <svg
                viewBox="0 0 128 128"
                fill="none"
                className="relative h-full w-full drop-shadow-[0_0_32px_rgba(255,91,37,0.35)]"
                aria-hidden="true"
              >
                {/* Outer faceted diamond frame drawing itself */}
                <motion.path
                  d="M64 8L112 64L64 120L16 64L64 8Z"
                  stroke="url(#splash-diamond-ring)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0, opacity: 0.3 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Crossed gold orbital ring */}
                <motion.ellipse
                  cx="64"
                  cy="64"
                  rx="48"
                  ry="19"
                  transform="rotate(-32 64 64)"
                  stroke="#FFC928"
                  strokeOpacity="0.8"
                  strokeWidth="1.8"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Crossed orange orbital ring */}
                <motion.ellipse
                  cx="64"
                  cy="64"
                  rx="48"
                  ry="19"
                  transform="rotate(32 64 64)"
                  stroke="#FF5B25"
                  strokeOpacity="0.85"
                  strokeWidth="1.8"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Inner glowing molten diamond core */}
                <motion.path
                  d="M64 29L90 64L64 99L38 64L64 29Z"
                  fill="url(#splash-diamond-core)"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    duration: 0.58,
                    delay: 0.48,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{ transformOrigin: "64px 64px" }}
                />

                {/* Glass highlight facet */}
                <motion.path
                  d="M64 29L77 64L64 99L51 64L64 29Z"
                  fill="#FFFFFF"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.35, 0.18] }}
                  transition={{ duration: 0.9, delay: 0.72 }}
                />

                {/* Luminous core spark */}
                <motion.circle
                  cx="64"
                  cy="64"
                  r="6.2"
                  fill="#FFFFFF"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [0, 1.45, 1], opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.72, ease: "easeOut" }}
                  style={{ transformOrigin: "64px 64px" }}
                />

                <defs>
                  <linearGradient
                    id="splash-diamond-ring"
                    x1="16"
                    y1="8"
                    x2="112"
                    y2="120"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#FFC928" />
                    <stop offset="0.5" stopColor="#FF5B25" />
                    <stop offset="1" stopColor="#85145F" />
                  </linearGradient>
                  <linearGradient
                    id="splash-diamond-core"
                    x1="38"
                    y1="29"
                    x2="90"
                    y2="99"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#FFC928" />
                    <stop offset="0.48" stopColor="#FF5B25" />
                    <stop offset="1" stopColor="#85145F" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {/* Brand Title */}
            <motion.h1
              initial={{ opacity: 0, y: 16, letterSpacing: "0.34em" }}
              animate={{ opacity: 1, y: 0, letterSpacing: "0.14em" }}
              transition={{ duration: 0.72, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 font-display text-3xl font-bold text-white sm:text-5xl"
            >
              JUBILATION{" "}
              <span className="text-gradient-brand">2K27</span>
            </motion.h1>

            {/* Micro metadata */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.92, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 font-display text-[11px] font-semibold uppercase tracking-[0.28em] text-ink-secondary sm:text-xs"
            >
              7&ndash;9 January 2027 &middot; NEC (Autonomous)
            </motion.p>

            {/* Sleek charging progress rail */}
            <motion.div
              initial={{ opacity: 0, scaleX: 0.6 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="mt-8 h-[2px] w-48 overflow-hidden rounded-full bg-white/10 sm:w-64"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "left center" }}
                className="h-full w-full rounded-full bg-gradient-to-r from-brand-purple via-brand-orange to-brand-gold shadow-[0_0_12px_rgba(255,201,40,0.8)]"
              />
            </motion.div>
          </motion.div>

          {/* Discreet Skip Control */}
          <motion.button
            type="button"
            onClick={dismiss}
            initial={{ opacity: 0 }}
            animate={{ opacity: exiting ? 0 : 0.75 }}
            whileHover={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="fixed bottom-6 right-6 z-20 rounded-full border border-white/15 bg-[#1e0b2a]/70 px-4 py-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-secondary backdrop-blur-md transition-colors hover:border-brand-gold/60 hover:text-brand-gold"
          >
            Skip
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
