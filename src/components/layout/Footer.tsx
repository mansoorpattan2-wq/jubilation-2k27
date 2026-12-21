import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { JubilationWordmark } from "@/components/brand/JubilationLogo";
import { SITE_CONFIG } from "@/config/site";

export function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-[#120619]">
      <div className="container-festival py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <JubilationWordmark />
            <p className="mt-5 max-w-md font-heading text-lg font-medium text-white/95">
              {SITE_CONFIG.tagline}
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-secondary">
              {SITE_CONFIG.subtitle}. Hosted by {SITE_CONFIG.institution.name} (
              {SITE_CONFIG.institution.status}) in association with{" "}
              {SITE_CONFIG.associatedInstitution.name}.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs">
              <span className="rounded-full border border-brand-gold/30 bg-brand-gold/10 px-3.5 py-1.5 font-display font-semibold uppercase tracking-[0.14em] text-brand-gold">
                Main Fest: {SITE_CONFIG.dates.mainDisplay}
              </span>
              <span className="rounded-full border border-brand-orange/30 bg-brand-orange/10 px-3.5 py-1.5 font-display font-semibold uppercase tracking-[0.14em] text-[#ff9370]">
                Sports: {SITE_CONFIG.dates.sportsDisplay}
              </span>
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                Navigation
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
                {SITE_CONFIG.navItems.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/register"
                    className="transition-colors hover:text-brand-orange"
                  >
                    Register Now
                  </Link>
                </li>
                <li>
                  <Link
                    href="/register/status"
                    className="transition-colors hover:text-white"
                  >
                    Registration Lookup
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                Official Contact
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-ink-secondary">
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                  <a
                    href={`mailto:${SITE_CONFIG.institution.email}`}
                    className="break-all transition-colors hover:text-white"
                  >
                    {SITE_CONFIG.institution.email}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                  <div className="space-y-1">
                    {SITE_CONFIG.institution.phones.map((phone) => (
                      <a
                        key={phone}
                        href={`tel:${phone.replace(/\s+/g, "")}`}
                        className="block transition-colors hover:text-white"
                      >
                        {phone}
                      </a>
                    ))}
                  </div>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange" />
                  <span className="leading-relaxed">
                    {SITE_CONFIG.institution.address}
                  </span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                Institutions
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-ink-secondary">
                <li>
                  <a
                    href={SITE_CONFIG.institution.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-white"
                  >
                    NEC Official Portal
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_CONFIG.associatedInstitution.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-white"
                  >
                    NIPS Official Portal
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
                <li className="pt-2">
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary transition-colors hover:text-brand-gold"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Organizer Dashboard
                  </Link>
                </li>
                <li className="pt-1 text-xs text-ink-muted">
                  Social: {SITE_CONFIG.institution.socialHandle} (official links pending confirmation)
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-8 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; 2027 {SITE_CONFIG.name} &mdash; {SITE_CONFIG.institution.name} (Autonomous).
          </p>
          <p>
            Verified initial event data sourced from the official festival poster. Unconfirmed details are marked pending.
          </p>
        </div>
      </div>
    </footer>
  );
}
