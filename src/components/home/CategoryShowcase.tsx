"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Briefcase,
  Cpu,
  FlaskConical,
  Music,
  Trophy,
} from "lucide-react";
import type { CategoryRecord } from "@/types/festival";

const iconBySlug = {
  technical: Cpu,
  cultural: Music,
  sports: Trophy,
  management: Briefcase,
  pharmacy: FlaskConical,
};

export function CategoryShowcase({ categories }: { categories: CategoryRecord[] }) {
  return (
    <section className="relative border-t border-white/10 bg-[#14071c] py-24 lg:py-32">
      <div className="container-festival">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">
              <span className="h-px w-8 bg-brand-gold" />
              Competition Arenas
            </span>
            <h2 className="mt-4 font-heading text-4xl font-bold tracking-[-0.025em] text-white sm:text-5xl">
              Five dimensions. One stage.
            </h2>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold transition-colors hover:text-white"
          >
            Browse All 27 Competitions
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-6">
          {categories.map((cat, idx) => {
            const Icon = iconBySlug[cat.slug];
            const isWide = idx < 2;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className={isWide ? "lg:col-span-3" : "lg:col-span-2"}
              >
                <Link
                  href={`/events?category=${cat.slug}`}
                  className="group relative flex h-[340px] flex-col justify-between overflow-hidden rounded-[22px] border border-white/10 bg-bg-secondary transition-all duration-500 hover:border-brand-gold/50 sm:h-[380px]"
                >
                  <Image
                    src={cat.image}
                    alt={`${cat.name} category abstract 3D artwork`}
                    fill
                    sizes={isWide ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 1024px) 100vw, 33vw"}
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#17091F] via-[#17091F]/55 to-[#17091F]/20 transition-opacity duration-500 group-hover:via-[#17091F]/45"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 flex items-center justify-between p-6">
                    <span
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#17091F]/65 backdrop-blur-md"
                      style={{ color: cat.accentColor === "#85145F" ? "#FFC928" : cat.accentColor }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-white/20 bg-[#17091F]/65 px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md">
                      {cat.highlightDates ?? "7–9 Jan 2027"}
                    </span>
                  </div>

                  <div className="relative z-10 p-6 sm:p-7">
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="font-heading text-3xl font-bold tracking-tight text-white">
                        {cat.name}
                      </h3>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-all duration-300 group-hover:border-brand-gold group-hover:bg-brand-gold group-hover:text-[#17091F]">
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
                    <p className="mt-2.5 line-clamp-2 max-w-md text-sm leading-relaxed text-ink-secondary">
                      {cat.description}
                    </p>
                    <p className="mt-4 font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-gold">
                      {cat.slug === "cultural"
                        ? "College Showcase · No Registration"
                        : cat.eventCount > 0
                          ? `${cat.eventCount} Verified Competitions`
                          : "Lineup Pending Confirmation"}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
