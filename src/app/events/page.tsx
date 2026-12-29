import * as React from "react";
import type { Metadata } from "next";
import { EventsDirectoryClient } from "@/components/events/EventsDirectoryClient";
import {
  getCategories,
  getDepartments,
  getFestivalEvents,
} from "@/features/events/repository";

export const metadata: Metadata = {
  title: "Explore Events",
  description:
    "Browse all 27 verified competitions across CIVIL, EEE, MECH, ECE, CSE/IT/ET/MCA, MBA, NIPS, and Inter-Collegiate Sports at JUBILATION 2K27.",
};

export const revalidate = 120;

export default async function EventsPage() {
  const { events, source } = await getFestivalEvents();
  const categories = getCategories();
  const departments = getDepartments();

  return (
    <div className="min-h-screen bg-bg-primary pb-24 pt-32 sm:pt-36">
      <div className="container-festival">
        <div className="mb-12 max-w-3xl">
          <span className="eyebrow">
            <span className="h-px w-8 bg-brand-gold" />
            Event Discovery
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
            Find your arena.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
            Every competition listed below is sourced directly from the official JUBILATION 2K27 festival poster. Rules, fees, venues, and prize amounts remain marked as pending until officially confirmed.
          </p>
          {source === "poster_seed" && (
            <p className="mt-3 inline-flex rounded-full border border-amber-400/30 bg-amber-500/10 px-3.5 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200">
              Source: Verified Poster Catalog (Connect Supabase for live admin updates)
            </p>
          )}
        </div>

        <React.Suspense
          fallback={
            <div className="rounded-2xl border border-white/10 p-12 text-center text-sm text-ink-secondary">
              Loading event directory...
            </div>
          }
        >
          <EventsDirectoryClient
            events={events}
            categories={categories}
            departments={departments}
          />
        </React.Suspense>
      </div>
    </div>
  );
}
