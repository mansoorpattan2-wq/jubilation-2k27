import Link from "next/link";
import { ArrowUpRight, Clock, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { FestivalEvent } from "@/types/festival";
import { cn } from "@/lib/utils/cn";

const statusMap = {
  open: { label: "Registration Open", tone: "open" as const },
  closed: { label: "Closed", tone: "closed" as const },
  coming_soon: { label: "Opening Soon", tone: "pending" as const },
  full: { label: "Slots Full", tone: "closed" as const },
};

const categoryAccent: Record<FestivalEvent["categorySlug"], string> = {
  technical: "group-hover:border-brand-purple/70",
  cultural: "group-hover:border-brand-orange/70",
  sports: "group-hover:border-brand-gold/70",
  management: "group-hover:border-[#b82973]/70",
  pharmacy: "group-hover:border-[#ff7a3d]/70",
};

export function EventCard({ event }: { event: FestivalEvent }) {
  const status = statusMap[event.registrationStatus];

  return (
    <Link
      href={`/events/${event.slug}`}
      className={cn(
        "group relative flex h-full flex-col justify-between overflow-hidden rounded-[18px] border border-white/10 bg-[#1e0b2a]/85 p-6 transition-all duration-400 hover:-translate-y-1 hover:bg-[#240d33] hover:shadow-[0_24px_50px_-24px_rgba(0,0,0,0.85)]",
        categoryAccent[event.categorySlug]
      )}
    >
      {/* Subtle top-edge accent shimmer on hover */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-gold/60 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        aria-hidden="true"
      />

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="gold">{event.departmentCode.replaceAll("_", " / ")}</Badge>
            <Badge tone="default">{event.categoryName}</Badge>
          </div>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>

        <div className="mt-5">
          <h3 className="font-heading text-xl font-bold tracking-tight text-white transition-colors group-hover:text-brand-gold">
            {event.title}
          </h3>
          {event.subtitle && (
            <p className="mt-1 font-display text-xs uppercase tracking-[0.14em] text-[#ff9370]">
              {event.subtitle}
            </p>
          )}
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-secondary">
            {event.shortDescription}
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between gap-3 text-xs text-ink-secondary">
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-brand-gold/80" />
            <span className="line-clamp-1">
              {event.teamSizeConfirmed
                ? event.teamSizeLabel
                : "Team rule pending confirmation"}
            </span>
          </span>
        </div>

        {event.registrationDeadline && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#ff9c7a]">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span>{event.registrationDeadlineNote}</span>
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <span className="font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            {event.division === "boys"
              ? "Boys Division"
              : event.division === "girls"
                ? "Girls Division"
                : "Open Division"}
          </span>
          <span className="inline-flex items-center gap-1 font-display text-xs font-semibold uppercase tracking-[0.14em] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-brand-gold">
            View Details
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
