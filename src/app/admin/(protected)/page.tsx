import Link from "next/link";
import { CalendarClock, ClipboardList, Download, Sparkles, Users } from "lucide-react";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { Button } from "@/components/ui/button";

export default async function AdminOverviewPage() {
  const supabase = createAdminSupabaseClient();

  let eventCount = 0;
  let regCount = 0;
  let teamRegCount = 0;
  let scheduleCount = 0;

  if (supabase) {
    const [eventsRes, regsRes, teamsRes, schedRes] = await Promise.all([
      supabase.from("events").select("id", { count: "exact", head: true }),
      supabase.from("registrations").select("id", { count: "exact", head: true }),
      supabase
        .from("registrations")
        .select("id", { count: "exact", head: true })
        .eq("registration_type", "team"),
      supabase.from("event_schedules").select("id", { count: "exact", head: true }),
    ]);

    eventCount = eventsRes.count ?? 0;
    regCount = regsRes.count ?? 0;
    teamRegCount = teamsRes.count ?? 0;
    scheduleCount = schedRes.count ?? 0;
  }

  const metrics = [
    { label: "Total Events", value: eventCount, Icon: Sparkles },
    { label: "Registrations", value: regCount, Icon: ClipboardList },
    { label: "Team Entries", value: teamRegCount, Icon: Users },
    { label: "Schedule Blocks", value: scheduleCount, Icon: CalendarClock },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Overview</span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white">
            Festival Command Center
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Live database metrics from Supabase PostgreSQL (no mock statistics).
          </p>
        </div>
        <Button asChild variant="secondary" size="sm">
          <a href="/api/admin/registrations/export">
            <Download className="h-4 w-4" />
            Export Registrations CSV
          </a>
        </Button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-2xl border border-white/10 bg-[#1e0b2a] p-6"
          >
            <m.Icon className="h-5 w-5 text-brand-gold" />
            <div className="mt-4 font-display text-3xl font-bold tabular-nums text-white">
              {m.value}
            </div>
            <div className="mt-1 text-xs uppercase tracking-[0.16em] text-ink-muted">
              {m.label}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#1e0b2a] p-6">
          <h2 className="font-heading text-lg font-bold text-white">
            Quick Actions
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild variant="primary" size="sm">
              <Link href="/admin/events">Manage Events</Link>
            </Button>
            <Button asChild variant="secondary" size="sm">
              <Link href="/admin/registrations">View Registrations</Link>
            </Button>
            <Button asChild variant="secondary" size="sm">
              <Link href="/admin/schedule">Edit Schedule</Link>
            </Button>
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#1e0b2a] p-6">
          <h2 className="font-heading text-lg font-bold text-white">
            Pending Organizer Confirmations
          </h2>
          <ul className="mt-3 space-y-2 text-xs text-ink-secondary">
            <li>&bull; Exact hourly timings and hall allocations for all 27 competitions</li>
            <li>&bull; Registration fees, prize structures, and official rulebooks</li>
            <li>&bull; Team sizes for Sports (Cricket, Kabaddi, Volleyball, Throwball, Tennikoit)</li>
            <li>&bull; 4 printed student coordinator phone numbers with 9 or 11 digits</li>
            <li>&bull; Official vector logos for NEC, NIPS, societies, and sponsors</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
