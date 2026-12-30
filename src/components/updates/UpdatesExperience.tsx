"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Crown,
  Expand,
  Mic2,
  Music,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

interface SpotlightPhoto {
  src: string;
  alt: string;
  title: string;
  subtitle: string;
  group: string;
  objectPosition?: string;
}

const RAM_PHOTOS: SpotlightPhoto[] = [
  {
    src: "/images/updates/ram-miriyala-band.jpg",
    alt: "Ram Miriyala performing live with his full band on stage",
    title: "Ram Miriyala & Band — Full Stage",
    subtitle: "8 January 2027 · Live singing performance with his full group",
    group: "08 Jan · Live Concert",
    objectPosition: "50% 35%",
  },
  {
    src: "/images/updates/ram-miriyala-spotlight.jpg",
    alt: "Ram Miriyala under dramatic spotlight beams",
    title: "Under the Spotlight",
    subtitle: "Signature vocals & electric stage presence",
    group: "08 Jan · Live Concert",
    objectPosition: "50% 35%",
  },
  {
    src: "/images/updates/ram-miriyala-sparks.jpg",
    alt: "Ram Miriyala stage sparks pyrotechnics moment",
    title: "Crowd & Sparks Finale",
    subtitle: "High-energy live concert atmosphere",
    group: "08 Jan · Live Concert",
    objectPosition: "50% 45%",
  },
  {
    src: "/images/updates/ram-miriyala-collage.jpg",
    alt: "Ram Miriyala and musicians performing under colorful LED walls",
    title: "Vibrant Stage Visuals",
    subtitle: "Acoustic guitars, keys, drums & full band synergy",
    group: "08 Jan · Live Concert",
    objectPosition: "50% 30%",
  },
  {
    src: "/images/updates/ram-miriyala-red.jpg",
    alt: "Ram Miriyala raising his hand during red spotlight concert moment",
    title: "Live Energy",
    subtitle: "Unforgettable sing-along moments with the crowd",
    group: "08 Jan · Live Concert",
    objectPosition: "50% 30%",
  },
];

const ANCHOR_CARDS = [
  {
    name: "Bhanu Sri",
    fame: "Bigg Boss Fame",
    role: "Celebrity Anchor & Stage Host",
    date: "09 January 2027",
    description:
      "Bringing charm, energy, and effortless crowd connection as celebrity stage host for the main celebration.",
    photo: {
      src: "/images/updates/bhanu-sri.jpg",
      alt: "Bhanu Sri — Celebrity Anchor (Bigg Boss Fame)",
      title: "Bhanu Sri",
      subtitle: "Bigg Boss Fame · Celebrity Anchor (09 Jan 2027)",
      group: "09 Jan · Celebrity Anchor",
      objectPosition: "50% 18%",
    },
    accent: "border-brand-orange/40 hover:border-brand-gold",
    pill: "border-brand-orange/45 bg-brand-orange/15 text-[#ff9370]",
  },
  {
    name: "Mukku Avinash",
    fame: "Jabardasth Fame",
    role: "Celebrity Anchor & Stage Host",
    date: "09 January 2027",
    description:
      "Powering the main stage with nonstop laughter, spontaneity, and high-voltage hosting alongside Bhanu Sri.",
    photo: {
      src: "/images/updates/mukku-avinash.jpg",
      alt: "Mukku Avinash — Celebrity Anchor (Jabardasth Fame)",
      title: "Mukku Avinash",
      subtitle: "Jabardasth Fame · Celebrity Anchor (09 Jan 2027)",
      group: "09 Jan · Celebrity Anchor",
      objectPosition: "50% 18%",
    },
    accent: "border-brand-gold/40 hover:border-brand-gold",
    pill: "border-brand-gold/45 bg-brand-gold/15 text-brand-gold",
  },
] as const;

