import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getEventBySlug, getFestivalEvents } from "@/features/events/repository";
import { formatDepartmentCode } from "@/lib/utils/format-dept";

export async function generateStaticParams() {
  const { events } = await getFestivalEvents();
  return events.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Event Not Found" };
  return {
    title: `${event.title} — ${formatDepartmentCode(event.departmentCode, "/")}`,
    description: event.shortDescription,
  };
}

const fallbackImgByCat: Record<string, string> = {
  technical: "/images/cat-technical.jpg",
  cultural: "/images/cat-cultural.jpg",
  sports: "/images/cat-sports.jpg",
  management: "/images/cat-management.jpg",
  pharmacy: "/images/cat-pharmacy.jpg",
};

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const imgSrc = event.image || fallbackImgByCat[event.categorySlug] || "/images/cat-technical.jpg";

  const metaItems = [
    {
      label: "Event Date",
      value: event.eventDateLabel ?? "7 January 2027",
      Icon: Calendar,
    },
    {
      label: "Timings",
      value: event.reportingTime ?? "9:30 AM – 4:00 PM",
      Icon: Clock,
    },
    {
      label: "Venue",
      value: event.venue ?? "Registration desks of respective branches",
      Icon: MapPin,
    },
    {
      label: "Team Size",
      value: event.teamSizeLabel,
      Icon: Users,
    },
    {
      label: "Registration Fee",
      value:
        event.feeStatus === "free"
          ? "FREE — No Registration Fee"
          : event.feeStatus === "paid" && event.registrationFee !== null
            ? `₹${event.registrationFee}`
            : "Pending confirmation",
      Icon: Wallet,
    },
    {
      label: "Prizes",
      value: "Surprise Reveal at Venue!",
      Icon: Trophy,
    },
  ];

  return (
    <div className="min-h-screen bg-bg-primary pb-24 pt-32 sm:pt-36">
      <div className="container-festival">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink-secondary transition-colors hover:text-brand-gold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Link>

        {/* Cinematic Event Banner Image */}
        <div className="relative mt-6 h-[240px] w-full overflow-hidden rounded-[26px] border border-white/10 bg-[#14071c] sm:h-[320px]">
          <Image
            src={imgSrc}
            alt={event.title}
            fill
            priority
            sizes="(max-width: 1360px) 100vw, 1360px"
            className="object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#17091F] via-[#17091F]/55 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-9">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="gold">{formatDepartmentCode(event.departmentCode)}</Badge>
              {event.deptFestName && <Badge tone="orange">{event.deptFestName}</Badge>}
              {event.feeStatus === "free" && <Badge tone="open">No Registration Fee</Badge>}
            </div>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
              {event.title}
            </h1>
            {event.subtitle && (
              <p className="mt-1 font-display text-xs font-semibold uppercase tracking-[0.2em] text-[#ff9370] sm:text-sm">
                {event.subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          {/* Primary Column */}
          <div className="lg:col-span-8">
            <p className="max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              {event.fullDescription ?? event.shortDescription}
            </p>

            {/* Quick Facts Grid */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {metaItems.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-[#1e0b2a]/75 p-5"
                >
                  <div className="flex items-center gap-2 font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-gold">
                    <item.Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </div>
                  <p className="mt-2 text-sm font-medium text-white/95">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Surprise Prize Tease Banner */}
            <div className="mt-8 flex items-start gap-4 rounded-[22px] border border-brand-gold/35 bg-gradient-to-r from-[#260B38] via-[#85145F]/25 to-[#FF5B25]/15 p-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-gold/15 text-brand-gold">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
                  Prizes &mdash; A Surprise Awaits!
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-white/90">
                  {event.prizeDetails ??
                    "The real reward stays under wraps until the lights hit the stage! Exciting surprise prizes and merit certificates will be unveiled live at the venue. Bring your sharpest skills and claim your spotlight."}
                </p>
              </div>
            </div>

            {/* What You Do & How It Works */}
            {event.processSteps && event.processSteps.length > 0 && (
              <div className="mt-10 rounded-[22px] border border-white/10 bg-[#1e0b2a]/65 p-7 sm:p-8">
                <div className="flex items-center gap-2 text-brand-gold">
                  <Layers className="h-5 w-5" />
                  <h2 className="font-heading text-2xl font-bold text-white">
                    What Happens &amp; How It Works
                  </h2>
                </div>
                <ol className="mt-6 space-y-4">
                  {event.processSteps.map((step, i) => (
                    <li key={i} className="flex items-start gap-4">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand-gold/40 bg-brand-gold/10 font-display text-xs font-bold text-brand-gold">
                        0{i + 1}
                      </span>
                      <p className="pt-1 text-sm leading-relaxed text-white/90">
                        {step}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Rules & Guidelines */}
            <div className="mt-8 rounded-[22px] border border-white/10 bg-[#1e0b2a]/60 p-7 sm:p-8">
              <h2 className="font-heading text-2xl font-bold text-white">
                Rules &amp; Guidelines
              </h2>
              <ul className="mt-5 space-y-4">
                {event.rules.map((rule) => (
                  <li key={rule.id} className="flex items-start gap-3">
                    {rule.isConfirmed ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                    )}
                    <div>
                      <p className="text-sm leading-relaxed text-white/90">
                        {rule.ruleText}
                      </p>
                      <span className="mt-1 inline-block font-display text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                        {rule.isConfirmed ? "Verified from Official Poster" : "Final details announced soon"}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sticky Registration Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-[24px] border border-brand-gold/25 bg-[#1e0b2a]/90 p-7 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]">
              <span className="eyebrow">
                {event.feeStatus === "free" ? "Free Registration" : "Registration"}
              </span>
              <h2 className="mt-3 font-heading text-2xl font-bold text-white">
                Compete in {event.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                {event.registrationDeadlineNote}
              </p>

              <div className="mt-6 space-y-3 border-y border-white/10 py-5 text-xs text-ink-secondary">
                <div className="flex items-start justify-between gap-4">
                  <span>Department</span>
                  <span className="text-right font-medium text-white">
                    {event.departmentName}
                  </span>
                </div>
                {event.associationLabel && (
                  <div className="flex items-start justify-between gap-4">
                    <span>In Association</span>
                    <span className="text-right text-white/85">
                      {event.associationLabel}
                    </span>
                  </div>
                )}
                {event.facultyCoordinators && event.facultyCoordinators.length > 0 && (
                  <div className="flex items-start justify-between gap-4">
                    <span className="inline-flex items-center gap-1">
                      <UserCheck className="h-3.5 w-3.5 text-brand-gold" />
                      Faculty
                    </span>
                    <span className="text-right text-white/85">
                      {event.facultyCoordinators.join(", ")}
                    </span>
                  </div>
                )}
                {event.coordinatorNames && event.coordinatorNames.length > 0 && (
                  <div className="flex items-start justify-between gap-4">
                    <span>Students</span>
                    <span className="text-right text-white/85">
                      {event.coordinatorNames.join(", ")}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-3">
                {event.registrationStatus === "closed" ? (
                  <div className="rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-center font-display text-xs font-bold uppercase tracking-[0.16em] text-red-200">
                    Registrations Closed
                  </div>
                ) : (
                  <Button asChild size="lg" variant="primary" className="w-full">
                    <Link href={`/register?event=${event.slug}`}>
                      Register Now {event.feeStatus === "free" ? "— Free" : ""}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </Button>
                )}
                <Button asChild size="md" variant="secondary" className="w-full">
                  <Link href="/contact">Contact Coordinators</Link>
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
