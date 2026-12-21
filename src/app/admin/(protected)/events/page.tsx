import { Badge } from "@/components/ui/badge";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export default async function AdminEventsPage() {
  const supabase = createAdminSupabaseClient();
  const { data: events } = supabase
    ? await supabase
        .from("events")
        .select("id, title, slug, registration_status, team_size_max, team_size_confirmed, venue, fee_status, is_published, departments:department_id (short_name)")
        .order("title", { ascending: true })
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Event Management</span>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">
          Competitions ({events?.length ?? 0})
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Manage event statuses, venues, team-size rules, fees, and publish flags directly in Supabase.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#1e0b2a]">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-white/10 text-[11px] font-display uppercase tracking-[0.16em] text-ink-muted">
            <tr>
              <th className="px-5 py-4">Competition</th>
              <th className="px-5 py-4">Department</th>
              <th className="px-5 py-4">Team Max</th>
              <th className="px-5 py-4">Venue</th>
              <th className="px-5 py-4">Fee</th>
              <th className="px-5 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {(events ?? []).map((ev) => {
              const dep = ev.departments as unknown as { short_name: string } | null;
              return (
                <tr key={ev.id} className="hover:bg-white/[0.03]">
                  <td className="px-5 py-4 font-semibold text-white">
                    {ev.title}
                  </td>
                  <td className="px-5 py-4 text-ink-secondary">
                    {dep?.short_name ?? "—"}
                  </td>
                  <td className="px-5 py-4 text-ink-secondary">
                    {ev.team_size_max}{" "}
                    {!ev.team_size_confirmed && (
                      <span className="text-[10px] text-amber-300">(unconfirmed)</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-ink-secondary">
                    {ev.venue ?? "TBA"}
                  </td>
                  <td className="px-5 py-4 capitalize text-ink-secondary">
                    {ev.fee_status}
                  </td>
                  <td className="px-5 py-4">
                    <Badge tone={ev.registration_status === "open" ? "open" : "pending"}>
                      {ev.registration_status}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
