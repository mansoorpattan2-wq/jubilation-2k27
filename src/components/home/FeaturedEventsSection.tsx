"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EventCard } from "@/components/events/EventCard";
import { Button } from "@/components/ui/button";
import type { FestivalEvent } from "@/types/festival";
import { cn } from "@/lib/utils/cn";

const filterTabs = [
  { key: "featured", label: "Featured" },
  { key: "technical", label: "Technical" },
  { key: "management", label: "MBA" },
  { key: "pharmacy", label: "NIPS" },
  { key: "sports", label: "Sports" },
] as const;

export function FeaturedEventsSection({ events }: { events: FestivalEvent[] }) {
  const [active, setActive] = React.useState<(typeof filterTabs)[number]["key"]>("featured");

  const visibleEvents = React.useMemo(() => {
    if (active === "featured") {
      return events.filter((e) => e.isFeatured).slice(0, 6);
    }
    return events.filter((e) => e.categorySlug === active).slice(0, 6);
  }, [active, events]);

  return (
    <section className="relative border-t border-white/10 bg-bg-primary py-24 lg:py-32">
      <div className="container-festival">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="eyebrow">
              <span className="h-px w-8 bg-brand-gold" />
              Featured Competitions
            </span>
            <h2 className="mt-4 font-heading text-4xl font-bold tracking-[-0.025em] text-white sm:text-5xl">
              Step into the arena.
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter featured competitions"
          >
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active === tab.key}
                onClick={() => setActive(tab.key)}
                className={cn(
                  "rounded-full border px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.14em] transition-all",
                  active === tab.key
                    ? "border-brand-gold bg-brand-gold text-[#17091F]"
                    : "border-white/15 bg-white/[0.03] text-ink-secondary hover:border-white/35 hover:text-white"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <Button asChild variant="secondary" size="lg">
            <Link href="/events">
              Explore Complete Event Directory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
