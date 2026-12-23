"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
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
        <div className="rounded-[22px] border border-white/10 bg-[#1e0b2a]/50 px-6 py-16 text-center">
          <h3 className="font-heading text-2xl font-bold text-white">
            No matching competitions yet
          </h3>
          <p className="mx-auto mt-3 max-w-md text-sm text-ink-secondary">
            {category === "cultural"
              ? "Cultural performances are scheduled for 8–9 January 2027 per the official poster. Individual event listings will appear here once confirmed by the organizers."
              : "Try adjusting your search or clearing the active filters."}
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
