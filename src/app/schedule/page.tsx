import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, Calendar, Clock, MapPin, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScheduleMarqueeBanner } from "@/components/home/ScheduleTimeline";
import { getFestivalSchedules } from "@/features/events/repository";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Schedule",
  description:
    "JUBILATION 2K27 Schedule: Sports (6–7 Jan 2027), All Technical Events (7 Jan 2027), and Cultural (8–9 Jan 2027).",
};

export const revalidate = 120;

export default async function SchedulePage() {
  const schedules = await getFestivalSchedules();
  const sportsItems = schedules.filter((s) => s.track === "sports");
  const mainItems = schedules.filter((s) => s.track !== "sports");

  return (
    <div className="min-h-screen bg-bg-primary pb-24 pt-28 sm:pt-32">
      {/* Traveling animated date marquee */}
      <ScheduleMarqueeBanner />

      <div className="container-festival pt-12">
        <div className="max-w-3xl">
          <span className="eyebrow">
            <span className="h-px w-8 bg-brand-gold" />
            Festival Schedule
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
            Confirmed dates &amp; tracks.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
            <strong>All Technical Events</strong> are happening on{" "}
            <strong className="text-brand-gold">7 January 2027</strong>. Sports run{" "}
            <strong>{SITE_CONFIG.dates.sportsDisplay}</strong>, and daytime Cultural showcases span{" "}
            <strong>{SITE_CONFIG.dates.culturalDisplay}</strong>.
          </p>
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-brand-gold/30 bg-brand-gold/[0.07] p-5 text-sm text-white/90">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-gold" />
          <p>
            Event timings are <strong>9:30 AM &ndash; 4:00 PM</strong>. Venue:{" "}
            <strong>Registration desks of respective branches</strong>. Technical events feature{" "}
            <strong>surprise prizes revealed at the venue</strong>. Sports registrations are now <strong>closed</strong> (deadline passed 28 Dec 2026). Cultural performances (Singing, Dancing &amp; Stage Acts) are{" "}
            <strong>conducted by our college during the daytime</strong>. Jan 9 concludes with a special surprise and final wrap-up.
          </p>
        </div>

        {/* Main Festival Track with traveling light beam */}
        <section className="relative mt-14">
          <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
            Main Festival Track (7–9 January 2027)
          </h2>
          <div className="relative mt-8">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 hidden h-[2px] overflow-hidden bg-white/10 lg:block"
              aria-hidden="true"
            >
              <div className="h-full w-1/3 animate-beam-travel rounded-full bg-gradient-to-r from-transparent via-brand-gold to-brand-orange" />
            </div>
            <div className="grid gap-5 pt-6 lg:grid-cols-3">
              {mainItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-[20px] border border-white/10 bg-[#1e0b2a]/85 p-6 transition-all hover:-translate-y-1 hover:border-brand-gold/40"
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
                      <span>{item.startTime ? `${item.startTime}${item.endTime ? ` – ${item.endTime}` : ""}` : "9:30 AM – 4:00 PM"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-brand-orange" />
                      <span>{item.venue ?? "Registration desks of respective branches"}</span>
                    </div>
                    {item.scheduleDate === "2027-01-09" ? (
                      <div className="flex items-center gap-2 text-brand-gold">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Just a surprise &amp; final wrap-up</span>
                      </div>
                    ) : item.scheduleDate === "2027-01-08" ? (
                      <div className="flex items-center gap-2 text-[#ff9370]">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Conducted by college &middot; Daytime</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-brand-gold">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Surprise prizes revealed at the venue</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sports Track */}
        <section className="mt-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
              Inter-Collegiate Sports Track (6–7 January 2027)
            </h2>
            <span className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-red-300">
              Sports Registrations Closed (28 Dec 2026)
            </span>
          </div>
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            {sportsItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-[20px] border border-brand-gold/25 bg-[#1e0b2a]/85 p-6 transition-all hover:-translate-y-1 hover:border-brand-gold/60"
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
                      {item.startTime ? `${item.startTime}${item.endTime ? ` – ${item.endTime}` : ""}` : "9:30 AM – 4:00 PM"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-brand-orange" />
                      {item.venue ?? "Registration desks of respective branches"}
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
            <Link href="/register">Register Now — Free</Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/events">Explore All Events</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
