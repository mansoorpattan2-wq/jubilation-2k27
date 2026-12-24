import { Badge } from "@/components/ui/badge";
import {
  AssignVolunteerForm,
  ToggleVolunteerButton,
} from "@/components/dashboard/VolunteerManagerClient";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export default async function AdminVolunteersPage() {
  const supabase = createAdminSupabaseClient();

  let events: Array<{ id: string; title: string }> = [];
  let assignments: Array<{
    id: string;
    volunteerId: string;
    email: string;
    eventTitle: string;
    status: "active" | "inactive";
    scans: number;
  }> = [];

  if (supabase) {
    const [evRes, aRes, profRes, attRes] = await Promise.all([
      supabase.from("events").select("id, title").order("title", { ascending: true }),
      supabase.from("event_volunteers").select("id, volunteer_user_id, event_id, assignment_status"),
      supabase.from("profiles").select("id, email, full_name, role"),
      supabase.from("attendance_records").select("volunteer_user_id, event_id, status"),
    ]);

    events = (evRes.data ?? []).map((e) => ({ id: String(e.id), title: String(e.title) }));
    const evMap = new Map(events.map((e) => [e.id, e.title]));
    const profMap = new Map((profRes.data ?? []).map((p) => [String(p.id), String(p.email)]));

    const scanMap = new Map<string, number>();
    for (const a of attRes.data ?? []) {
      if (a.status === "present" && a.volunteer_user_id) {
        const key = `${a.volunteer_user_id}:${a.event_id}`;
        scanMap.set(key, (scanMap.get(key) ?? 0) + 1);
      }
    }

    assignments = (aRes.data ?? []).map((a) => ({
      id: String(a.id),
      volunteerId: String(a.volunteer_user_id),
      email: profMap.get(String(a.volunteer_user_id)) ?? "Unknown user",
      eventTitle: evMap.get(String(a.event_id)) ?? "Event",
      status: a.assignment_status as "active" | "inactive",
      scans: scanMap.get(`${a.volunteer_user_id}:${a.event_id}`) ?? 0,
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Student Coordinator Management</span>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">
          Event Coordinator Assignments ({assignments.length})
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          First create student coordinator accounts in Supabase Authentication &rarr; Users, then assign them to specific events below. Coordinators can only scan QR passes for events assigned to them.
        </p>
      </div>

      <AssignVolunteerForm events={events} />

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#1e0b2a]">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="border-b border-white/10 font-display text-[10px] uppercase tracking-[0.16em] text-ink-muted">
            <tr>
              <th className="px-5 py-3.5">Coordinator Email</th>
              <th className="px-5 py-3.5">Assigned Event</th>
              <th className="px-5 py-3.5">Scans Recorded</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {assignments.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-ink-muted">
                  No student coordinator assignments yet.
                </td>
              </tr>
            ) : (
              assignments.map((a) => (
                <tr key={a.id} className="hover:bg-white/[0.03]">
                  <td className="px-5 py-3.5 font-medium text-white">{a.email}</td>
                  <td className="px-5 py-3.5 text-ink-secondary">{a.eventTitle}</td>
                  <td className="px-5 py-3.5 tabular-nums font-bold text-brand-gold">{a.scans}</td>
                  <td className="px-5 py-3.5">
                    <Badge tone={a.status === "active" ? "open" : "closed"}>{a.status}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <ToggleVolunteerButton assignmentId={a.id} currentStatus={a.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
