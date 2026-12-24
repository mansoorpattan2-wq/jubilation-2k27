import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, Calendar, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getFestivalSchedules } from "@/features/events/repository";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Schedule",
  description:
    "Official JUBILATION 2K27 date schedule: Sports (6–7 Jan 2027), Main Festival (7–9 Jan 2027), and Cultural events (8–9 Jan 2027).",
};

export const revalidate = 120;

export default async function SchedulePage() {
  const schedules = await getFestivalSchedules();
  const sportsItems = schedules.filter((s) => s.track === "sports");
  const mainItems = schedules.filter((s) => s.track !== "sports");

  return (
    <div className="min-h-screen bg-bg-primary pb-24 pt-32 sm:pt-36">
      <div className="container-festival">
        <div className="max-w-3xl">
          <span className="eyebrow">
            <span className="h-px w-8 bg-brand-gold" />
            Festival Schedule
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
            Confirmed dates &amp; tracks.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
            Main festival runs <strong>{SITE_CONFIG.dates.mainVerbose}</strong>,
            inter-collegiate sports run <strong>{SITE_CONFIG.dates.sportsDisplay}</strong>,
            and cultural activities span <strong>{SITE_CONFIG.dates.culturalDisplay}</strong>.
          </p>
        </div>

        <div className="mt-10 flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5 text-sm text-amber-100">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-gold" />
          <p>
            Exact hourly slots, lab/hall allocations, and match fixtures are not printed on the initial poster and will be published here directly by organizers once confirmed.
          </p>
        </div>

        {/* Main Festival Track */}
        <section className="mt-14">
          <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
            Main Festival Track (7–9 January 2027)
          </h2>
          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            {mainItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-[20px] border border-white/10 bg-[#1e0b2a]/80 p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-brand-gold">
                      <Calendar className="h-4 w-4" />
                      {item.dateLabel}
                    </span>
                    <Badge tone="orange">{item.dayLabel}</Badge>
                  </div>
                  <h3 className="mt-4 font-heading text-xl font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                    {item.notes}
                  </p>
                </div>

                <div className="mt-6 space-y-2 border-t border-white/10 pt-4 text-xs text-ink-muted">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-brand-gold" />
                    <span>{item.startTime ? `${item.startTime}${item.endTime ? ` – ${item.endTime}` : ""}` : "Timings pending confirmation"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-brand-orange" />
                    <span>{item.venue ?? "Venue pending confirmation"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Sports Track */}
        <section className="mt-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
              Inter-Collegiate Sports Track (6–7 January 2027)
            </h2>
            <span className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#ff9370]">
              Cricket Reg. Deadline: {SITE_CONFIG.dates.cricketDeadlineDisplay}
            </span>
          </div>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {sportsItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-[20px] border border-brand-gold/25 bg-[#1e0b2a]/80 p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-brand-gold">
                      <Calendar className="h-4 w-4" />
                      {item.dateLabel}
                    </span>
                    <Badge tone="gold">{item.categoryLabel}</Badge>
                  </div>
                  <h3 className="mt-4 font-heading text-xl font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                    {item.notes}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 text-xs text-ink-muted">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-brand-gold" />
                      {item.startTime ?? "Match times TBA"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-brand-orange" />
                      {item.venue ?? "Grounds TBA"}
                    </span>
                  </div>
                  <Link
                    href="/events?category=sports"
                    className="inline-flex items-center gap-1 font-display text-xs font-semibold uppercase tracking-[0.14em] text-brand-gold hover:text-white"
                  >
                    Sports Events
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-16 flex flex-wrap gap-4">
          <Button asChild size="lg" variant="primary">
            <Link href="/register">Register Now</Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/events">Explore All Events</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
