import Image from "next/image";
import type { SponsorRecord } from "@/types/festival";

export function SponsorsSection({ sponsors }: { sponsors: SponsorRecord[] }) {
  return (
    <section className="relative border-t border-white/10 bg-bg-primary py-24 lg:py-28">
      <div className="container-festival">
        <div className="text-center">
          <span className="eyebrow justify-center">
            <span className="h-px w-8 bg-brand-gold" />
            Festival Partners
            <span className="h-px w-8 bg-brand-gold" />
          </span>
          <h2 className="mt-4 font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Supported by our sponsors.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-ink-secondary">
            Official partners featured on the JUBILATION 2K27 poster. No sponsor tiers have been assigned.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {sponsors.map((sponsor) => (
            <div
              key={sponsor.id}
              title={sponsor.subtitle ? `${sponsor.name} — ${sponsor.subtitle}` : sponsor.name}
              className="group flex min-h-[112px] flex-col items-center justify-center rounded-2xl border border-white/15 bg-white px-5 py-4 shadow-[0_12px_32px_-16px_rgba(0,0,0,0.65)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold"
            >
              {sponsor.logoUrl ? (
                <div className="relative flex h-14 w-full items-center justify-center">
                  <Image
                    src={sponsor.logoUrl}
                    alt={sponsor.name}
                    width={220}
                    height={80}
                    className="h-full max-h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              ) : (
                <span className="font-heading text-base font-bold tracking-tight text-[#17091F]">
                  {sponsor.name}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
