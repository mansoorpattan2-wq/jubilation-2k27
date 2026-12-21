"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LookupResult {
  reference_code: string;
  event_title: string;
  registration_type: string;
  team_name: string | null;
  status: string;
  submitted_at: string;
}

export default function RegistrationStatusPage() {
  const [referenceCode, setReferenceCode] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<LookupResult | null>(null);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/registrations/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ referenceCode, email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to find registration.");
        return;
      }
      setResult(json.registration);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg-primary pb-24 pt-32 sm:pt-36">
      <div className="container-festival max-w-xl">
        <span className="eyebrow">
          <span className="h-px w-8 bg-brand-gold" />
          Status Verification
        </span>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-white">
          Lookup your registration.
        </h1>
        <p className="mt-3 text-sm text-ink-secondary">
          Enter your unique reference code (e.g., <code className="text-brand-gold">JUB27-XXXXXX</code>) and the lead participant email used during registration.
        </p>

        <form
          onSubmit={handleLookup}
          className="mt-8 space-y-5 rounded-[22px] border border-white/10 bg-[#1e0b2a]/85 p-6 sm:p-8"
        >
          <div>
            <label htmlFor="ref" className="block font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink-secondary">
              Reference Code
            </label>
            <input
              id="ref"
              type="text"
              required
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value)}
              placeholder="JUB27-XXXXXX"
              className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-bg-primary px-4 font-display text-sm uppercase tracking-wider text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="email" className="block font-display text-xs font-semibold uppercase tracking-[0.16em] text-ink-secondary">
              Registered Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@college.edu"
              className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-bg-primary px-4 text-sm text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
            />
          </div>
          <Button type="submit" size="lg" variant="primary" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Check Status
          </Button>
        </form>

        {error && (
          <div role="alert" className="mt-6 flex items-start gap-3 rounded-2xl border border-red-400/35 bg-red-500/10 p-4 text-sm text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="mt-6 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-6">
            <div className="flex items-center gap-2 text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
              <span className="font-display text-xs font-bold uppercase tracking-[0.18em]">
                {result.status}
              </span>
            </div>
            <h2 className="mt-3 font-heading text-2xl font-bold text-white">
              {result.event_title}
            </h2>
            <p className="mt-1 font-display text-sm text-brand-gold">
              {result.reference_code}
            </p>
            <p className="mt-2 text-xs text-ink-secondary">
              Type: {result.registration_type}
              {result.team_name ? ` · Team: ${result.team_name}` : ""}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
