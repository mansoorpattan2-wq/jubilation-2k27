import { SITE_CONFIG } from "@/config/site";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Website Settings &amp; Content</span>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">
          Configuration Summary
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Core identity, database tables (<code className="text-brand-gold">departments</code>, <code className="text-brand-gold">coordinators</code>, <code className="text-brand-gold">sponsors</code>, <code className="text-brand-gold">announcements</code>, <code className="text-brand-gold">site_settings</code>), and media bucket (<code className="text-brand-gold">festival-media</code>).
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#1e0b2a] p-6 text-sm">
          <h2 className="font-heading text-lg font-bold text-white">Festival Identity</h2>
          <dl className="mt-4 space-y-2.5 text-ink-secondary">
            <div><dt className="text-xs uppercase text-ink-muted">Name</dt><dd className="text-white">{SITE_CONFIG.name}</dd></div>
            <div><dt className="text-xs uppercase text-ink-muted">Main Dates</dt><dd className="text-white">{SITE_CONFIG.dates.mainVerbose}</dd></div>
            <div><dt className="text-xs uppercase text-ink-muted">Sports Dates</dt><dd className="text-white">{SITE_CONFIG.dates.sportsDisplay}</dd></div>
            <div><dt className="text-xs uppercase text-ink-muted">Timezone</dt><dd className="text-white">{SITE_CONFIG.dates.timezone}</dd></div>
            <div><dt className="text-xs uppercase text-ink-muted">Email</dt><dd className="text-white">{SITE_CONFIG.institution.email}</dd></div>
          </dl>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#1e0b2a] p-6 text-sm">
          <h2 className="font-heading text-lg font-bold text-white">Supabase Security</h2>
          <ul className="mt-4 space-y-2 text-xs text-ink-secondary">
            <li>&bull; Row Level Security enabled on all 13 tables</li>
            <li>&bull; Server-side RBAC check in <code className="text-brand-gold">src/lib/auth/require-admin.ts</code></li>
            <li>&bull; Service-role key isolated in <code className="text-brand-gold">src/lib/supabase/admin.ts</code></li>
            <li>&bull; Audit logging enabled on event updates &amp; CSV exports</li>
            <li>&bull; Storage uploads restricted to authenticated admins via <code className="text-brand-gold">festival-media</code> bucket</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
