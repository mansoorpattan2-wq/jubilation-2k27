"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // Log minimal non-PII diagnostic only
    if (process.env.NODE_ENV !== "production") {
      console.error("Route error:", error.message);
    }
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-bg-primary px-5 py-28">
      <div className="w-full max-w-md rounded-[24px] border border-white/15 bg-[#1e0b2a]/90 p-8 text-center shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-orange/40 bg-brand-orange/15 text-brand-orange">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="mt-5 font-heading text-2xl font-bold text-white">
          Something went wrong
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
          A temporary hiccup interrupted this page. Your registrations and tickets are safe — please retry or head back home.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-5 py-2.5 font-display text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#ff7242]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center rounded-full border border-white/20 px-5 py-2.5 font-display text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:border-brand-gold hover:text-brand-gold"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
