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
  MapPin,
  Trophy,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getEventBySlug, getFestivalEvents } from "@/features/events/repository";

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
    title: `${event.title} — ${event.departmentCode.replaceAll("_", "/")}`,
    description: event.shortDescription,
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const metaItems = [
    {
      label: "Event Date",
      value: event.eventDateLabel ?? "7–9 January 2027 (Exact day TBA)",
      Icon: Calendar,
    },
    {
      label: "Reporting Time",
      value: event.reportingTime ?? "Pending confirmation",
      Icon: Clock,
    },
    {
      label: "Venue",
      value: event.venue ?? "Pending confirmation",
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
          ? "Free"
          : event.feeStatus === "paid" && event.registrationFee !== null
            ? `₹${event.registrationFee}`
            : "Pending confirmation",
      Icon: Wallet,
    },
    {
      label: "Prize Information",
      value:
        event.prizeStatus === "confirmed" && event.prizeDetails
          ? event.prizeDetails
          : "Pending confirmation",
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

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          {/* Primary Column */}
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="gold">{event.departmentCode.replaceAll("_", " / ")}</Badge>
              <Badge tone="purple">{event.categoryName}</Badge>
              <Badge tone="default">
                {event.division === "boys"
                  ? "Boys Division"
                  : event.division === "girls"
                    ? "Girls Division"
                    : "Open Division"}
              </Badge>
              <Badge tone={event.registrationStatus === "open" ? "open" : "pending"}>
                {event.registrationStatus === "open" ? "Registration Open" : "Pending"}
              </Badge>
            </div>

            <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
              {event.title}
            </h1>
            {event.subtitle && (
              <p className="mt-2 font-display text-sm font-semibold uppercase tracking-[0.2em] text-[#ff9370]">
                {event.subtitle}
              </p>
            )}

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              {event.fullDescription ?? event.shortDescription}
            </p>

            {/* Quick Facts Grid */}
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

            {/* Rules & Guidelines */}
            <div className="mt-12 rounded-[22px] border border-white/10 bg-[#1e0b2a]/60 p-7 sm:p-8">
              <h2 className="font-heading text-2xl font-bold text-white">
                Rules &amp; Guidelines
              </h2>
              <p className="mt-2 text-xs text-ink-muted">
                Unconfirmed rules are transparently flagged and will be finalized by the organizing committee via the admin dashboard.
              </p>

              <ul className="mt-6 space-y-4">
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
                        {rule.isConfirmed ? "Verified from Official Poster" : "Pending Confirmation"}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Objectives & Eligibility */}
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                <h3 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                  Competition Objectives
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                  {event.objectives ?? "Pending organizer confirmation."}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                <h3 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                  Eligibility
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                  {event.eligibility ?? "College students (detailed eligibility pending confirmation)."}
                </p>
              </div>
            </div>
          </div>

          {/* Sticky Registration Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-[24px] border border-brand-gold/25 bg-[#1e0b2a]/90 p-7 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]">
              <span className="eyebrow">Registration</span>
              <h2 className="mt-3 font-heading text-2xl font-bold text-white">
                Compete in {event.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                {event.registrationDeadlineNote}
              </p>

              <div className="mt-6 space-y-3 border-y border-white/10 py-5 text-xs text-ink-secondary">
                <div className="flex items-start justify-between gap-4">
                  <span>Department</span>
                  <span className="text-right font-medium text-white">
                    {event.departmentName}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <span>Poster Source</span>
                  <span className="text-right text-white/85">
                    {event.posterSourceNote ?? "Official poster"}
                  </span>
                </div>
                {event.coordinatorNames && event.coordinatorNames.length > 0 && (
                  <div className="flex items-start justify-between gap-4">
                    <span className="inline-flex items-center gap-1">
                      <UserCheck className="h-3.5 w-3.5 text-brand-gold" />
                      Coordinator(s)
                    </span>
                    <span className="text-right text-white/85">
                      {event.coordinatorNames.join(", ")}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-3">
                <Button asChild size="lg" variant="primary" className="w-full">
                  <Link href={`/register?event=${event.slug}`}>
                    Register for This Event
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>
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
