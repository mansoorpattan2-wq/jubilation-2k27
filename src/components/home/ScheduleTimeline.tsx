"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ScheduleItem } from "@/types/festival";
import { cn } from "@/lib/utils/cn";

const tracks = [
  { key: "all", label: "All Tracks" },
  { key: "main", label: "Main Fest (7–9 Jan)" },
  { key: "sports", label: "Sports (6–7 Jan)" },
] as const;

export function ScheduleTimeline({ items }: { items: ScheduleItem[] }) {
  const [track, setTrack] = React.useState<(typeof tracks)[number]["key"]>("all");

  const filtered = React.useMemo(
    () => (track === "all" ? items : items.filter((item) => item.track === track)),
    [items, track]
  );

  return (
    <section className="relative border-t border-white/10 bg-[#14071c] py-24 lg:py-32">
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
              Dates below reflect the official poster. Individual session times and hall assignments will be published once confirmed by department coordinators.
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

        {/* Horizontal track on desktop, vertical stack on mobile */}
        <div className="relative mt-14">
          <div
            className="pointer-events-none absolute inset-x-0 top-[26px] hidden h-px bg-gradient-to-r from-brand-gold/20 via-brand-orange/60 to-brand-purple/40 lg:block"
            aria-hidden="true"
          />

          <div className="grid gap-6 lg:grid-cols-5">
            {filtered.map((item) => (
              <div key={item.id} className="relative flex flex-col">
                <div className="mb-5 flex items-center gap-3">
                  <span
                    className={cn(
                      "relative z-10 flex h-13 w-13 shrink-0 items-center justify-center rounded-full border p-3 font-display text-xs font-bold",
                      item.track === "sports"
                        ? "border-brand-gold/60 bg-bg-primary text-brand-gold"
                        : "border-brand-orange/60 bg-bg-primary text-brand-orange"
                    )}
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

                <div className="flex flex-1 flex-col justify-between rounded-[18px] border border-white/10 bg-[#1e0b2a]/80 p-5">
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
                      <Clock className="h-3.5 w-3.5 text-brand-gold/70" />
                      <span>{item.startTime ? `${item.startTime}${item.endTime ? ` – ${item.endTime}` : ""}` : "Timings TBA"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-brand-orange/70" />
                      <span>{item.venue ?? "Venue TBA"}</span>
                    </div>
                  </div>
                </div>
              </div>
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
