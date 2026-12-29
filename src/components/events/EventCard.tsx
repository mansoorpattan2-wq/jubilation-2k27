import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Calendar, Sparkles, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { FestivalEvent } from "@/types/festival";
import { cn } from "@/lib/utils/cn";
import { formatDepartmentCode } from "@/lib/utils/format-dept";

const statusMap = {
  open: { label: "Open", tone: "open" as const },
  closed: { label: "Closed", tone: "closed" as const },
  coming_soon: { label: "Soon", tone: "pending" as const },
  full: { label: "Full", tone: "closed" as const },
};

const categoryAccent: Record<FestivalEvent["categorySlug"], string> = {
  technical: "group-hover:border-brand-purple/70",
  cultural: "group-hover:border-brand-orange/70",
  sports: "group-hover:border-brand-gold/70",
  management: "group-hover:border-[#b82973]/70",
  pharmacy: "group-hover:border-[#ff7a3d]/70",
};

const fallbackImgByCat: Record<FestivalEvent["categorySlug"], string> = {
  technical: "/images/cat-technical.jpg",
  cultural: "/images/cat-cultural.jpg",
  sports: "/images/cat-sports.jpg",
  management: "/images/cat-management.jpg",
  pharmacy: "/images/cat-pharmacy.jpg",
};

export function EventCard({ event }: { event: FestivalEvent }) {
  const status = statusMap[event.registrationStatus];
  const imgSrc = event.image || fallbackImgByCat[event.categorySlug];

  return (
    <Link
      href={`/events/${event.slug}`}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#1e0b2a]/90 transition-all duration-300 hover:-translate-y-1 hover:bg-[#240d33] hover:shadow-[0_24px_50px_-24px_rgba(0,0,0,0.9)]",
        categoryAccent[event.categorySlug]
      )}
    >
      {/* Realistic dark-theme event visual */}
      <div className="relative h-44 w-full shrink-0 overflow-hidden bg-[#14071c]">
        <Image
          src={imgSrc}
          alt={event.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#1e0b2a] via-[#1e0b2a]/35 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute inset-x-4 top-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="gold">{formatDepartmentCode(event.departmentCode)}</Badge>
            {event.feeStatus === "free" && (
              <Badge tone="open">Free Entry</Badge>
            )}
          </div>
          <Badge tone={status.tone}>{status.label}</Badge>
        </div>
        {event.deptFestName && (
          <div className="absolute bottom-2.5 left-4 font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-gold/95">
            {event.deptFestName}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <h3 className="font-heading text-xl font-bold tracking-tight text-white transition-colors group-hover:text-brand-gold">
            {event.title}
          </h3>
          {event.subtitle && (
            <p className="mt-0.5 font-display text-[11px] uppercase tracking-[0.14em] text-[#ff9370]">
              {event.subtitle}
            </p>
          )}
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-secondary">
            {event.shortDescription}
          </p>
        </div>

        <div className="mt-5 space-y-2.5 border-t border-white/10 pt-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-brand-orange/90" />
              <span>{event.eventDateLabel ?? "7 Jan 2027"}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-brand-gold/80" />
              <span>
                {event.teamSizeConfirmed
                  ? `Max ${event.teamSizeMax}`
                  : "Team TBA"}
              </span>
            </span>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <span className="inline-flex items-center gap-1 font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ffcf66]">
              <Sparkles className="h-3 w-3" />
              Surprise Prizes
            </span>
            <span className="inline-flex items-center gap-1 font-display text-xs font-semibold uppercase tracking-[0.14em] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-brand-gold">
              Explore
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
