"use client";

import * as React from "react";
import { SITE_CONFIG } from "@/config/site";

type Phase = "upcoming" | "live" | "ended";

interface TimeLeft {
  phase: Phase;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(): TimeLeft {
  const now = Date.now();
  const start = new Date(SITE_CONFIG.dates.startIso).getTime();
  const end = new Date(SITE_CONFIG.dates.endIso).getTime();

  if (now >= start && now <= end) {
    return { phase: "live", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  if (now > end) {
    return { phase: "ended", days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diff = Math.max(0, start - now);
  return {
    phase: "upcoming",
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function CountdownTimer() {
  const [timeLeft, setTimeLeft] = React.useState<TimeLeft | null>(null);

  React.useEffect(() => {
    setTimeLeft(computeTimeLeft());
    const id = window.setInterval(() => setTimeLeft(computeTimeLeft()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!timeLeft) {
    return (
      <div
        className="flex flex-wrap items-center gap-3 sm:gap-5"
        aria-label="Countdown loading"
      >
        {["Days", "Hours", "Minutes", "Seconds"].map((label) => (
          <div key={label} className="min-w-[68px] border-l border-white/15 pl-3 sm:min-w-[82px]">
            <div className="font-display text-2xl font-bold tabular-nums text-white sm:text-3xl">
              --
            </div>
            <div className="mt-0.5 font-display text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              {label}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (timeLeft.phase === "live") {
    return (
      <div className="inline-flex items-center gap-3 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-5 py-2.5">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-400" />
        <span className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
          JUBILATION 2K27 is live now &mdash; 7–9 January 2027
        </span>
      </div>
    );
  }

  if (timeLeft.phase === "ended") {
    return (
      <div className="inline-flex items-center gap-3 rounded-full border border-brand-gold/40 bg-brand-gold/10 px-5 py-2.5">
        <span className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
          JUBILATION 2K27 has concluded &mdash; Thank you for participating
        </span>
      </div>
    );
  }

  const units = [
    { label: "Days", value: pad(timeLeft.days) },
    { label: "Hours", value: pad(timeLeft.hours) },
    { label: "Mins", value: pad(timeLeft.minutes) },
    { label: "Secs", value: pad(timeLeft.seconds) },
  ];

  return (
    <div
      className="flex flex-wrap items-center gap-4 sm:gap-6"
      role="timer"
      aria-live="off"
      aria-label={`Countdown to JUBILATION 2K27: ${timeLeft.days} days, ${timeLeft.hours} hours, ${timeLeft.minutes} minutes, ${timeLeft.seconds} seconds`}
    >
      {units.map((unit, idx) => (
        <div
          key={unit.label}
          className={
            idx === 0
              ? "min-w-[66px]"
              : "min-w-[66px] border-l border-white/15 pl-4 sm:pl-6"
          }
        >
          <div className="font-display text-3xl font-bold tabular-nums leading-none text-white sm:text-4xl">
            {unit.value}
          </div>
          <div className="mt-1.5 font-display text-[10px] font-medium uppercase tracking-[0.22em] text-ink-muted">
            {unit.label}
          </div>
        </div>
      ))}
      <div className="hidden border-l border-white/15 pl-6 text-[10px] font-display uppercase tracking-[0.18em] text-ink-muted xl:block">
        <div>IST (Asia/Kolkata)</div>
        <div className="mt-0.5 text-ink-secondary">Until 07 Jan 2027</div>
      </div>
    </div>
  );
}
