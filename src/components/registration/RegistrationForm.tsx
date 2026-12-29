"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowUpRight,
  Info,
  Loader2,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  type RegistrationFormValues,
  type RegistrationInput,
  registrationSchema,
} from "@/lib/validations/registration";
import { formatDepartmentCode } from "@/lib/utils/format-dept";
import type { FestivalEvent } from "@/types/festival";

const YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "PG / MCA / MBA", "Pharm.D"];

export function RegistrationForm({
  events,
  backendConfigured,
}: {
  events: FestivalEvent[];
  backendConfigured: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultEventSlug = searchParams.get("event") ?? events[0]?.slug ?? "";

  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const form = useForm<RegistrationFormValues, unknown, RegistrationInput>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      eventSlug: defaultEventSlug,
      teamName: "",
      leadName: "",
      leadEmail: "",
      leadPhone: "",
      collegeName: "",
      departmentName: "",
      yearOfStudy: "",
      consentAccepted: false as unknown as true,
      members: [],
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "members",
  });

  const selectedSlug = form.watch("eventSlug");
  const selectedEvent = React.useMemo(
    () => events.find((e) => e.slug === selectedSlug) ?? null,
    [events, selectedSlug]
  );

  const maxAdditionalMembers = selectedEvent
    ? Math.max(0, selectedEvent.teamSizeMax - 1)
    : 0;

  React.useEffect(() => {
    if (fields.length > maxAdditionalMembers) {
      replace(fields.slice(0, maxAdditionalMembers));
    }
  }, [maxAdditionalMembers, fields, replace]);

  async function onSubmit(values: RegistrationInput) {
    if (submitting) return;
    setServerError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const payload = await response.json();

      if (!response.ok) {
        setServerError(payload.error || "Unable to complete registration.");
        return;
      }

      const params = new URLSearchParams({
        ref: payload.referenceCode,
        event: payload.eventTitle,
        type: payload.registrationType,
        emailStatus: payload.emailDeliveryStatus ?? "pending",
      });
      router.push(`/register/success?${params.toString()}`);
    } catch {
      setServerError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="space-y-8"
      aria-label="Participant registration form"
    >
      {!backendConfigured && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-5 text-sm text-amber-100"
        >
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-gold" />
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.16em] text-brand-gold">
              Supabase Backend Pending Configuration
            </p>
            <p className="mt-1 text-xs leading-relaxed text-amber-100/90">
              All client and server validation rules are active, but live database storage requires setting <code className="rounded bg-black/30 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="rounded bg-black/30 px-1.5 py-0.5">SUPABASE_SERVICE_ROLE_KEY</code> in <code className="rounded bg-black/30 px-1.5 py-0.5">.env.local</code>. Email/SMS confirmations remain disabled until a provider is configured.
            </p>
          </div>
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-red-400/40 bg-red-500/10 p-4 text-sm text-red-200"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          <span>{serverError}</span>
        </div>
      )}

      {/* Step 1: Event Selection */}
      <div className="rounded-[22px] border border-white/10 bg-[#1e0b2a]/80 p-6 sm:p-8">
        <h2 className="font-heading text-xl font-bold text-white">
          1. Select Competition
        </h2>
        <div className="mt-5">
          <label
            htmlFor="eventSlug"
            className="block font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink-secondary"
          >
            Event *
          </label>
          <select
            id="eventSlug"
            {...form.register("eventSlug")}
            className="mt-2 h-12 w-full rounded-xl border border-white/15 bg-bg-primary px-4 text-sm text-white focus:border-brand-gold focus:outline-none"
          >
            {events.map((ev) => (
              <option key={ev.slug} value={ev.slug}>
                {ev.title} — {formatDepartmentCode(ev.departmentCode, "/")} ({ev.categoryName})
              </option>
            ))}
          </select>
          {form.formState.errors.eventSlug && (
            <p className="mt-1.5 text-xs text-red-300" role="alert">
              {form.formState.errors.eventSlug.message}
            </p>
          )}
        </div>

        {selectedEvent && (
          <div className="mt-5 grid gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-xs sm:grid-cols-2">
            <div>
              <span className="font-display uppercase tracking-[0.16em] text-ink-muted">
                Team Size Guideline
              </span>
              <p className="mt-1 font-medium text-white">
                {selectedEvent.teamSizeLabel}
              </p>
            </div>
            <div>
              <span className="font-display uppercase tracking-[0.16em] text-ink-muted">
                Deadline / Status
              </span>
              <p className="mt-1 font-medium text-[#ff9370]">
                {selectedEvent.registrationDeadlineNote}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Step 2: Lead Participant Details */}
      <div className="rounded-[22px] border border-white/10 bg-[#1e0b2a]/80 p-6 sm:p-8">
        <h2 className="font-heading text-xl font-bold text-white">
          2. Participant Details
        </h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="leadName" className="block font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
              Full Name *
            </label>
            <input
              id="leadName"
              type="text"
              autoComplete="name"
              {...form.register("leadName")}
              placeholder="Enter full name"
              className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-bg-primary px-4 text-sm text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
            />
            {form.formState.errors.leadName && (
              <p className="mt-1.5 text-xs text-red-300" role="alert">
                {form.formState.errors.leadName.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="leadEmail" className="block font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
              Email Address *
            </label>
            <input
              id="leadEmail"
              type="email"
              autoComplete="email"
              {...form.register("leadEmail")}
              placeholder="name@college.edu"
              className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-bg-primary px-4 text-sm text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
            />
            {form.formState.errors.leadEmail && (
              <p className="mt-1.5 text-xs text-red-300" role="alert">
                {form.formState.errors.leadEmail.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="leadPhone" className="block font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
              Mobile Number (10 digits) *
            </label>
            <input
              id="leadPhone"
              type="tel"
              autoComplete="tel"
              {...form.register("leadPhone")}
              placeholder="9XXXXXXXXX"
              className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-bg-primary px-4 text-sm text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
            />
            {form.formState.errors.leadPhone && (
              <p className="mt-1.5 text-xs text-red-300" role="alert">
                {form.formState.errors.leadPhone.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="collegeName" className="block font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
              College Name *
            </label>
            <input
              id="collegeName"
              type="text"
              {...form.register("collegeName")}
              placeholder="Enter institution name"
              className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-bg-primary px-4 text-sm text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
            />
            {form.formState.errors.collegeName && (
              <p className="mt-1.5 text-xs text-red-300" role="alert">
                {form.formState.errors.collegeName.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="departmentName" className="block font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
              Department / Branch *
            </label>
            <input
              id="departmentName"
              type="text"
              {...form.register("departmentName")}
              placeholder="e.g., CSE, ECE, MBA, Pharm.D"
              className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-bg-primary px-4 text-sm text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
            />
            {form.formState.errors.departmentName && (
              <p className="mt-1.5 text-xs text-red-300" role="alert">
                {form.formState.errors.departmentName.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="yearOfStudy" className="block font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
              Year of Study *
            </label>
            <select
              id="yearOfStudy"
              {...form.register("yearOfStudy")}
              className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-bg-primary px-4 text-sm text-white focus:border-brand-gold focus:outline-none"
            >
              <option value="">Select year</option>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            {form.formState.errors.yearOfStudy && (
              <p className="mt-1.5 text-xs text-red-300" role="alert">
                {form.formState.errors.yearOfStudy.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Step 3: Team Members (Dynamic based on verified max team size) */}
      {maxAdditionalMembers > 0 && (
        <div className="rounded-[22px] border border-white/10 bg-[#1e0b2a]/80 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-white">
                <Users className="h-5 w-5 text-brand-gold" />
                3. Team Details (Optional)
              </h2>
              <p className="mt-1 text-xs text-ink-secondary">
                Add up to {maxAdditionalMembers} additional team member(s) for {selectedEvent?.title}.
              </p>
            </div>
            {fields.length < maxAdditionalMembers && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() =>
                  append({
                    fullName: "",
                    email: "",
                    phone: "",
                    departmentName: "",
                    yearOfStudy: "",
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Member
              </Button>
            )}
          </div>

          {fields.length > 0 && (
            <div className="mt-6 space-y-5">
              <div>
                <label htmlFor="teamName" className="block font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
                  Team Name
                </label>
                <input
                  id="teamName"
                  type="text"
                  {...form.register("teamName")}
                  placeholder="Enter your team name"
                  className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-bg-primary px-4 text-sm text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
                />
              </div>

              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="rounded-xl border border-white/10 bg-bg-primary/50 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold">
                      Team Member {index + 2}
                    </span>
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="inline-flex items-center gap-1 text-xs text-red-300 hover:text-red-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <input
                        type="text"
                        placeholder="Member full name *"
                        {...form.register(`members.${index}.fullName`)}
                        className="h-10 w-full rounded-lg border border-white/15 bg-bg-primary px-3 text-sm text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
                      />
                      {form.formState.errors.members?.[index]?.fullName && (
                        <p className="mt-1 text-xs text-red-300" role="alert">
                          {form.formState.errors.members[index]?.fullName?.message}
                        </p>
                      )}
                    </div>
                    <input
                      type="email"
                      placeholder="Email (optional)"
                      {...form.register(`members.${index}.email`)}
                      className="h-10 w-full rounded-lg border border-white/15 bg-bg-primary px-3 text-sm text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
                    />
                    <input
                      type="tel"
                      placeholder="10-digit mobile (optional)"
                      {...form.register(`members.${index}.phone`)}
                      className="h-10 w-full rounded-lg border border-white/15 bg-bg-primary px-3 text-sm text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Department (optional)"
                      {...form.register(`members.${index}.departmentName`)}
                      className="h-10 w-full rounded-lg border border-white/15 bg-bg-primary px-3 text-sm text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Consent & Submit */}
      <div className="rounded-[22px] border border-white/10 bg-[#1e0b2a]/80 p-6 sm:p-8">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-secondary">
          <input
            type="checkbox"
            {...form.register("consentAccepted")}
            className="mt-1 h-4 w-4 shrink-0 rounded border-white/30 bg-bg-primary text-brand-orange focus:ring-brand-gold"
          />
          <span>
            I confirm that the details provided are accurate, I will bring a valid college ID card if required by organizers, and I understand that event rules, fees, timings, and venues marked pending will be finalized by JUBILATION 2K27 coordinators.
          </span>
        </label>
        {form.formState.errors.consentAccepted && (
          <p className="mt-2 text-xs text-red-300" role="alert">
            {form.formState.errors.consentAccepted.message}
          </p>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-ink-muted">
            No payment is collected on this form. Fee details remain pending organizer confirmation.
          </p>
          <Button type="submit" size="lg" variant="primary" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                Submit Registration
                <ArrowUpRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
