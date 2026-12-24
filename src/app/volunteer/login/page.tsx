"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, QrCode } from "lucide-react";
import { JubilationWordmark } from "@/components/brand/JubilationLogo";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export default function VolunteerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        setError("Supabase authentication is not configured.");
        return;
      }
      const { error: authErr } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authErr) {
        setError(authErr.message);
        return;
      }
      router.push("/volunteer/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#120619] p-5">
      <div className="w-full max-w-md rounded-[24px] border border-white/15 bg-[#1e0b2a] p-7 sm:p-9">
        <div className="mb-6 flex justify-center">
          <JubilationWordmark />
        </div>
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold/35 bg-brand-gold/10 px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-gold">
            <QrCode className="h-3.5 w-3.5" />
            Student Coordinator Check-In
          </span>
          <h1 className="mt-3 font-heading text-2xl font-bold text-white">
            Student Coordinator Sign In
          </h1>
          <p className="mt-1.5 text-xs text-ink-secondary">
            Authorized student coordinator accounts only. Accounts are provisioned by festival administrators.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label htmlFor="vol-email" className="block font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
              Coordinator Email
            </label>
            <input
              id="vol-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-12 w-full rounded-xl border border-white/15 bg-[#120619] px-4 text-sm text-white focus:border-brand-gold focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="vol-password" className="block font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
              Password
            </label>
            <input
              id="vol-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 h-12 w-full rounded-xl border border-white/15 bg-[#120619] px-4 text-sm text-white focus:border-brand-gold focus:outline-none"
            />
          </div>
          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <QrCode className="h-4 w-4" />}
            Sign In to Scanner
          </Button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-ink-muted hover:text-white">
            &larr; Back to JUBILATION 2K27 Website
          </Link>
        </div>
      </div>
    </div>
  );
}
