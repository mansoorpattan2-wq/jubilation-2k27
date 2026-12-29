"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, Cpu, Music, Trophy } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

const dimensions = [
  {
    index: "01",
    title: "TECHNOLOGY",
    subtitle: "15 Department Competitions",
    description:
      "Civil, EEE, Mechanical, ECE, and CSE/IT/ET/MCA unite for coding, circuit design, project expos, and technical quizzing.",
    accent: "text-brand-gold",
    border: "border-brand-purple/40",
    Icon: Cpu,
  },
  {
    index: "02",
    title: "CULTURE",
    subtitle: "8–9 January 2027",
    description:
      "Two vibrant daytime showcases celebrating campus creativity, music, stagecraft, and student expression.",
    accent: "text-brand-orange",
    border: "border-brand-orange/40",
    Icon: Music,
  },
  {
    index: "03",
    title: "SPORTS",
    subtitle: "6–7 January 2027",
    description:
      "Inter-collegiate Boys and Girls tournaments across Kabaddi, Volleyball, Cricket, Throwball, and Tennikoit.",
    accent: "text-brand-gold",
    border: "border-brand-gold/40",
    Icon: Trophy,
  },
];

export function IntroSection() {
  return (
    <section className="relative overflow-hidden border-t border-white/10 bg-bg-primary py-24 lg:py-32">
      <div className="container-festival">
        {/* Official poster deadline highlight */}
        <div className="mb-14 flex flex-col gap-3 rounded-2xl border border-brand-orange/35 bg-brand-orange/[0.08] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" />
            <div className="text-sm">
              <span className="font-display font-bold uppercase tracking-[0.12em] text-brand-gold">
                Sports Notice &mdash; Registrations Closed:
              </span>{" "}
              <span className="text-white/95">
                Inter-collegiate Sports registrations closed on <strong>28 December 2026</strong>.
              </span>
              <span className="ml-2 text-ink-secondary">
                Sports Contact: Mr. L. Krishna Reddy (P.D) &middot; +91 9949423671
              </span>
            </div>
          </div>
          <Link
            href="/events/cricket-boys"
            className="inline-flex shrink-0 items-center gap-1 font-display text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold hover:text-white"
          >
            Cricket Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="eyebrow">
              <span className="h-px w-8 bg-brand-gold" />
              The Festival
            </span>
            <h2 className="mt-5 font-heading text-4xl font-bold leading-[1.06] tracking-[-0.025em] text-white sm:text-5xl lg:text-[3.5rem]">
              Where engineering ambition meets creative spectacle.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-ink-secondary sm:text-lg">
              Hosted by{" "}
              <span className="font-medium text-white">
                {SITE_CONFIG.institution.name} ({SITE_CONFIG.institution.status})
              </span>{" "}
              in association with{" "}
              <span className="font-medium text-white">
                {SITE_CONFIG.associatedInstitution.name}
              </span>
              , JUBILATION 2K27 brings students from across institutions together
              to compete, collaborate, and celebrate at national scale.
            </p>
            <p className="mt-4 font-display text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
              {SITE_CONFIG.tagline}
            </p>
          </div>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {dimensions.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className={`group relative rounded-[20px] border bg-bg-secondary/45 p-8 transition-colors duration-300 hover:bg-bg-secondary/75 ${item.border}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-xs font-semibold tracking-[0.2em] text-ink-muted">
                  {item.index}
                </span>
                <item.Icon className={`h-5 w-5 ${item.accent}`} />
              </div>
              <h3 className="mt-10 font-display text-2xl font-bold tracking-[0.06em] text-white sm:text-3xl">
                {item.title}
              </h3>
              <p className="mt-2 font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ff9370]">
                {item.subtitle}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
