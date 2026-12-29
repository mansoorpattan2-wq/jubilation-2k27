import * as React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { RegistrationForm } from "@/components/registration/RegistrationForm";
import { getFestivalEvents } from "@/features/events/repository";
import { isSupabaseAdminConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Register",
  description:
    "Register individually or as a team for JUBILATION 2K27 competitions at Narasaraopeta Engineering College (Autonomous).",
};

export const revalidate = 120;

export default async function RegisterPage() {
  const { events: allEvents } = await getFestivalEvents();
  // Cultural events are college-conducted showcases and Sports registrations closed on 28 Dec 2026.
  const events = allEvents.filter(
    (event) =>
      event.categorySlug !== "cultural" &&
      event.categorySlug !== "sports" &&
      event.registrationStatus === "open"
  );
  const backendConfigured = isSupabaseAdminConfigured();

  return (
    <div className="min-h-screen bg-bg-primary pb-24 pt-32 sm:pt-36">
      <div className="container-festival max-w-4xl">
        <div className="mb-10">
          <span className="eyebrow">
            <span className="h-px w-8 bg-brand-gold" />
            Participant Registration
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
            Lock in your spot.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ink-secondary">
            Complete the form below to submit an individual or team entry for JUBILATION 2K27. Already registered?{" "}
            <Link
              href="/register/status"
              className="font-medium text-brand-gold underline-offset-4 hover:underline"
            >
              Check your registration status
            </Link>
            .
          </p>
        </div>

        <React.Suspense
          fallback={
            <div className="rounded-2xl border border-white/10 p-12 text-center text-sm text-ink-secondary">
              Loading registration form...
            </div>
          }
        >
          <RegistrationForm
            events={events}
            backendConfigured={backendConfigured}
          />
        </React.Suspense>
      </div>
    </div>
  );
}
