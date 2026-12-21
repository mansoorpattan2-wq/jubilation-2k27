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
            Listed directly from the official JUBILATION 2K27 poster. No sponsorship tiers have been assigned. Official vector logos can be uploaded via the organizer dashboard.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {sponsors.map((sponsor) => (
            <div
              key={sponsor.id}
              className="flex min-h-[104px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-center transition-colors hover:border-brand-gold/35 hover:bg-white/[0.05]"
            >
              <span className="font-heading text-base font-bold tracking-tight text-white/95">
                {sponsor.name}
              </span>
              {sponsor.subtitle && (
                <span className="mt-1 text-[11px] text-ink-muted">
                  {sponsor.subtitle}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
