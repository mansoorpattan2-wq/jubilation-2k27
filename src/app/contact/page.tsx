import type { Metadata } from "next";
import { AlertCircle, Mail, MapPin, Phone, Trophy } from "lucide-react";
import { getCoordinators } from "@/features/events/repository";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Official contact numbers, email, campus address, convenors, sports contact, and department student coordinators for JUBILATION 2K27.",
};

export default function ContactPage() {
  const coordinators = getCoordinators();
  const convenors = coordinators.filter(
    (c) => c.roleType === "convenor" || c.roleType === "co_convenor"
  );
  const sportsContact = coordinators.filter((c) => c.roleType === "sports_contact");
  const students = coordinators.filter((c) => c.roleType === "student_coordinator");

  return (
    <div className="min-h-screen bg-bg-primary pb-24 pt-32 sm:pt-36">
      <div className="container-festival">
        <div className="max-w-3xl">
          <span className="eyebrow">
            <span className="h-px w-8 bg-brand-gold" />
            Official Contacts
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
            Reach the organizing desk.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
            All contact numbers and emails below are transcribed directly from the official JUBILATION 2K27 poster. Numbers with unusual digit lengths printed on the poster are transparently flagged for verification.
          </p>
        </div>

        {/* Core Info */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="rounded-[20px] border border-white/10 bg-[#1e0b2a]/80 p-6">
            <Mail className="h-5 w-5 text-brand-gold" />
            <h2 className="mt-4 font-display text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Festival Email
            </h2>
            <a
              href={`mailto:${SITE_CONFIG.institution.email}`}
              className="mt-2 block break-all font-heading text-lg font-bold text-white hover:text-brand-gold"
            >
              {SITE_CONFIG.institution.email}
            </a>
          </div>

          <div className="rounded-[20px] border border-white/10 bg-[#1e0b2a]/80 p-6">
            <Phone className="h-5 w-5 text-brand-orange" />
            <h2 className="mt-4 font-display text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Central Helplines
            </h2>
            <div className="mt-2 space-y-1">
              {SITE_CONFIG.institution.phones.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/\s+/g, "")}`}
                  className="block font-display text-base font-semibold text-white hover:text-brand-gold"
                >
                  {phone}
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-[20px] border border-white/10 bg-[#1e0b2a]/80 p-6">
            <MapPin className="h-5 w-5 text-brand-gold" />
            <h2 className="mt-4 font-display text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Campus Location
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {SITE_CONFIG.institution.address}
            </p>
          </div>
        </div>

        {/* Convenors + Sports */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="rounded-[22px] border border-white/10 bg-[#1e0b2a]/65 p-7">
            <h2 className="font-heading text-2xl font-bold text-white">
              Convenor &amp; Co-Convenors
            </h2>
            <ul className="mt-5 space-y-4">
              {convenors.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5 last:border-b-0 last:pb-0"
                >
                  <div>
                    <div className="font-heading text-base font-semibold text-white">
                      {c.fullName}
                    </div>
                    <div className="text-xs text-ink-muted">{c.designation}</div>
                  </div>
                  {c.phone && (
                    <a
                      href={`tel:${c.phone.replace(/\s+/g, "")}`}
                      className="font-display text-sm font-semibold text-brand-gold hover:text-white"
                    >
                      {c.phone}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-[22px] border border-brand-gold/25 bg-[#1e0b2a]/65 p-7">
            <div>
              <div className="flex items-center gap-2 text-brand-gold">
                <Trophy className="h-5 w-5" />
                <h2 className="font-heading text-2xl font-bold text-white">
                  Sports Enquiries
                </h2>
              </div>
              {sportsContact.map((s) => (
                <div key={s.id} className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-5">
                  <div className="font-heading text-lg font-bold text-white">
                    {s.fullName}
                  </div>
                  <div className="text-xs uppercase tracking-[0.16em] text-[#ff9370]">
                    {s.designation}
                  </div>
                  {s.phone && (
                    <a
                      href={`tel:${s.phone.replace(/\s+/g, "")}`}
                      className="mt-3 inline-block font-display text-lg font-bold text-brand-gold hover:text-white"
                    >
                      {s.phone}
                    </a>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs text-ink-secondary">
              Cricket Registration Last Date (per official poster):{" "}
              <strong className="text-white">
                {SITE_CONFIG.dates.cricketDeadlineDisplay}
              </strong>
            </p>
          </div>
        </div>

        {/* Student Coordinators */}
        <section className="mt-14">
          <h2 className="font-heading text-2xl font-bold text-white sm:text-3xl">
            Department Student Coordinators
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {students.map((student) => (
              <div
                key={student.id}
                className="rounded-2xl border border-white/10 bg-[#1e0b2a]/65 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ff9370]">
                    {student.departmentLabel}
                  </span>
                  {!student.phoneVerified && (
                    <span
                      title={student.notes ?? "Verify number"}
                      className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 font-display text-[9px] font-semibold uppercase tracking-[0.12em] text-amber-200"
                    >
                      <AlertCircle className="h-3 w-3" />
                      Verify No.
                    </span>
                  )}
                </div>
                <div className="mt-2 font-heading text-base font-bold text-white">
                  {student.fullName}
                </div>
                {student.phone && (
                  <a
                    href={`tel:${student.phone.replace(/\s+/g, "")}`}
                    className="mt-1 block font-display text-sm font-medium text-ink-secondary hover:text-brand-gold"
                  >
                    {student.phone}
                  </a>
                )}
                {student.notes && (
                  <p className="mt-2 text-[11px] text-amber-200/80">{student.notes}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
