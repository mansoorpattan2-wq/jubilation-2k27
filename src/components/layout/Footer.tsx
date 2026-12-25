import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { FooterShowcase } from "@/components/layout/FooterShowcase";
import { SITE_CONFIG } from "@/config/site";

export function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-[#0e0415]">
      {/* Monumental Live Animated JUBILATION 2K27 Highlight */}
      <FooterShowcase />

      {/* Minimal Bottom Bar */}
      <div className="border-t border-white/[0.07] bg-[#0a0310]">
        <div className="container-festival flex flex-col items-center justify-between gap-2 py-5 text-xs text-ink-muted sm:flex-row">
          <p>&copy; 2027 {SITE_CONFIG.name}</p>
          <div className="flex items-center gap-4">
            <span>{SITE_CONFIG.institution.name} (Autonomous)</span>
            <Link
              href="/admin"
              aria-label="Organizer Dashboard"
              title="Organizer Dashboard"
              className="inline-flex items-center text-ink-muted/70 transition-colors hover:text-brand-gold"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