const RAASHI_PHOTOS: SpotlightPhoto[] = [
  {
    src: "/images/updates/raashi-khanna-1.jpg",
    alt: "Raashi Khanna in golden cream saree under warm light",
    title: "Raashi Khanna — Main Celebrity",
    subtitle: "09 January 2027 · Grand Celebration at NEC",
    group: "09 Jan · Main Celebrity",
    objectPosition: "50% 16%",
  },
  {
    src: "/images/updates/raashi-khanna-2.jpg",
    alt: "Raashi Khanna in traditional silk saree and gold jewelry",
    title: "Grace & Stardom",
    subtitle: "Special main celebrity appearance on 9 January 2027",
    group: "09 Jan · Main Celebrity",
    objectPosition: "50% 16%",
  },
  {
    src: "/images/updates/raashi-khanna-3.jpg",
    alt: "Raashi Khanna in magenta pink saree in studio lighting",
    title: "Spotlight Feature",
    subtitle: "The marquee moment of JUBILATION 2K27",
    group: "09 Jan · Main Celebrity",
    objectPosition: "50% 16%",
  },
];

const ALL_LIGHTBOX_PHOTOS: SpotlightPhoto[] = [
  ...RAM_PHOTOS,
  ...ANCHOR_CARDS.map((a) => a.photo),
  ...RAASHI_PHOTOS,
];

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 21v-7.8h2.6l.4-3h-3V8.3c0-.9.3-1.5 1.5-1.5h1.6V4.1c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.1H7.6v3h2.6V21h3.3z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.24 2.25h3.31l-7.23 8.26L22.82 21.75h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z" />
    </svg>
  );
}

