import { Badge } from "@/components/ui/badge";
import { IssueOrRegenerateTicketsButton } from "@/components/dashboard/TicketActionsClient";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { maskEmail } from "@/lib/email/config";

export default async function AdminTicketsPage() {
  const supabase = createAdminSupabaseClient();

  let rows: Array<{
    registrationId: string;
    referenceCode: string;
    eventTitle: string;
    leadName: string;
    leadEmail: string;
    expectedParticipants: number;
    activeTickets: number;
    revokedTickets: number;
    qrEmailStatus: string;
    qrEmailError: string | null;
  }> = [];

  if (supabase) {
    const [regRes, ticketRes, qmRes] = await Promise.all([
      supabase
        .from("registrations")
        .select("id, reference_code, lead_name, lead_email, events:event_id (title), registration_members (id)")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase.from("participant_qr_tickets").select("registration_id, status"),
      supabase.from("qr_email_deliveries").select("registration_id, delivery_status, last_error"),
    ]);

    const activeCount = new Map<string, number>();
    const revokedCount = new Map<string, number>();
    for (const t of ticketRes.data ?? []) {
      const id = String(t.registration_id);
      if (t.status === "active") activeCount.set(id, (activeCount.get(id) ?? 0) + 1);
      if (t.status === "revoked") revokedCount.set(id, (revokedCount.get(id) ?? 0) + 1);
    }

    const qmMap = new Map<string, { status: string; error: string | null }>();
    for (const m of qmRes.data ?? []) {
      qmMap.set(String(m.registration_id), {
        status: String(m.delivery_status),
        error: m.last_error ? String(m.last_error) : null,
      });
    }

    rows = (regRes.data ?? []).map((r) => {
      const id = String(r.id);
      const ev = r.events as unknown as { title: string } | null;
      const members = (r.registration_members as Array<{ id: string }>) ?? [];
      const qm = qmMap.get(id);
      return {
        registrationId: id,
        referenceCode: String(r.reference_code),
        eventTitle: ev?.title ?? "Event",
        leadName: String(r.lead_name),
        leadEmail: String(r.lead_email),
        expectedParticipants: 1 + members.length,
        activeTickets: activeCount.get(id) ?? 0,
        revokedTickets: revokedCount.get(id) ?? 0,
        qrEmailStatus: qm?.status ?? "not_sent",
        qrEmailError: qm?.error ?? null,
      };
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">QR Ticket Management</span>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">
          Tickets &amp; QR Email Delivery
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Raw QR tokens are never stored in the database. Regenerating revokes prior active tokens and emails fresh individual PNG passes to the leader&rsquo;s email.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#1e0b2a]">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead className="border-b border-white/10 font-display text-[10px] uppercase tracking-[0.16em] text-ink-muted">
            <tr>
              <th className="px-5 py-3.5">Reference</th>
              <th className="px-5 py-3.5">Event</th>
              <th className="px-5 py-3.5">Leader</th>
              <th className="px-5 py-3.5">Tickets (Active / Expected)</th>
              <th className="px-5 py-3.5">QR Email Status</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-ink-muted">
                  No registrations found.
                </td>
              </tr>
            ) : (
              rows.map((r) => {
                const tone =
                  r.qrEmailStatus === "sent"
                    ? "open"
                    : r.qrEmailStatus === "failed"
                      ? "closed"
                      : "pending";
                return (
                  <tr key={r.registrationId} className="hover:bg-white/[0.03]">
                    <td className="px-5 py-3.5 font-display font-bold text-brand-gold">
                      {r.referenceCode}
                    </td>
                    <td className="px-5 py-3.5 text-white">{r.eventTitle}</td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-white">{r.leadName}</div>
                      <div className="text-ink-muted">{maskEmail(r.leadEmail)}</div>
                    </td>
                    <td className="px-5 py-3.5 tabular-nums">
                      <span className={r.activeTickets >= r.expectedParticipants ? "text-emerald-300 font-bold" : "text-amber-300 font-bold"}>
                        {r.activeTickets} / {r.expectedParticipants}
                      </span>
                      {r.revokedTickets > 0 && (
                        <span className="ml-2 text-[10px] text-ink-muted">
                          ({r.revokedTickets} revoked)
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={tone}>{r.qrEmailStatus}</Badge>
                      {r.qrEmailError && (
                        <div className="mt-1 max-w-[180px] truncate text-[10px] text-red-300" title={r.qrEmailError}>
                          {r.qrEmailError}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <IssueOrRegenerateTicketsButton
                        registrationId={r.registrationId}
                        hasActiveTickets={r.activeTickets > 0}
                      />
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
