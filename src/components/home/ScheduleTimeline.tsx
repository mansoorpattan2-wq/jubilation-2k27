"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Calendar, Clock, MapPin, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ScheduleItem } from "@/types/festival";
import { cn } from "@/lib/utils/cn";

const tracks = [
  { key: "all", label: "All Tracks" },
  { key: "main", label: "Main Fest (7–9 Jan)" },
  { key: "sports", label: "Sports (6–7 Jan)" },
] as const;

const marqueeDates = [
  "06 JAN 2027 · INTER-COLLEGIATE SPORTS DAY 1",
  "07 JAN 2027 · ALL TECHNICAL EVENTS & SPORTS FINALS",
  "08 JAN 2027 · COLLEGE CULTURAL SHOWCASE — SINGING & DANCING",
  "09 JAN 2027 · GRAND SURPRISE & FINAL WRAP-UP",
];

export function ScheduleMarqueeBanner() {
  const repeated = [...marqueeDates, ...marqueeDates];
  return (
    <div
      className="relative overflow-hidden border-y border-white/10 bg-[#1c0a28]/85 py-3.5"
      aria-label="Festival dates ticker"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#14071c] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#14071c] to-transparent" />
      <div className="animate-marquee-track flex items-center gap-10 whitespace-nowrap">
        {repeated.map((label, idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-3 font-display text-xs font-bold uppercase tracking-[0.2em] text-white/95"
          >
            <Sparkles className="h-3.5 w-3.5 text-brand-gold" />
            <span>{label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function ScheduleTimeline({ items }: { items: ScheduleItem[] }) {
  const [track, setTrack] = React.useState<(typeof tracks)[number]["key"]>("all");

  const filtered = React.useMemo(
    () => (track === "all" ? items : items.filter((item) => item.track === track)),
    [items, track]
  );

  return (
    <section className="relative overflow-hidden border-t border-white/10 bg-[#14071c] py-24 lg:py-32">
      {/* Passing & traveling schedule date ribbon */}
      <div className="mb-14">
        <ScheduleMarqueeBanner />
      </div>

      <div className="container-festival">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="eyebrow">
              <span className="h-px w-8 bg-brand-gold" />
              Festival Timeline
            </span>
            <h2 className="mt-4 font-heading text-4xl font-bold tracking-[-0.025em] text-white sm:text-5xl">
              Four days of momentum.
            </h2>
            <p className="mt-3 max-w-xl text-sm text-ink-secondary">
              All <strong className="text-brand-gold">Technical Events</strong> are scheduled on{" "}
              <strong className="text-white">7 January 2027</strong> (<strong>9:30 AM &ndash; 4:00 PM</strong>) at the{" "}
              <strong className="text-white">registration desks of respective branches</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {tracks.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTrack(t.key)}
                className={cn(
                  "rounded-full border px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.14em] transition-all",
                  track === t.key
                    ? "border-brand-orange bg-brand-orange text-white"
                    : "border-white/15 bg-white/[0.03] text-ink-secondary hover:border-white/35 hover:text-white"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Horizontal track with traveling energy comet on desktop */}
        <div className="relative mt-14">
          <div
            className="pointer-events-none absolute inset-x-0 top-[26px] hidden h-[2px] overflow-hidden bg-white/10 lg:block"
            aria-hidden="true"
          >
            <div className="h-full w-1/3 animate-beam-travel rounded-full bg-gradient-to-r from-transparent via-brand-gold to-brand-orange" />
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            {filtered.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex flex-col"
              >
                <div className="mb-5 flex items-center gap-3">
                  <span
                    className={cn(
                      "animate-pulse-node relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border bg-bg-primary font-display text-xs font-bold",
                      item.track === "sports"
                        ? "border-brand-gold/70 text-brand-gold"
                        : "border-brand-orange/70 text-brand-orange"
                    )}
                    style={{ animationDelay: `${idx * 0.45}s` }}
                  >
                    <Calendar className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="font-display text-sm font-bold tracking-[0.08em] text-white">
                      {item.dateLabel}
                    </div>
                    <div className="font-display text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                      {item.dayLabel}
                    </div>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between rounded-[18px] border border-white/10 bg-[#1e0b2a]/85 p-5 transition-colors hover:border-brand-gold/40">
                  <div>
                    <Badge tone={item.track === "sports" ? "gold" : "orange"}>
                      {item.categoryLabel}
                    </Badge>
                    <h3 className="mt-4 font-heading text-lg font-bold leading-snug text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-ink-secondary">
                      {item.notes}
                    </p>
                  </div>

                  <div className="mt-5 space-y-1.5 border-t border-white/10 pt-3 text-[11px] text-ink-muted">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-brand-gold/80" />
                      <span>{item.startTime ? `${item.startTime}${item.endTime ? ` – ${item.endTime}` : ""}` : "9:30 AM – 4:00 PM"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-brand-orange/80" />
                      <span>{item.venue ?? "Registration desks of respective branches"}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex justify-end">
          <Link
            href="/schedule"
            className="inline-flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold transition-colors hover:text-white"
          >
            View Full Schedule Page
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
