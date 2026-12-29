import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Award, CheckCircle2, FileText, MapPin, Phone } from "lucide-react";
import { CampusGallery } from "@/components/about/CampusGallery";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "About JUBILATION 2K27, Narasaraopeta Engineering College (Autonomous), NIPS (Autonomous), accreditations, and official festival poster source of truth.",
};

const nipsHighlights = [
  { label: "NAAC A+", detail: "Cycle-1 Accredited" },
  { label: "ISO 9001:2015", detail: "Certified Institution" },
  { label: "PCI Approved", detail: "New Delhi" },
  { label: "JNTUK Affiliated", detail: "Permanent · Code: CD" },
  { label: "UGC Recognized", detail: "Section 2(f) & 12(B)" },
  { label: "ESTD: 2007", detail: "Autonomous Pharmacy College" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-bg-primary pb-24 pt-32 sm:pt-36">
      <div className="container-festival">
        <div className="max-w-3xl">
          <span className="eyebrow">
            <span className="h-px w-8 bg-brand-gold" />
            About JUBILATION 2K27
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
            {SITE_CONFIG.tagline}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-ink-secondary sm:text-lg">
            JUBILATION 2K27 is a National Level Technical, Cultural, Managix &amp; Inter-Collegiate Sports Fest organized by {SITE_CONFIG.institution.name} ({SITE_CONFIG.institution.status}) in association with {SITE_CONFIG.associatedInstitution.name}.
          </p>
        </div>

        {/* Four Campus Photos — First Section on About Page */}
        <CampusGallery />

        {/* NEC & NIPS Side by Side */}
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* NEC Card */}
          <div className="flex flex-col justify-between rounded-[22px] border border-white/10 bg-[#1e0b2a]/80 p-8">
            <div>
              <div className="mb-5 flex items-center gap-4">
                <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl bg-white p-2 shadow-md">
                  <Image
                    src="/logos/nec-logo.png"
                    alt="Narasaraopeta Engineering College Official Logo"
                    width={180}
                    height={120}
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white p-1.5 shadow-md">
                  <Image
                    src="/logos/nec-29-years.png"
                    alt="29 Years of Excellence"
                    width={100}
                    height={100}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
              <h2 className="font-heading text-2xl font-bold text-white">
                {SITE_CONFIG.institution.name} ({SITE_CONFIG.institution.status})
              </h2>
              <p className="mt-2 font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#ff9370]">
                {SITE_CONFIG.institution.milestone}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                {SITE_CONFIG.institution.affiliation}
              </p>
              <p className="mt-2 flex items-start gap-1.5 text-sm text-ink-muted">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange/80" />
                <span>{SITE_CONFIG.institution.address}</span>
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {SITE_CONFIG.institution.accreditations.map((a) => (
                <div
                  key={a.label}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                >
                  <div className="flex items-center gap-1.5 font-display text-xs font-bold text-white">
                    <Award className="h-3.5 w-3.5 shrink-0 text-brand-gold" />
                    {a.label}
                  </div>
                  <div className="mt-1 text-[11px] text-ink-muted">{a.detail}</div>
                </div>
              ))}
            </div>
          </div>

          {/* NIPS Card — Right beside NEC */}
          <div className="flex flex-col justify-between rounded-[22px] border border-white/10 bg-[#1e0b2a]/80 p-8">
            <div>
              <div className="mb-5 flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white p-2 shadow-md">
                  <Image
                    src="/logos/nips-logo.png"
                    alt="Narasaraopeta Institute of Pharmaceutical Sciences Official Logo"
                    width={100}
                    height={100}
                    className="h-full w-full object-contain"
                  />
                </div>
                <span className="rounded-full border border-brand-gold/35 bg-brand-gold/10 px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-gold">
                  Institutional Partner
                </span>
              </div>
              <h2 className="font-heading text-2xl font-bold text-white">
                {SITE_CONFIG.associatedInstitution.name} (Autonomous)
              </h2>
              <p className="mt-2 font-display text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold">
                {SITE_CONFIG.associatedInstitution.established} &middot; PHARMACORE-27
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                A premier autonomous pharmacy institution located on the Kotappakonda Road campus in Narasaraopet, dedicated to pharmaceutical education, research, and hands-on scientific innovation. NIPS co-hosts JUBILATION 2K27 with its flagship{" "}
                <strong className="text-white">PHARMACORE-27</strong> track spanning Quiz, Poster Presentation, and Innovative Hub.
              </p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-muted">
                {SITE_CONFIG.associatedInstitution.phones.map((phone) => (
                  <a
                    key={phone}
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                  >
                    <Phone className="h-3.5 w-3.5 text-brand-orange/80" />
                    {phone}
                  </a>
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {nipsHighlights.map((h) => (
                <div
                  key={h.label}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                >
                  <div className="flex items-center gap-1.5 font-display text-xs font-bold text-white">
                    <Award className="h-3.5 w-3.5 shrink-0 text-brand-gold" />
                    {h.label}
                  </div>
                  <div className="mt-1 text-[11px] text-ink-muted">{h.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Official Poster Guidelines — Below NEC & NIPS */}
        <section className="mt-8 rounded-[22px] border border-white/10 bg-[#1e0b2a]/80 p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-heading text-2xl font-bold text-white">
                Official Poster Guidelines
              </h2>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Summary of participation rules printed on the official JUBILATION 2K27 poster (subject to organizer confirmation prior to event launch):
              </p>
            </div>
          </div>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SITE_CONFIG.posterGuidelines.map((g) => (
              <li
                key={g.label}
                className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-4 text-sm"
              >
                <span className="inline-flex items-center gap-2 text-ink-secondary">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-gold" />
                  {g.label}
                </span>
                <span className="font-display text-lg font-bold text-white">
                  {g.value}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Official Poster Reference */}
        <section
          id="poster-reference"
          className="mt-14 rounded-[24px] border border-white/10 bg-[#14071c] p-6 sm:p-10"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="eyebrow">
                <FileText className="h-3.5 w-3.5" />
                Source of Truth
              </span>
              <h2 className="mt-2 font-heading text-2xl font-bold text-white sm:text-3xl">
                Official Festival Poster
              </h2>
            </div>
            <Button asChild size="sm" variant="secondary">
              <Link href="/register">Proceed to Registration</Link>
            </Button>
          </div>
          <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-black/40">
            <Image
              src="/images/jubilation-poster.jpg"
              alt="Official JUBILATION 2K27 poster issued by Narasaraopeta Engineering College and NIPS"
              width={1600}
              height={1080}
              className="h-auto w-full object-contain"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
