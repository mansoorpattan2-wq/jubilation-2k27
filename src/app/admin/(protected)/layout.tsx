import Link from "next/link";
import { Lock, ShieldAlert } from "lucide-react";
import { AdminShell } from "@/components/dashboard/AdminShell";
import { getVerifiedAdmin } from "@/lib/auth/require-admin";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { configured, admin } = await getVerifiedAdmin();

  // Fail closed when Supabase is not configured or session is missing/unauthorized.
  // Never expose organizer data without server-side verification.
  if (!configured) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#120619] p-6">
        <div className="w-full max-w-lg rounded-[24px] border border-amber-400/35 bg-[#1e0b2a] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-amber-400/40 bg-amber-500/10 text-brand-gold">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-heading text-2xl font-bold text-white">
            Organizer Dashboard Locked
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Supabase authentication and Row Level Security are required before organizer access can be granted. Configure <code className="rounded bg-black/40 px-1.5 py-0.5 text-brand-gold">NEXT_PUBLIC_SUPABASE_URL</code>, <code className="rounded bg-black/40 px-1.5 py-0.5 text-brand-gold">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and <code className="rounded bg-black/40 px-1.5 py-0.5 text-brand-gold">SUPABASE_SERVICE_ROLE_KEY</code> in <code className="rounded bg-black/40 px-1.5 py-0.5">.env.local</code>, then run <code className="rounded bg-black/40 px-1.5 py-0.5">supabase/migrations/001_initial_schema.sql</code>.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild variant="primary" size="md">
              <Link href="/">Return to Public Site</Link>
            </Button>
            <Button asChild variant="secondary" size="md">
              <Link href="/events">View Event Catalog</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#120619] p-6">
        <div className="w-full max-w-md rounded-[24px] border border-white/15 bg-[#1e0b2a] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-brand-purple/50 bg-brand-purple/20 text-brand-gold">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-5 font-heading text-2xl font-bold text-white">
            Authentication Required
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Sign in with an authorized organizer, admin, or super_admin Supabase account to access the JUBILATION 2K27 dashboard.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Button asChild variant="primary" size="md">
              <Link href="/admin/login">Sign In to Console</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/">Back to Public Website</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminShell adminEmail={admin.email} adminRole={admin.role}>
      {children}
    </AdminShell>
  );
}
