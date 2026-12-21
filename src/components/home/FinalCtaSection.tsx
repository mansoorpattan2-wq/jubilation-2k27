import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

export function FinalCtaSection() {
  return (
    <section className="relative overflow-hidden border-t border-white/10 bg-[#17091F] py-28 lg:py-36">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 h-[540px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(133,20,95,0.42)_0%,rgba(255,91,37,0.16)_45%,transparent_72%)] blur-3xl" />
        <div className="absolute inset-0 hairline-grid opacity-30" />
      </div>

      <div className="container-festival relative z-10 text-center">
        <span className="eyebrow justify-center">
          <span className="h-px w-8 bg-brand-gold" />
          {SITE_CONFIG.name} &middot; {SITE_CONFIG.dates.mainDisplay}
          <span className="h-px w-8 bg-brand-gold" />
        </span>

        <h2 className="mx-auto mt-6 max-w-4xl font-display text-[clamp(2.5rem,6.5vw,5.4rem)] font-bold leading-[0.98] tracking-[-0.035em] text-white">
          YOUR NEXT BIG MOMENT{" "}
          <span className="text-gradient-brand">STARTS HERE.</span>
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-base text-ink-secondary sm:text-lg">
          {SITE_CONFIG.tagline} Choose your arena across Technical, Cultural,
          Sports, Management, and Pharmacy competitions.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Button asChild size="lg" variant="primary">
            <Link href="/register">
              Register Now
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/events">
              Explore Events
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
