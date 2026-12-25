import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { FooterShowcase } from "@/components/layout/FooterShowcase";
import { SITE_CONFIG } from "@/config/site";

export function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-[#0e0415]">
      {/* Clean Navigation-Only Strip */}
      <div className="container-festival py-10 sm:py-12">
        <nav
          aria-label="Footer navigation"
          className="flex flex-col items-center justify-between gap-6 md:flex-row"
        >
          <h3 className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
            Navigation
          </h3>

          <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-sm text-ink-secondary">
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
                className="font-medium text-brand-orange transition-colors hover:text-brand-gold"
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
            <li>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-brand-gold"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Organizer Dashboard
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      {/* Monumental Animated JUBILATION 2K27 Highlight */}
      <FooterShowcase />

      {/* Minimal Bottom Bar */}
      <div className="border-t border-white/[0.07] bg-[#0a0310]">
        <div className="container-festival flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink-muted sm:flex-row">
          <p>&copy; 2027 {SITE_CONFIG.name}</p>
          <p>{SITE_CONFIG.institution.name} (Autonomous)</p>
        </div>
      </div>
    </footer>
  );
}
