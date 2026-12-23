"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountdownTimer } from "@/components/hero/CountdownTimer";
import { StaticHeroFallback } from "@/components/three/HeroScene";
import { SITE_CONFIG } from "@/config/site";

const DynamicHeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => <StaticHeroFallback />,
});

export function HeroSection() {
  return (
    <section
      aria-label="JUBILATION 2K27 Hero"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-bg-primary pb-10 pt-28 sm:pt-32 lg:pb-14"
    >
      {/* Atmospheric background layers */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-24 top-1/4 h-[520px] w-[520px] rounded-full bg-brand-purple/30 blur-[120px]" />
        <div className="absolute -right-24 top-10 h-[440px] w-[440px] rounded-full bg-brand-orange/20 blur-[120px]" />
        <div className="absolute inset-0 hairline-grid opacity-35 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_78%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#17091F]/30 via-transparent to-[#17091F]" />
      </div>

      {/* Unified centered ambient geometric crest + subtle 3D stardust halo */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <div className="h-full w-full max-w-[1440px] opacity-90">
          <DynamicHeroScene />
        </div>
      </div>

      {/* Main Content */}
      <div className="container-festival relative z-10 flex flex-1 flex-col items-center justify-center py-10 text-center lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex w-fit flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-full border border-white/15 bg-[#17091F]/70 px-5 py-2 backdrop-blur-md"
        >
          <span className="inline-flex items-center gap-2 font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-gold">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
            {SITE_CONFIG.institution.name} ({SITE_CONFIG.institution.status})
          </span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 font-display text-xs font-semibold uppercase tracking-[0.28em] text-[#ff9370] sm:text-sm"
        >
          {SITE_CONFIG.heroStatement}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 font-display text-[clamp(3.2rem,9.6vw,8.5rem)] font-bold leading-[0.9] tracking-[-0.04em] text-white"
        >
          JUBILATION
          <span className="block text-gradient-brand">2K27</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-6 max-w-2xl font-heading text-lg font-normal leading-relaxed text-ink-secondary sm:text-xl"
        >
          {SITE_CONFIG.heroSubcopy}{" "}
          <span className="text-white/95">
            {SITE_CONFIG.subtitle}.
          </span>
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="mt-9 flex flex-wrap items-center justify-center gap-4"
        >
          <Button asChild size="lg" variant="primary">
            <Link href="/register">
              Register Now
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/events">
              Explore Events
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </motion.div>
      </div>

      {/* Bottom meta strip: Dates, Location, Live Countdown */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="container-festival relative z-10"
      >
        <div className="flex flex-col gap-6 border-t border-white/15 pt-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" />
              <div>
                <div className="font-display text-sm font-bold tracking-wide text-white">
                  {SITE_CONFIG.dates.mainDisplay}
                </div>
                <div className="text-xs text-ink-secondary">
                  Sports: {SITE_CONFIG.dates.sportsDisplay} &middot; Cultural: {SITE_CONFIG.dates.culturalDisplay}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
              <div>
                <div className="font-display text-sm font-bold tracking-wide text-white">
                  Narasaraopet, A.P.
                </div>
                <div className="text-xs text-ink-secondary">
                  Palnadu District &middot; India
                </div>
              </div>
            </div>
          </div>

          <CountdownTimer />
        </div>
      </motion.div>
    </section>
  );
}
