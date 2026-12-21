"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock } from "lucide-react";
import { JubilationWordmark } from "@/components/brand/JubilationLogo";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        setError(
          "Supabase credentials are not configured in environment variables."
        );
        return;
      }

      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#120619] p-6">
      <div className="w-full max-w-md rounded-[24px] border border-white/15 bg-[#1e0b2a] p-8">
        <div className="mb-6 flex justify-center">
          <JubilationWordmark />
        </div>
        <div className="text-center">
          <h1 className="font-heading text-2xl font-bold text-white">
            Organizer Sign In
          </h1>
          <p className="mt-1.5 text-xs text-ink-secondary">
            Protected by Supabase Auth &amp; server-side role verification.
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-7 space-y-4">
          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div>
            <label htmlFor="admin-email" className="block font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-bg-primary px-4 text-sm text-white focus:border-brand-gold focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="block font-display text-xs font-semibold uppercase tracking-[0.14em] text-ink-secondary">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-white/15 bg-bg-primary px-4 text-sm text-white focus:border-brand-gold focus:outline-none"
            />
          </div>
          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Sign In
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
