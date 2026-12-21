import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Registration Confirmed",
  description: "Confirmation details for your JUBILATION 2K27 registration.",
};

export default async function RegistrationSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; event?: string; type?: string }>;
}) {
  const { ref, event, type } = await searchParams;

  return (
    <div className="flex min-h-screen items-center bg-bg-primary pb-24 pt-32">
      <div className="container-festival max-w-2xl">
        <div className="rounded-[26px] border border-emerald-400/30 bg-[#1e0b2a]/90 p-8 text-center sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <span className="mt-6 block font-display text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
            Registration Received
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            You&rsquo;re on the roster.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Save your unique registration reference below. Automated email and SMS confirmations are not active until configured by the organizers.
          </p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-bg-primary/80 p-6">
            <div className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
              Registration Reference
            </div>
            <div className="mt-2 font-display text-3xl font-bold tracking-[0.12em] text-brand-gold">
              {ref ?? "PENDING"}
            </div>
            {event && (
              <p className="mt-3 text-sm text-white/90">
                Competition: <strong>{event}</strong>
                {type ? ` (${type})` : ""}
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Button asChild variant="primary" size="md">
              <Link href="/register/status">
                Lookup Status
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="md">
              <Link href="/events">Explore More Events</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