export function UpdatesExperience() {
  const [ramIndex, setRamIndex] = React.useState(0);
  const [raashiIndex, setRaashiIndex] = React.useState(0);
  const [lightboxIdx, setLightboxIdx] = React.useState<number | null>(null);

  // Subtle auto-cycling for spotlight hero frames
  React.useEffect(() => {
    if (lightboxIdx !== null) return;
    const ramTimer = window.setInterval(() => {
      setRamIndex((i) => (i + 1) % RAM_PHOTOS.length);
    }, 4600);
    const raashiTimer = window.setInterval(() => {
      setRaashiIndex((i) => (i + 1) % RAASHI_PHOTOS.length);
    }, 5200);
    return () => {
      window.clearInterval(ramTimer);
      window.clearInterval(raashiTimer);
    };
  }, [lightboxIdx]);

  React.useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") {
        setLightboxIdx((p) => (p === null ? null : (p + 1) % ALL_LIGHTBOX_PHOTOS.length));
      }
      if (e.key === "ArrowLeft") {
        setLightboxIdx((p) =>
          p === null ? null : (p - 1 + ALL_LIGHTBOX_PHOTOS.length) % ALL_LIGHTBOX_PHOTOS.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx]);

  const offsetAnchors = RAM_PHOTOS.length;
  const offsetRaashi = RAM_PHOTOS.length + ANCHOR_CARDS.length;

  return (
    <div className="min-h-screen bg-bg-primary pb-24 pt-28 sm:pt-32">
      {/* Top Cinematic Header */}
      <section className="relative overflow-hidden border-b border-white/10 pb-14 pt-8 sm:pb-20">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -left-20 top-0 h-[420px] w-[420px] rounded-full bg-brand-purple/35 blur-[120px]" />
          <div className="absolute -right-20 top-10 h-[420px] w-[420px] rounded-full bg-brand-orange/25 blur-[120px]" />
          <div className="absolute inset-0 hairline-grid opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_78%)]" />
        </div>

        <div className="container-festival relative z-10 text-center">
          <motion.span
            initial={{ opacity: 0.9, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="eyebrow justify-center"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Official Festival Updates
            <Sparkles className="h-3.5 w-3.5" />
          </motion.span>

          <motion.h1
            initial={{ opacity: 0.92, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-5 max-w-4xl font-display text-[clamp(2.5rem,7.2vw,5.8rem)] font-bold leading-[0.94] tracking-[-0.04em] text-white"
          >
            STARS OF{" "}
            <span className="text-gradient-brand">JUBILATION 2K27</span>
          </motion.h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-lg">
            Official stage &amp; celebrity announcements for Narasaraopeta Engineering College&rsquo;s biggest celebration &mdash; featuring a live singing concert on{" "}
            <strong className="text-white">8 January</strong> and celebrity anchors with our main celebrity guest on{" "}
            <strong className="text-brand-gold">9 January 2027</strong>.
          </p>

          {/* Jump Pills & Official Reference Link */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#jan-8-concert"
              className="inline-flex items-center gap-2 rounded-full border border-brand-orange/45 bg-brand-orange/15 px-4 py-2 font-display text-xs font-bold uppercase tracking-[0.14em] text-[#ffb199] transition hover:border-brand-orange hover:bg-brand-orange hover:text-white"
            >
              <Music className="h-3.5 w-3.5" />
              08 Jan &middot; Ram Miriyala
            </a>
            <a
              href="#jan-9-anchors"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.05] px-4 py-2 font-display text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:border-brand-gold/60 hover:text-brand-gold"
            >
              <Mic2 className="h-3.5 w-3.5" />
              09 Jan &middot; Celebrity Anchors
            </a>
            <a
              href="#jan-9-main-celebrity"
              className="inline-flex items-center gap-2 rounded-full border border-brand-gold/50 bg-brand-gold/15 px-4 py-2 font-display text-xs font-bold uppercase tracking-[0.14em] text-brand-gold transition hover:bg-brand-gold hover:text-[#17091F]"
            >
              <Crown className="h-3.5 w-3.5" />
              09 Jan &middot; Raashi Khanna
            </a>
          </div>
        </div>
      </section>

      <div className="container-festival space-y-20 pt-16 sm:space-y-24">
        {/* ================= ACT I: 08 JAN — RAM MIRIYALA & GROUP ================= */}
        <section
          id="jan-8-concert"
          aria-labelledby="ram-heading"
          className="relative scroll-mt-28 overflow-hidden rounded-[28px] border border-brand-orange/35 bg-gradient-to-br from-[#280b37] via-[#180822] to-[#120619] p-6 shadow-[0_32px_90px_-34px_rgba(255,91,37,0.35)] sm:p-10"
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden bg-white/10"
            aria-hidden="true"
          >
            <div className="h-full w-1/3 animate-beam-travel rounded-full bg-gradient-to-r from-transparent via-brand-orange to-brand-gold" />
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Info + Thumbnails */}
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-brand-orange/45 bg-brand-orange/15 px-3.5 py-1 font-display text-[11px] font-bold uppercase tracking-[0.18em] text-[#ff9d7f]">
                  <Calendar className="h-3.5 w-3.5" />
                  08 January 2027
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-gold">
                  <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                    <span className="eq-bar h-full w-[2.5px] rounded-full bg-brand-gold" style={{ animationDelay: "0s" }} />
                    <span className="eq-bar h-full w-[2.5px] rounded-full bg-brand-orange" style={{ animationDelay: "0.2s" }} />
                    <span className="eq-bar h-full w-[2.5px] rounded-full bg-brand-gold" style={{ animationDelay: "0.4s" }} />
                  </span>
                  Live Singing Performance
                </span>
              </div>

              <h2
                id="ram-heading"
                className="mt-5 font-display text-4xl font-bold leading-[0.98] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl"
              >
                Ram Miriyala{" "}
                <span className="block text-gradient-brand">&amp; His Group</span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                Get ready for an electrifying live singing performance by <strong className="text-white">Ram Miriyala and his full band</strong> on <strong className="text-brand-gold">8 January 2027</strong> &mdash; soulful chartbusters, live instrumentation, and unforgettable crowd energy on the JUBILATION 2K27 stage.
              </p>

              {/* 5 Interactive Concert Thumbnail Selectors */}
              <div className="mt-7 grid grid-cols-5 gap-2.5">
                {RAM_PHOTOS.map((photo, idx) => {
                  const active = idx === ramIndex;
                  return (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() => setRamIndex(idx)}
                      aria-label={`Show ${photo.title}`}
                      className={`group relative aspect-[3/4] overflow-hidden rounded-xl border p-0 transition-all duration-300 ${
                        active
                          ? "scale-[1.04] border-brand-gold shadow-[0_0_22px_rgba(255,201,40,0.45)]"
                          : "border-white/15 opacity-70 hover:border-white/50 hover:opacity-100"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        loading="eager"
                        style={{ objectPosition: photo.objectPosition }}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center gap-4 text-xs text-ink-muted">
                <button
                  type="button"
                  onClick={() => setLightboxIdx(ramIndex)}
                  className="inline-flex items-center gap-1.5 font-display font-semibold uppercase tracking-[0.14em] text-brand-gold transition hover:text-white"
                >
                  <Expand className="h-3.5 w-3.5" />
                  Open Full Gallery ({ramIndex + 1}/{RAM_PHOTOS.length})
                </button>
              </div>
            </div>

            {/* Right Hero Portrait Crossfade */}
            <div className="lg:col-span-6">
              <div className="mx-auto max-w-[460px]">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[24px] border border-brand-gold/35 bg-[#120619] shadow-[0_24px_70px_-20px_rgba(0,0,0,0.95)]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={RAM_PHOTOS[ramIndex].src}
                      src={RAM_PHOTOS[ramIndex].src}
                      alt={RAM_PHOTOS[ramIndex].alt}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() => setLightboxIdx(ramIndex)}
                      style={{ objectPosition: RAM_PHOTOS[ramIndex].objectPosition }}
                      className="absolute inset-0 z-0 h-full w-full cursor-pointer object-cover"
                    />
                  </AnimatePresence>

                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-2/5 bg-gradient-to-t from-[#17091F]/95 via-[#17091F]/40 to-transparent"
                    aria-hidden="true"
                  />

                  <div className="pointer-events-none absolute inset-x-5 bottom-5 z-20">
                    <span className="font-display text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold">
                      Live Concert &middot; 08 Jan 2027
                    </span>
                    <h3 className="mt-1 font-heading text-xl font-bold text-white">
                      {RAM_PHOTOS[ramIndex].title}
                    </h3>
                  </div>

                  {/* Prev / Next micro controls */}
                  <div className="absolute right-4 top-4 z-20 flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setRamIndex((i) => (i - 1 + RAM_PHOTOS.length) % RAM_PHOTOS.length)
                      }
                      aria-label="Previous Ram Miriyala photo"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#17091F]/70 text-white backdrop-blur-md transition hover:border-brand-gold hover:text-brand-gold"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setRamIndex((i) => (i + 1) % RAM_PHOTOS.length)}
                      aria-label="Next Ram Miriyala photo"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#17091F]/70 text-white backdrop-blur-md transition hover:border-brand-gold hover:text-brand-gold"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= ACT II: 09 JAN — CELEBRITY ANCHORS ================= */}
        <section id="jan-9-anchors" aria-labelledby="anchors-heading" className="scroll-mt-28">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="eyebrow">
                <Mic2 className="h-3.5 w-3.5" />
                09 January 2027 &middot; Stage Hosts
              </span>
              <h2
                id="anchors-heading"
                className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl"
              >
                Celebrity Anchors
              </h2>
            </div>
            <p className="max-w-md text-sm text-ink-secondary">
              Hosting the main celebration stage together on <strong className="text-brand-gold">9 January 2027</strong> with high-energy comedy, charm, and unforgettable interaction.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2">
            {ANCHOR_CARDS.map((anchor, idx) => (
              <motion.button
                key={anchor.name}
                type="button"
                onClick={() => setLightboxIdx(offsetAnchors + idx)}
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 280, damping: 22 }}
                className={`group block overflow-hidden rounded-[26px] border bg-gradient-to-b from-[#230c32] to-[#14071c] p-0 text-left shadow-[0_26px_70px_-28px_rgba(0,0,0,0.92)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${anchor.accent}`}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#14071c] sm:aspect-[4/4.3]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={anchor.photo.src}
                    alt={anchor.photo.alt}
                    loading="eager"
                    style={{ objectPosition: anchor.photo.objectPosition }}
                    className="absolute inset-0 z-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1/2 bg-gradient-to-t from-[#14071c]/95 via-[#14071c]/55 to-transparent"
                    aria-hidden="true"
                  />

                  <div className="pointer-events-none absolute inset-x-5 top-5 z-20 flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-3.5 py-1 font-display text-[10px] font-bold uppercase tracking-[0.18em] backdrop-blur-md ${anchor.pill}`}
                    >
                      {anchor.fame}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#17091F]/65 text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
                      <Expand className="h-4 w-4" />
                    </span>
                  </div>

                  <div className="pointer-events-none absolute inset-x-6 bottom-6 z-20">
                    <span className="font-display text-[10px] font-bold uppercase tracking-[0.22em] text-brand-gold">
                      {anchor.role} &middot; {anchor.date}
                    </span>
                    <h3 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                      {anchor.name}
                    </h3>
                    <p className="mt-2 max-w-md text-xs leading-relaxed text-white/90 sm:text-sm">
                      {anchor.description}
                    </p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </section>

        {/* ================= ACT III: 09 JAN — MAIN CELEBRITY: RAASHI KHANNA ================= */}
        <section
          id="jan-9-main-celebrity"
          aria-labelledby="raashi-heading"
          className="relative scroll-mt-28 overflow-hidden rounded-[30px] border border-brand-gold/50 bg-gradient-to-br from-[#2d0c41] via-[#1c0829] to-[#120619] p-6 shadow-[0_36px_100px_-32px_rgba(255,201,40,0.38)] sm:p-10 lg:p-12"
        >
          {/* Animated gold top beam */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] overflow-hidden bg-white/10"
            aria-hidden="true"
          >
            <div className="h-full w-1/3 animate-beam-travel rounded-full bg-gradient-to-r from-transparent via-brand-gold to-white" />
          </div>

          {/* Radiant golden atmospheric halo */}
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,201,40,0.26)_0%,rgba(255,91,37,0.12)_45%,transparent_72%)] blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/60 bg-brand-gold/15 px-4 py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.22em] text-brand-gold shadow-[0_0_28px_rgba(255,201,40,0.28)]">
              <Crown className="h-3.5 w-3.5" />
              Main Celebrity Guest &middot; 09 January 2027
              <Star className="h-3.5 w-3.5 fill-brand-gold" />
            </span>

            <h2
              id="raashi-heading"
              className="mt-5 font-display text-[clamp(2.8rem,8vw,6.2rem)] font-bold leading-[0.92] tracking-[-0.04em] text-white"
            >
              <span className="text-gradient-brand">Raashi Khanna</span>
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              Gracing the grand finale celebration of <strong className="text-white">JUBILATION 2K27</strong> on <strong className="text-brand-gold">9 January 2027</strong> at Narasaraopeta Engineering College (Autonomous).
            </p>
          </div>

          {/* Interactive 3-Portrait Editorial Showcase */}
          <div className="relative z-10 mt-10 grid items-center gap-6 md:grid-cols-3">
            {RAASHI_PHOTOS.map((photo, idx) => {
              const isSpotlight = idx === raashiIndex;
              return (
                <motion.button
                  key={photo.src}
                  type="button"
                  onClick={() => {
                    setRaashiIndex(idx);
                    setLightboxIdx(offsetRaashi + idx);
                  }}
                  animate={{
                    scale: isSpotlight ? 1.03 : 0.97,
                    y: isSpotlight ? -6 : 0,
                  }}
                  whileHover={{ scale: 1.04, y: -8 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`group block overflow-hidden rounded-[24px] border bg-[#14071c] p-0 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${
                    isSpotlight
                      ? "border-brand-gold shadow-[0_28px_70px_-24px_rgba(255,201,40,0.52)]"
                      : "border-white/15 opacity-90 hover:border-brand-gold/60 hover:opacity-100"
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#14071c]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="eager"
                      style={{ objectPosition: photo.objectPosition }}
                      className="absolute inset-0 z-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-2/5 bg-gradient-to-t from-[#17091F]/90 via-[#17091F]/35 to-transparent"
                      aria-hidden="true"
                    />
                    {isSpotlight && (
                      <span className="pointer-events-none absolute left-4 top-4 z-20 inline-flex items-center gap-1 rounded-full border border-brand-gold/70 bg-[#17091F]/80 px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold backdrop-blur-md">
                        <Star className="h-3 w-3 fill-brand-gold" />
                        Featured
                      </span>
                    )}
                    <span className="pointer-events-none absolute right-4 top-4 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-[#17091F]/65 text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
                      <Expand className="h-3.5 w-3.5" />
                    </span>
                    <div className="pointer-events-none absolute inset-x-5 bottom-4 z-20">
                      <h3 className="font-heading text-lg font-bold text-white">
                        {photo.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-white/85">
                        {photo.subtitle}
                      </p>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* ================= STAY TUNED — OFFICIAL NEC SOCIALS ================= */}
        <section
          aria-labelledby="stay-tuned-heading"
          className="rounded-[26px] border border-white/10 bg-[#1e0b2a]/75 p-7 sm:p-10"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="eyebrow">
                <Sparkles className="h-3.5 w-3.5" />
                Stay Tuned
              </span>
              <h2
                id="stay-tuned-heading"
                className="mt-3 font-heading text-3xl font-bold text-white sm:text-4xl"
              >
                Follow Official NEC Pages for More Updates
              </h2>
              <p className="mt-2 max-w-xl text-sm text-ink-secondary">
                Stay connected with Narasaraopeta Engineering College&rsquo;s official social channels for real-time announcements, stage schedules, and festival highlights.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                name: "Instagram",
                handle: "@nrtec",
                desc: "Official reels, artist reveals & live fest stories.",
                href: SITE_CONFIG.institution.socials.instagram,
                Icon: InstagramIcon,
                tone: "hover:border-pink-400/55 hover:shadow-[0_18px_40px_-20px_rgba(244,114,182,0.35)]",
                badge: "text-pink-300 bg-pink-500/15 border-pink-400/35",
              },
              {
                name: "Facebook",
                handle: "/nrtenggcollege",
                desc: "Campus updates, photo albums & official notices.",
                href: SITE_CONFIG.institution.socials.facebook,
                Icon: FacebookIcon,
                tone: "hover:border-blue-400/55 hover:shadow-[0_18px_40px_-20px_rgba(96,165,250,0.35)]",
                badge: "text-blue-300 bg-blue-500/15 border-blue-400/35",
              },
              {
                name: "X (Twitter)",
                handle: "@nrtenggcollege",
                desc: "Instant announcements & event-day highlights.",
                href: SITE_CONFIG.institution.socials.twitter,
                Icon: XIcon,
                tone: "hover:border-white/50 hover:shadow-[0_18px_40px_-20px_rgba(255,255,255,0.2)]",
                badge: "text-white bg-white/10 border-white/25",
              },
            ].map(({ name, handle, desc, href, Icon, tone, badge }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noreferrer"
                className={`group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#14071c] p-6 transition-all duration-300 hover:-translate-y-1 ${tone}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${badge}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-ink-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </div>
                <div className="mt-5">
                  <h3 className="font-heading text-xl font-bold text-white">{name}</h3>
                  <p className="font-display text-xs font-semibold tracking-[0.12em] text-brand-gold">
                    {handle}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                    {desc}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>

      {/* Shared Lightbox Modal */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#0d0414]/92 p-4 backdrop-blur-md sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={ALL_LIGHTBOX_PHOTOS[lightboxIdx].title}
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close photo preview"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#1e0b2a]/90 text-white hover:border-brand-gold hover:text-brand-gold sm:right-6 sm:top-6"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx(
                  (lightboxIdx - 1 + ALL_LIGHTBOX_PHOTOS.length) %
                    ALL_LIGHTBOX_PHOTOS.length
                );
              }}
              aria-label="Previous photo"
              className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#1e0b2a]/90 text-white hover:border-brand-gold hover:text-brand-gold sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <motion.div
              key={lightboxIdx}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[22px] border border-white/15 bg-[#17091F] shadow-2xl"
            >
              <div className="flex max-h-[76vh] w-full items-center justify-center bg-black p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={ALL_LIGHTBOX_PHOTOS[lightboxIdx].src}
                  alt={ALL_LIGHTBOX_PHOTOS[lightboxIdx].alt}
                  className="max-h-[74vh] w-auto max-w-full rounded-lg object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-6 py-4">
                <div>
                  <span className="font-display text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">
                    {ALL_LIGHTBOX_PHOTOS[lightboxIdx].group}
                  </span>
                  <h4 className="font-heading text-lg font-bold text-white">
                    {ALL_LIGHTBOX_PHOTOS[lightboxIdx].title}
                  </h4>
                  <p className="text-xs text-ink-secondary">
                    {ALL_LIGHTBOX_PHOTOS[lightboxIdx].subtitle}
                  </p>
                </div>
                <span className="font-display text-xs font-semibold tracking-[0.18em] text-brand-gold">
                  {lightboxIdx + 1} / {ALL_LIGHTBOX_PHOTOS.length}
                </span>
              </div>
            </motion.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx + 1) % ALL_LIGHTBOX_PHOTOS.length);
              }}
              aria-label="Next photo"
              className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#1e0b2a]/90 text-white hover:border-brand-gold hover:text-brand-gold sm:right-6"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
