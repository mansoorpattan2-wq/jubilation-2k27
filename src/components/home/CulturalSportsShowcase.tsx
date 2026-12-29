import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Music, Trophy, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

export function CulturalSportsShowcase() {
  return (
    <section className="relative border-t border-white/10 bg-bg-primary py-24 lg:py-32">
      <div className="container-festival">
        <div className="relative overflow-hidden rounded-[28px] border border-white/12 bg-bg-secondary">
          <div className="relative h-[320px] w-full sm:h-[420px] lg:h-[480px]">
            <Image
              src="/images/showcase-arena.jpg"
              alt="Cinematic architectural vision of the JUBILATION 2K27 open-air festival amphitheater"
              fill
              sizes="(max-width: 1360px) 100vw, 1360px"
              className="object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#17091F] via-[#17091F]/40 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 lg:p-14">
              <span className="eyebrow">
                <span className="h-px w-8 bg-brand-gold" />
                Culture &amp; Inter-Collegiate Sports
              </span>
              <h2 className="mt-4 max-w-2xl font-heading text-3xl font-bold leading-tight text-white sm:text-5xl">
                Beyond laboratories. Into the roar of the arena.
              </h2>
            </div>
          </div>

          <div className="grid gap-px bg-white/10 lg:grid-cols-3">
            <div className="bg-[#1b0a26] p-7 sm:p-9">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-brand-gold">
                  <Trophy className="h-5 w-5" />
                  <span className="font-display text-xs font-semibold uppercase tracking-[0.18em]">
                    Boys&rsquo; Sports &middot; 6–7 Jan
                  </span>
                </div>
                <span className="rounded-full border border-red-400/35 bg-red-500/10 px-2 py-0.5 font-display text-[9px] font-semibold uppercase tracking-[0.14em] text-red-200">
                  Reg. Closed
                </span>
              </div>
              <ul className="mt-5 space-y-2.5 font-heading text-xl font-semibold text-white">
                <li>Kabaddi</li>
                <li>Volleyball</li>
                <li className="flex flex-wrap items-baseline justify-between gap-2">
                  <span>Cricket</span>
                  <span className="rounded-full border border-red-400/35 bg-red-500/10 px-2.5 py-0.5 font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-red-200">
                    Reg. Closed
                  </span>
                </li>
              </ul>
              <Link
                href="/events?category=sports&division=boys"
                className="mt-6 inline-flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold hover:text-white"
              >
                Explore Boys&rsquo; Track
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="bg-[#1b0a26] p-7 sm:p-9">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-[#ff9370]">
                  <Users className="h-5 w-5" />
                  <span className="font-display text-xs font-semibold uppercase tracking-[0.18em]">
                    Girls&rsquo; Sports &middot; 6–7 Jan
                  </span>
                </div>
                <span className="rounded-full border border-red-400/35 bg-red-500/10 px-2 py-0.5 font-display text-[9px] font-semibold uppercase tracking-[0.14em] text-red-200">
                  Reg. Closed
                </span>
              </div>
              <ul className="mt-5 space-y-2.5 font-heading text-xl font-semibold text-white">
                <li>Kabaddi</li>
                <li>Throwball</li>
                <li>Tennikoit</li>
              </ul>
              <Link
                href="/events?category=sports&division=girls"
                className="mt-6 inline-flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#ff9370] hover:text-white"
              >
                Explore Girls&rsquo; Track
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="bg-[#1b0a26] p-7 sm:p-9">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-brand-gold">
                  <Music className="h-5 w-5" />
                  <span className="font-display text-xs font-semibold uppercase tracking-[0.18em]">
                    Cultural Showcase &middot; 8–9 Jan
                  </span>
                </div>
                <span className="rounded-full border border-brand-orange/35 bg-brand-orange/10 px-2.5 py-0.5 font-display text-[9px] font-semibold uppercase tracking-[0.14em] text-[#ff9370]">
                  Showcase Only
                </span>
              </div>
              <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 font-heading text-lg font-semibold text-white">
                <li>Singing</li>
                <li>Dancing</li>
                <li>Live Music</li>
                <li>Celebrity Guests</li>
              </ul>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  { src: "/images/culturals/singing-1.jpg", alt: "Singing highlight" },
                  { src: "/images/culturals/dance-1.jpg", alt: "Dance performance" },
                  { src: "/images/culturals/guest-spotlight-1.jpg", alt: "Celebrity guest highlight" },
                ].map((thumb) => (
                  <div
                    key={thumb.src}
                    className="relative h-14 overflow-hidden rounded-lg border border-white/15 bg-[#14071c]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumb.src}
                      alt={thumb.alt}
                      loading="eager"
                      style={{ objectPosition: "50% 20%" }}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ink-secondary">
                Conducted by our college during the daytime &mdash; Singing, Dancing &amp; special Celebrity Guest highlights.
              </p>
              <div className="mt-5">
                <Button asChild size="sm" variant="secondary">
                  <Link href="/events?category=cultural">View Showcase Details</Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Poster team guidelines strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-[#14071c] px-7 py-5 sm:px-9">
            <span className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-gold">
              Poster Team Guidelines
            </span>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-secondary">
              {SITE_CONFIG.posterGuidelines.map((g) => (
                <span key={g.label}>
                  <strong className="text-white">{g.label}:</strong> {g.value}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
