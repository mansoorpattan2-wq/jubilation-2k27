import { Award, Phone, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import type { CoordinatorRecord, SponsorRecord } from "@/types/festival";

export function InstitutionalSection({
  coordinators,
  associations,
}: {
  coordinators: CoordinatorRecord[];
  associations: SponsorRecord[];
}) {
  const convenors = coordinators.filter(
    (c) => c.roleType === "convenor" || c.roleType === "co_convenor"
  );
  const patrons = coordinators.filter(
    (c) =>
      c.roleType === "chief_patron" ||
      c.roleType === "patron" ||
      c.roleType === "co_patron"
  );

  return (
    <section className="relative border-t border-white/10 bg-[#14071c] py-24 lg:py-32">
      <div className="container-festival">
        <span className="eyebrow">
          <span className="h-px w-8 bg-brand-gold" />
          Institutional Identity
        </span>
        <h2 className="mt-4 max-w-3xl font-heading text-4xl font-bold tracking-[-0.025em] text-white sm:text-5xl">
          Anchored by academic excellence and national recognition.
        </h2>

        {/* NEC + NIPS cards with clearly identified official logo placeholders */}
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <div className="rounded-[22px] border border-white/10 bg-[#1e0b2a]/75 p-7 sm:p-9">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-20 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-dashed border-brand-gold/40 bg-white/[0.03] px-2 text-center">
                <span className="font-display text-xs font-bold tracking-wider text-brand-gold">
                  NEC
                </span>
                <span className="mt-1 text-[9px] leading-tight text-ink-muted">
                  Official Logo Slot
                </span>
              </div>
              <div>
                <h3 className="font-heading text-2xl font-bold text-white">
                  {SITE_CONFIG.institution.name}
                </h3>
                <p className="mt-1 font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#ff9370]">
                  {SITE_CONFIG.institution.status} &middot; {SITE_CONFIG.institution.milestone}
                </p>
              </div>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-ink-secondary">
              {SITE_CONFIG.institution.affiliation}
            </p>
            <p className="mt-2 text-xs text-ink-muted">
              {SITE_CONFIG.institution.address}
            </p>

            {/* Verified Accreditations */}
            <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {SITE_CONFIG.institution.accreditations.map((acc) => (
                <div
                  key={acc.label}
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5"
                >
                  <div className="flex items-center gap-1.5 font-display text-xs font-bold text-white">
                    <Award className="h-3.5 w-3.5 shrink-0 text-brand-gold" />
                    <span>{acc.label}</span>
                  </div>
                  <div className="mt-1 text-[10px] leading-tight text-ink-muted">
                    {acc.detail}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-[22px] border border-white/10 bg-[#1e0b2a]/75 p-7 sm:p-9">
            <div>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-20 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-dashed border-brand-orange/40 bg-white/[0.03] px-2 text-center">
                  <span className="font-display text-xs font-bold tracking-wider text-brand-orange">
                    NIPS
                  </span>
                  <span className="mt-1 text-[9px] leading-tight text-ink-muted">
                    Official Logo Slot
                  </span>
                </div>
                <div>
                  <h3 className="font-heading text-2xl font-bold text-white">
                    {SITE_CONFIG.associatedInstitution.name}
                  </h3>
                  <p className="mt-1 font-display text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold">
                    Institutional Association &middot; {SITE_CONFIG.associatedInstitution.established}
                  </p>
                </div>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-ink-secondary">
                Co-hosting the Pharmacy category competitions — Quiz, Poster Presentation, and Innovative Hub — as part of JUBILATION 2K27.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-ink-secondary">
                {SITE_CONFIG.associatedInstitution.phones.map((p) => (
                  <a key={p} href={`tel:${p.replace(/\s+/g, "")}`} className="inline-flex items-center gap-1.5 hover:text-white">
                    <Phone className="h-3.5 w-3.5 text-brand-orange" />
                    {p}
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-8 border-t border-white/10 pt-6">
              <div className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
                In Association With (Professional Societies on Poster)
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {associations.map((assoc) => (
                  <span
                    key={assoc.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 font-display text-[11px] font-semibold text-white/90"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-brand-gold/80" />
                    {assoc.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Convenor & Patrons summary */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="rounded-[20px] border border-white/10 bg-white/[0.02] p-6 lg:col-span-5">
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
              Convenor &amp; Co-Convenors
            </h3>
            <ul className="mt-4 space-y-3">
              {convenors.map((person) => (
                <li
                  key={person.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 last:border-b-0 last:pb-0"
                >
                  <div>
                    <div className="font-heading text-base font-semibold text-white">
                      {person.fullName}
                    </div>
                    <div className="text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                      {person.designation}
                    </div>
                  </div>
                  {person.phone && (
                    <a
                      href={`tel:${person.phone.replace(/\s+/g, "")}`}
                      className="font-display text-xs font-semibold text-[#ff9370] hover:text-white"
                    >
                      {person.phone}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[20px] border border-white/10 bg-white/[0.02] p-6 lg:col-span-7">
            <h3 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
              Patrons &amp; Co-Patrons
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {patrons.map((person) => (
                <div
                  key={person.id}
                  className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
                >
                  <div className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-[#ff9370]">
                    {person.departmentLabel}
                  </div>
                  <div className="mt-1.5 font-heading text-sm font-bold text-white">
                    {person.fullName}
                  </div>
                  <div className="mt-0.5 text-xs text-ink-muted">
                    {person.designation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
