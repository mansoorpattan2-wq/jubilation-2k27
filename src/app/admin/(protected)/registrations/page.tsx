import { Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export default async function AdminRegistrationsPage() {
  const supabase = createAdminSupabaseClient();
  const { data: registrations } = supabase
    ? await supabase
        .from("registrations")
        .select(
          "id, reference_code, registration_type, team_name, lead_name, lead_email, lead_phone, college_name, status, created_at, events:event_id (title)"
        )
        .order("created_at", { ascending: false })
        .limit(200)
    : { data: [] };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Registrations &amp; Participants</span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white">
            Submitted Entries ({registrations?.length ?? 0})
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Protected organizer view. CSV exports are sanitized against spreadsheet formula injection and logged to audit_logs.
          </p>
        </div>
        <Button asChild variant="primary" size="sm">
          <a href="/api/admin/registrations/export">
            <Download className="h-4 w-4" />
            Export CSV
          </a>
        </Button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#1e0b2a]">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-white/10 text-[11px] font-display uppercase tracking-[0.16em] text-ink-muted">
            <tr>
              <th className="px-5 py-4">Reference</th>
              <th className="px-5 py-4">Event</th>
              <th className="px-5 py-4">Participant</th>
              <th className="px-5 py-4">College</th>
              <th className="px-5 py-4">Type</th>
              <th className="px-5 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {(registrations ?? []).length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-ink-muted">
                  No registrations recorded yet.
                </td>
              </tr>
            ) : (
              (registrations ?? []).map((reg) => {
                const ev = reg.events as unknown as { title: string } | null;
                return (
                  <tr key={reg.id} className="hover:bg-white/[0.03]">
                    <td className="px-5 py-4 font-display text-xs font-bold text-brand-gold">
                      {reg.reference_code}
                    </td>
                    <td className="px-5 py-4 text-white">{ev?.title ?? "—"}</td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-white">{reg.lead_name}</div>
                      <div className="text-xs text-ink-muted">{reg.lead_email}</div>
                    </td>
                    <td className="px-5 py-4 text-ink-secondary">{reg.college_name}</td>
                    <td className="px-5 py-4 capitalize text-ink-secondary">
                      {reg.registration_type}
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone={reg.status === "verified" ? "open" : "gold"}>
                        {reg.status}
                      </Badge>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
