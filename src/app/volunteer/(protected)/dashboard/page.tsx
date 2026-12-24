import Link from "next/link";
import { Calendar, QrCode, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getVerifiedVolunteer } from "@/lib/auth/require-volunteer";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export default async function VolunteerDashboardPage() {
  const { volunteer } = await getVerifiedVolunteer();
  const supabase = createAdminSupabaseClient();

  let eventCards: Array<{
    id: string;
    title: string;
    eventDate: string | null;
    venue: string | null;
    totalParticipants: number;
    checkedIn: number;
    remaining: number;
    percent: number;
  }> = [];

  if (volunteer && supabase && volunteer.assignedEventIds.length > 0) {
    const { data: events } = await supabase
      .from("events")
      .select("id, title, event_date, venue")
      .in("id", volunteer.assignedEventIds)
      .order("title", { ascending: true });

    const { data: regs } = await supabase
      .from("registrations")
      .select("id, event_id, registration_members (id)")
      .in("event_id", volunteer.assignedEventIds)
      .neq("status", "cancelled");

    const { data: attendance } = await supabase
      .from("attendance_records")
      .select("event_id, status")
      .in("event_id", volunteer.assignedEventIds)
      .eq("status", "present");

    const totalMap = new Map<string, number>();
    for (const r of regs ?? []) {
      const mCount = ((r.registration_members as Array<{ id: string }>) ?? []).length;
      totalMap.set(String(r.event_id), (totalMap.get(String(r.event_id)) ?? 0) + 1 + mCount);
    }

    const attMap = new Map<string, number>();
    for (const a of attendance ?? []) {
      attMap.set(String(a.event_id), (attMap.get(String(a.event_id)) ?? 0) + 1);
    }

    eventCards = (events ?? []).map((ev) => {
      const total = totalMap.get(String(ev.id)) ?? 0;
      const checked = attMap.get(String(ev.id)) ?? 0;
      const remaining = Math.max(0, total - checked);
      const percent = total > 0 ? Math.round((checked / total) * 100) : 0;
      return {
        id: String(ev.id),
        title: String(ev.title),
        eventDate: ev.event_date ? String(ev.event_date) : null,
        venue: ev.venue ? String(ev.venue) : null,
        totalParticipants: total,
        checkedIn: checked,
        remaining,
        percent,
      };
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Student Coordinator Dashboard</span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white">
            Welcome, {volunteer?.fullName}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Live attendance counts for your assigned events only.
          </p>
        </div>
        <Button asChild variant="primary" size="md">
          <Link href="/volunteer/scanner">
            <QrCode className="h-4 w-4" />
            Open QR Scanner
          </Link>
        </Button>
      </div>

      {eventCards.length === 0 ? (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-8 text-center text-sm text-amber-100">
          No events are currently assigned to your account. Ask a festival administrator to assign you to an event under <strong>/admin/volunteers</strong>.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {eventCards.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-col justify-between rounded-[22px] border border-white/10 bg-[#1e0b2a] p-6"
            >
              <div>
                <h2 className="font-heading text-xl font-bold text-white">
                  {ev.title}
                </h2>
                <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-brand-gold" />
                    {ev.eventDate ?? "Date TBA"}
                  </span>
                  <span>{ev.venue ?? "Venue TBA"}</span>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl border border-white/10 bg-[#14071c] p-3">
                    <div className="font-display text-xl font-bold tabular-nums text-white">
                      {ev.totalParticipants}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-ink-muted">
                      Registered
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3">
                    <div className="font-display text-xl font-bold tabular-nums text-emerald-300">
                      {ev.checkedIn}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-emerald-200/80">
                      Checked In
                    </div>
                  </div>
                  <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-3">
                    <div className="font-display text-xl font-bold tabular-nums text-brand-gold">
                      {ev.remaining}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-amber-200/80">
                      Remaining
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs text-ink-secondary">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-brand-gold" />
                      Attendance Progress
                    </span>
                    <span className="font-display font-bold text-white">{ev.percent}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-orange to-brand-gold transition-all"
                      style={{ width: `${ev.percent}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <Button asChild variant="secondary" size="md" className="w-full">
                  <Link href={`/volunteer/scanner?event=${ev.id}`}>
                    <QrCode className="h-4 w-4" />
                    Scan for {ev.title}
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
