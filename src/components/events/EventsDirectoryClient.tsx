"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, Mic2, Music, Search, SlidersHorizontal, Sparkles, Theater, X } from "lucide-react";
import { EventCard } from "@/components/events/EventCard";
import type {
  CategoryRecord,
  DepartmentRecord,
  FestivalEvent,
} from "@/types/festival";
import { cn } from "@/lib/utils/cn";

export function EventsDirectoryClient({
  events,
  categories,
  departments,
}: {
  events: FestivalEvent[];
  categories: CategoryRecord[];
  departments: DepartmentRecord[];
}) {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") ?? "all";
  const initialDept = searchParams.get("department") ?? "all";
  const initialDiv = searchParams.get("division") ?? "all";

  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState(initialCat);
  const [department, setDepartment] = React.useState(initialDept);
  const [division, setDivision] = React.useState(initialDiv);
  const [sortBy, setSortBy] = React.useState<"default" | "title" | "department">("default");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = events.filter((event) => {
      if (category !== "all" && event.categorySlug !== category) return false;
      if (department !== "all" && event.departmentCode !== department) return false;
      if (division !== "all" && event.division !== division) return false;
      if (q) {
        const hay = `${event.title} ${event.subtitle ?? ""} ${event.departmentName} ${event.categoryName} ${event.shortDescription}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "title") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === "department") {
      return [...list].sort((a, b) =>
        a.departmentCode.localeCompare(b.departmentCode)
      );
    }
    return list;
  }, [events, query, category, department, division, sortBy]);

  const hasActiveFilters =
    query !== "" || category !== "all" || department !== "all" || division !== "all";

  function clearAll() {
    setQuery("");
    setCategory("all");
    setDepartment("all");
    setDivision("all");
    setSortBy("default");
  }

  return (
    <div className="space-y-8">
      {/* Search + Sort Bar */}
      <div className="rounded-[20px] border border-white/10 bg-[#1e0b2a]/85 p-5 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-gold/80" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search competitions, departments, or keywords..."
              aria-label="Search competitions"
              className="h-11 w-full rounded-full border border-white/15 bg-[#120619] pl-11 pr-4 text-sm text-white placeholder:text-ink-muted transition-colors focus:border-brand-gold focus:bg-[#17091F] focus:outline-none"
            />
          </div>

          <div className="relative lg:col-span-3">
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              aria-label="Filter by department"
              className="h-11 w-full appearance-none rounded-full border border-white/15 bg-[#120619] pl-4 pr-10 text-sm text-white transition-colors focus:border-brand-gold focus:bg-[#17091F] focus:outline-none"
            >
              <option value="all" className="bg-[#17091F] text-white">All Departments</option>
              {departments
                .filter((d) => d.code !== "CULTURAL")
                .map((d) => (
                  <option key={d.code} value={d.code} className="bg-[#17091F] text-white">
                    {d.shortName}
                  </option>
                ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
          </div>

          <div className="relative lg:col-span-2">
            <select
              value={division}
              onChange={(e) => setDivision(e.target.value)}
              aria-label="Filter by division"
              className="h-11 w-full appearance-none rounded-full border border-white/15 bg-[#120619] pl-4 pr-10 text-sm text-white transition-colors focus:border-brand-gold focus:bg-[#17091F] focus:outline-none"
            >
              <option value="all" className="bg-[#17091F] text-white">All Divisions</option>
              <option value="open" className="bg-[#17091F] text-white">Open</option>
              <option value="boys" className="bg-[#17091F] text-white">Boys</option>
              <option value="girls" className="bg-[#17091F] text-white">Girls</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
          </div>

          <div className="relative lg:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort competitions"
              className="h-11 w-full appearance-none rounded-full border border-white/15 bg-[#120619] pl-4 pr-10 text-sm text-white transition-colors focus:border-brand-gold focus:bg-[#17091F] focus:outline-none"
            >
              <option value="default" className="bg-[#17091F] text-white">Sort: Poster Order</option>
              <option value="title" className="bg-[#17091F] text-white">Sort: A–Z</option>
              <option value="department" className="bg-[#17091F] text-white">Sort: Department</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={cn(
                "rounded-full border px-4 py-1.5 font-display text-[11px] font-semibold uppercase tracking-[0.14em] transition-all",
                category === "all"
                  ? "border-brand-gold bg-brand-gold text-[#17091F]"
                  : "border-white/15 bg-white/[0.03] text-ink-secondary hover:text-white"
              )}
            >
              All ({events.length})
            </button>
            {categories.map((cat) => {
              const count = events.filter((e) => e.categorySlug === cat.slug).length;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setCategory(cat.slug)}
                  className={cn(
                    "rounded-full border px-4 py-1.5 font-display text-[11px] font-semibold uppercase tracking-[0.14em] transition-all",
                    category === cat.slug
                      ? "border-brand-gold bg-brand-gold text-[#17091F]"
                      : "border-white/15 bg-white/[0.03] text-ink-secondary hover:text-white"
                  )}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#ff9370] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-ink-secondary">
        <span className="inline-flex items-center gap-2 font-display uppercase tracking-[0.16em]">
          <SlidersHorizontal className="h-3.5 w-3.5 text-brand-gold" />
          Showing <strong className="text-white">{filtered.length}</strong> of{" "}
          {events.length} competitions
        </span>
      </div>

      {filtered.length === 0 ? (
        category === "cultural" ? (
          <div className="space-y-6">
            <div className="rounded-[24px] border border-brand-orange/30 bg-gradient-to-br from-[#260B38] via-[#1e0b2a] to-[#17091F] p-7 sm:p-10">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full border border-brand-gold/40 bg-brand-gold/10 px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">
                  College-Only Showcase
                </span>
                <span className="rounded-full border border-brand-orange/40 bg-brand-orange/15 px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.18em] text-[#ff9370]">
                  No Registration Required
                </span>
              </div>
              <h3 className="mt-4 font-heading text-3xl font-bold text-white sm:text-4xl">
                Cultural Celebrations &amp; Stage Showcase
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
                Conducted exclusively by our college &mdash; not open to outsiders. There is{" "}
                <strong className="text-white">no registration for insiders or outsiders</strong>. Step up, cheer loud, and experience two vibrant days of talent and celebration on 8th &amp; 9th January 2027, wrapping up with a special surprise on Jan 9.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { title: "Singing", desc: "Solo & group vocal performances lighting up the main stage.", Icon: Mic2 },
                  { title: "Dancing", desc: "High-energy classical, folk, and contemporary dance showcases.", Icon: Sparkles },
                  { title: "Live Music", desc: "Instrumental jams and band sets curated by campus performers.", Icon: Music },
                  { title: "Stage Acts", desc: "Skits, cultural fashion & creative campus highlights.", Icon: Theater },
                ].map(({ title, desc, Icon }) => (
                  <div
                    key={title}
                    className="rounded-2xl border border-white/10 bg-[#17091F]/80 p-5"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-orange/15 text-brand-gold">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h4 className="mt-4 font-heading text-lg font-bold text-white">
                      {title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                      {desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-[22px] border border-white/10 bg-[#1e0b2a]/50 px-6 py-16 text-center">
            <h3 className="font-heading text-2xl font-bold text-white">
              No matching competitions yet
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm text-ink-secondary">
              Try adjusting your search or clearing the active filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="mt-6 rounded-full border border-brand-gold/50 px-6 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold hover:bg-brand-gold hover:text-[#17091F]"
              >
                View All Events
              </button>
            )}
          </div>
        )
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
