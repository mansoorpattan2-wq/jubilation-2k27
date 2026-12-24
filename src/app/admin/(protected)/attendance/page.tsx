import Link from "next/link";
import { Download, QrCode, Shield, UserCheck, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AttendanceCorrectionButton } from "@/components/dashboard/AttendanceCorrectionButton";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const PAGE_SIZE = 50;

export default async function AdminAttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string; status?: string; q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const eventFilter = (params.event ?? "").trim();
  const statusFilter = (params.status ?? "all").trim();
  const queryText = (params.q ?? "").trim().toLowerCase();
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const supabase = createAdminSupabaseClient();
  let migrationReady = true;

  let events: Array<{ id: string; title: string }> = [];
  let totalRegistrations = 0;
  let totalParticipants = 0;
  let totalPresent = 0;
  let totalTicketsIssued = 0;
  let totalVolunteers = 0;
  let qrEmailSentCount = 0;
  let qrEmailFailedCount = 0;

  let eventAnalytics: Array<{
    id: string;
    title: string;
    registered: number;
    tickets: number;
    attended: number;
    remaining: number;
    percent: number;
    volunteers: number;
  }> = [];

  let teamSummaries: Array<{
    ref: string;
    teamName: string;
    eventTitle: string;
    total: number;
    attended: number;
    members: Array<{ name: string; status: string }>;
  }> = [];

  let participantRows: Array<{
    participantKey: string;
    name: string;
    role: string;
    ref: string;
    teamName: string | null;
    eventTitle: string;
    eventId: string;
    status: "present" | "not_attended" | "reverted_by_admin";
    checkedInAt: string | null;
    attendanceId: string | null;
    method: string | null;
  }> = [];

  if (supabase) {
    const [evRes, regRes, ticketRes, attRes, volRes, qrMailRes] = await Promise.all([
      supabase.from("events").select("id, title").order("title", { ascending: true }),
      supabase
        .from("registrations")
        .select("id, reference_code, event_id, registration_type, team_name, lead_name, status, registration_members (id, full_name)")
        .neq("status", "cancelled"),
      supabase.from("participant_qr_tickets").select("id, event_id, status"),
      supabase.from("attendance_records").select("id, event_id, registration_id, participant_key, status, checked_in_at, check_in_method"),
      supabase.from("event_volunteers").select("id, event_id, volunteer_user_id, assignment_status"),
      supabase.from("qr_email_deliveries").select("id, delivery_status"),
    ]);

    if (ticketRes.error || attRes.error || volRes.error) {
      migrationReady = false;
    }

    events = (evRes.data ?? []).map((e) => ({ id: String(e.id), title: String(e.title) }));
    const evTitleMap = new Map(events.map((e) => [e.id, e.title]));

    const regs = regRes.data ?? [];
    totalRegistrations = regs.length;

    const attByKey = new Map<
      string,
      { id: string; status: string; checkedInAt: string; method: string }
    >();
    const attCountByEvent = new Map<string, number>();

    for (const a of attRes.data ?? []) {
      const k = `${a.event_id}:${a.registration_id}:${a.participant_key}`;
      attByKey.set(k, {
        id: String(a.id),
        status: String(a.status),
        checkedInAt: String(a.checked_in_at),
        method: String(a.check_in_method),
      });
      if (a.status === "present") {
        attCountByEvent.set(String(a.event_id), (attCountByEvent.get(String(a.event_id)) ?? 0) + 1);
      }
    }

    const ticketsByEvent = new Map<string, number>();
    for (const t of ticketRes.data ?? []) {
      if (t.status === "active") {
        totalTicketsIssued += 1;
        ticketsByEvent.set(String(t.event_id), (ticketsByEvent.get(String(t.event_id)) ?? 0) + 1);
      }
    }

    const volIds = new Set<string>();
    const volByEvent = new Map<string, number>();
    for (const v of volRes.data ?? []) {
      if (v.assignment_status === "active") {
        volIds.add(String(v.volunteer_user_id));
        volByEvent.set(String(v.event_id), (volByEvent.get(String(v.event_id)) ?? 0) + 1);
      }
    }
    totalVolunteers = volIds.size;

    for (const qm of qrMailRes.data ?? []) {
      if (qm.delivery_status === "sent") qrEmailSentCount += 1;
      if (qm.delivery_status === "failed") qrEmailFailedCount += 1;
    }

    const regParticipantsByEvent = new Map<string, number>();

    for (const r of regs) {
      const evId = String(r.event_id);
      const evTitle = evTitleMap.get(evId) ?? "Event";
      const members = (r.registration_members as Array<{ id: string; full_name: string }>) ?? [];

      const entries = [
        { key: "lead", name: String(r.lead_name), role: "Lead" },
        ...members.map((m) => ({ key: String(m.id), name: String(m.full_name), role: "Member" })),
      ];

      regParticipantsByEvent.set(evId, (regParticipantsByEvent.get(evId) ?? 0) + entries.length);
      totalParticipants += entries.length;

      let teamAttended = 0;
      const memberStatuses: Array<{ name: string; status: string }> = [];

      for (const p of entries) {
        const att = attByKey.get(`${evId}:${r.id}:${p.key}`);
        const st: "present" | "not_attended" | "reverted_by_admin" =
          att?.status === "present"
            ? "present"
            : att?.status === "reverted_by_admin"
              ? "reverted_by_admin"
              : "not_attended";
        if (st === "present") {
          totalPresent += 1;
          teamAttended += 1;
        }
        memberStatuses.push({ name: p.name, status: st });

        participantRows.push({
          participantKey: `${r.id}:${p.key}`,
          name: p.name,
          role: p.role,
          ref: String(r.reference_code),
          teamName: r.team_name ? String(r.team_name) : null,
          eventTitle: evTitle,
          eventId: evId,
          status: st,
          checkedInAt: att?.checkedInAt ?? null,
          attendanceId: att?.id ?? null,
          method: att?.method ?? null,
        });
      }

      if (r.registration_type === "team" || members.length > 0) {
        teamSummaries.push({
          ref: String(r.reference_code),
          teamName: r.team_name ? String(r.team_name) : `${String(r.lead_name)}'s Team`,
          eventTitle: evTitle,
          total: entries.length,
          attended: teamAttended,
          members: memberStatuses,
        });
      }
    }

    eventAnalytics = events.map((ev) => {
      const reg = regParticipantsByEvent.get(ev.id) ?? 0;
      const att = attCountByEvent.get(ev.id) ?? 0;
      return {
        id: ev.id,
        title: ev.title,
        registered: reg,
        tickets: ticketsByEvent.get(ev.id) ?? 0,
        attended: att,
        remaining: Math.max(0, reg - att),
        percent: reg > 0 ? Math.round((att / reg) * 100) : 0,
        volunteers: volByEvent.get(ev.id) ?? 0,
      };
    });
  }

  const totalNotAttended = Math.max(0, totalParticipants - totalPresent);
  const overallPercent = totalParticipants > 0 ? Math.round((totalPresent / totalParticipants) * 100) : 0;

  const filteredRows = participantRows.filter((row) => {
    if (eventFilter && row.eventId !== eventFilter) return false;
    if (statusFilter === "present" && row.status !== "present") return false;
    if (statusFilter === "absent" && row.status === "present") return false;
    if (queryText) {
      const hay = `${row.name} ${row.ref} ${row.teamName ?? ""} ${row.eventTitle}`.toLowerCase();
      if (!hay.includes(queryText)) return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const pagedRows = filteredRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Attendance Command Center</span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white">
            Live Attendance &amp; Analytics
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Real database values only. Individual team member tracking with audited admin corrections.
          </p>
        </div>
        <Button asChild variant="primary" size="sm">
          <a href="/api/admin/attendance/export">
            <Download className="h-4 w-4" />
            Export Attendance CSV
          </a>
        </Button>
      </div>

      {!migrationReady && (
        <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-5 text-sm text-amber-100">
          Attendance tables are not installed yet. Run{" "}
          <code className="rounded bg-black/30 px-1.5 py-0.5">
            supabase/migrations/003_qr_attendance_volunteers.sql
          </code>{" "}
          in Supabase SQL Editor to activate QR tickets, volunteer assignments, and live check-ins.
        </div>
      )}

      {/* Global KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Registrations", value: totalRegistrations, Icon: Users },
          { label: "Eligible Participants", value: totalParticipants, Icon: Users },
          { label: `Attended (${overallPercent}%)`, value: totalPresent, Icon: UserCheck },
          { label: "Not Yet Attended", value: totalNotAttended, Icon: Shield },
          { label: "Active QR Tickets", value: totalTicketsIssued, Icon: QrCode },
          { label: "QR Emails Sent", value: qrEmailSentCount, Icon: QrCode },
          { label: "QR Emails Failed", value: qrEmailFailedCount, Icon: QrCode },
          { label: "Active Coordinators", value: totalVolunteers, Icon: Shield },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-white/10 bg-[#1e0b2a] p-5">
            <kpi.Icon className="h-4 w-4 text-brand-gold" />
            <div className="mt-3 font-display text-3xl font-bold tabular-nums text-white">
              {kpi.value.toLocaleString("en-IN")}
            </div>
            <div className="mt-1 text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              {kpi.label}
            </div>
          </div>
        ))}
      </div>

      {/* Event-wise Analytics */}
      <section className="space-y-3">
        <h2 className="font-heading text-xl font-bold text-white">
          Event-wise Attendance
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#1e0b2a]">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="border-b border-white/10 font-display text-[10px] uppercase tracking-[0.16em] text-ink-muted">
              <tr>
                <th className="px-5 py-3.5">Event</th>
                <th className="px-5 py-3.5">Participants</th>
                <th className="px-5 py-3.5">QR Tickets</th>
                <th className="px-5 py-3.5">Attended</th>
                <th className="px-5 py-3.5">Remaining</th>
                <th className="px-5 py-3.5">Rate</th>
                <th className="px-5 py-3.5">Coordinators</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {eventAnalytics.filter((e) => e.registered > 0 || e.volunteers > 0).length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-ink-muted">
                    No active registrations or volunteer assignments yet.
                  </td>
                </tr>
              ) : (
                eventAnalytics
                  .filter((e) => e.registered > 0 || e.volunteers > 0)
                  .map((ev) => (
                    <tr key={ev.id} className="hover:bg-white/[0.03]">
                      <td className="px-5 py-3 font-semibold text-white">
                        <Link href={`/admin/attendance?event=${ev.id}`} className="hover:text-brand-gold">
                          {ev.title}
                        </Link>
                      </td>
                      <td className="px-5 py-3 tabular-nums text-white">{ev.registered}</td>
                      <td className="px-5 py-3 tabular-nums text-brand-gold">{ev.tickets}</td>
                      <td className="px-5 py-3 tabular-nums text-emerald-300">{ev.attended}</td>
                      <td className="px-5 py-3 tabular-nums text-ink-secondary">{ev.remaining}</td>
                      <td className="px-5 py-3 tabular-nums font-bold text-white">{ev.percent}%</td>
                      <td className="px-5 py-3 tabular-nums text-ink-secondary">{ev.volunteers}</td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Team-level Attendance Breakdown */}
      {teamSummaries.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-heading text-xl font-bold text-white">
            Team Attendance Breakdown ({teamSummaries.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {teamSummaries.slice(0, 20).map((t) => (
              <div key={t.ref} className="rounded-2xl border border-white/10 bg-[#1e0b2a] p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-display text-xs font-bold text-brand-gold">{t.ref}</div>
                    <div className="font-heading text-base font-bold text-white">{t.teamName}</div>
                    <div className="text-xs text-ink-muted">{t.eventTitle}</div>
                  </div>
                  <Badge tone={t.attended === t.total ? "open" : "gold"}>
                    {t.attended}/{t.total} Present
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {t.members.map((m, i) => (
                    <span
                      key={`${t.ref}-${i}`}
                      className={
                        m.status === "present"
                          ? "rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-200"
                          : "rounded-full border border-white/15 bg-white/[0.03] px-2.5 py-1 text-[11px] text-ink-secondary"
                      }
                    >
                      {m.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Participant Attendance Table */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-heading text-xl font-bold text-white">
            Participant Attendance ({filteredRows.length})
          </h2>
        </div>

        <form method="GET" action="/admin/attendance" className="flex flex-wrap gap-3 rounded-2xl border border-white/10 bg-[#1e0b2a] p-4">
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Search participant, ref code, or team..."
            className="h-10 min-w-[200px] flex-1 rounded-xl border border-white/15 bg-[#120619] px-4 text-sm text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
          />
          <select name="event" defaultValue={eventFilter} className="h-10 rounded-xl border border-white/15 bg-[#120619] px-3 text-sm text-white">
            <option value="" className="bg-[#17091F]">All Events</option>
            {events.map((e) => (
              <option key={e.id} value={e.id} className="bg-[#17091F]">{e.title}</option>
            ))}
          </select>
          <select name="status" defaultValue={statusFilter} className="h-10 rounded-xl border border-white/15 bg-[#120619] px-3 text-sm text-white">
            <option value="all" className="bg-[#17091F]">All Statuses</option>
            <option value="present" className="bg-[#17091F]">Attended</option>
            <option value="absent" className="bg-[#17091F]">Not Attended</option>
          </select>
          <Button type="submit" variant="secondary" size="sm">Filter</Button>
        </form>

        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#1e0b2a]">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="border-b border-white/10 font-display text-[10px] uppercase tracking-[0.16em] text-ink-muted">
              <tr>
                <th className="px-5 py-3.5">Participant</th>
                <th className="px-5 py-3.5">Ref / Team</th>
                <th className="px-5 py-3.5">Event</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Check-In Time</th>
                <th className="px-5 py-3.5 text-right">Correction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {pagedRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-ink-muted">
                    No matching participants found.
                  </td>
                </tr>
              ) : (
                pagedRows.map((row) => (
                  <tr key={row.participantKey} className="hover:bg-white/[0.03]">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-white">{row.name}</div>
                      <div className="text-[10px] uppercase text-ink-muted">{row.role}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-display font-bold text-brand-gold">{row.ref}</div>
                      {row.teamName && <div className="text-ink-muted">{row.teamName}</div>}
                    </td>
                    <td className="px-5 py-3.5 text-ink-secondary">{row.eventTitle}</td>
                    <td className="px-5 py-3.5">
                      <Badge
                        tone={
                          row.status === "present"
                            ? "open"
                            : row.status === "reverted_by_admin"
                              ? "closed"
                              : "pending"
                        }
                      >
                        {row.status === "present"
                          ? "Present"
                          : row.status === "reverted_by_admin"
                            ? "Reverted"
                            : "Not Attended"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">
                      {row.checkedInAt
                        ? new Date(row.checkedInAt).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                          })
                        : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {row.attendanceId ? (
                        <AttendanceCorrectionButton
                          attendanceId={row.attendanceId}
                          currentStatus={row.status}
                        />
                      ) : (
                        <span className="text-ink-muted">Scan / Manual</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between text-xs text-ink-secondary">
            <span>Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              {page > 1 && (
                <Button asChild size="sm" variant="secondary">
                  <Link href={`/admin/attendance?page=${page - 1}&event=${eventFilter}&status=${statusFilter}&q=${encodeURIComponent(params.q ?? "")}`}>
                    Previous
                  </Link>
                </Button>
              )}
              {page < totalPages && (
                <Button asChild size="sm" variant="secondary">
                  <Link href={`/admin/attendance?page=${page + 1}&event=${eventFilter}&status=${statusFilter}&q=${encodeURIComponent(params.q ?? "")}`}>
                    Next
                  </Link>
                </Button>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
