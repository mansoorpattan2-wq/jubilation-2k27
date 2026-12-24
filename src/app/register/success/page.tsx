import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, MailCheck, MailWarning } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Registration Confirmed",
  description: "Confirmation details for your JUBILATION 2K27 registration.",
};

export default async function RegistrationSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{
    ref?: string;
    event?: string;
    type?: string;
    emailStatus?: string;
  }>;
}) {
  const { ref, event, type, emailStatus } = await searchParams;
  const emailSent = emailStatus === "sent";

  return (
    <div className="flex min-h-screen items-center bg-bg-primary pb-24 pt-32">
      <div className="container-festival max-w-2xl">
        <div className="rounded-[26px] border border-emerald-400/30 bg-[#1e0b2a]/90 p-8 text-center sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <span className="mt-6 block font-display text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
            Registration Confirmed
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
            You&rsquo;re on the roster.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Save your unique registration reference below. You can check your entry status anytime on the lookup page.
          </p>

          <div className="mt-8 rounded-2xl border border-white/10 bg-[#14071c] p-6">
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

          {/* Honest Email Confirmation Status */}
          <div
            className={
              emailSent
                ? "mt-5 flex items-center justify-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
                : "mt-5 flex items-center justify-center gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-100"
            }
          >
            {emailSent ? (
              <>
                <MailCheck className="h-4 w-4 shrink-0 text-emerald-300" />
                <span>
                  A confirmation email has been sent to your registered email address (check spam/promotions if not visible).
                </span>
              </>
            ) : (
              <>
                <MailWarning className="h-4 w-4 shrink-0 text-brand-gold" />
                <span>
                  Your registration is safely saved! Automated confirmation email could not be delivered right now &mdash; save your reference code above and organizers can resend it.
                </span>
              </>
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
