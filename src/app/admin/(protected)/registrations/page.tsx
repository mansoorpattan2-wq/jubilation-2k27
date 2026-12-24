import Link from "next/link";
import { Download, Mail } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RetryEmailButton } from "@/components/dashboard/RetryEmailButton";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { maskEmail } from "@/lib/email/config";

const PAGE_SIZE = 50;

export default async function AdminRegistrationsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; event?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const queryText = (params.q ?? "").trim();
  const eventFilter = (params.event ?? "").trim();
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = createAdminSupabaseClient();

  let registrations: Array<Record<string, unknown>> = [];
  let totalCount = 0;
  let eventOptions: Array<{ id: string; title: string }> = [];
  let emailDeliveries: Array<Record<string, unknown>> = [];
  let emailTableReady = true;

  if (supabase) {
    const { data: evs } = await supabase
      .from("events")
      .select("id, title")
      .order("title", { ascending: true });
    eventOptions = evs ?? [];

    let q = supabase
      .from("registrations")
      .select(
        "id, reference_code, registration_type, team_name, lead_name, lead_email, lead_phone, college_name, department_name, status, created_at, events:event_id (title)",
        { count: "exact" }
      )
      .order("created_at", { ascending: false })
      .range(from, to);

    if (eventFilter) {
      q = q.eq("event_id", eventFilter);
    }

    if (queryText) {
      const safe = queryText.replace(/[%,()]/g, "");
      q = q.or(
        `reference_code.ilike.%${safe}%,lead_name.ilike.%${safe}%,lead_email.ilike.%${safe}%,college_name.ilike.%${safe}%`
      );
    }

    const { data, count } = await q;
    registrations = (data as Array<Record<string, unknown>>) ?? [];
    totalCount = count ?? 0;

    // Fetch email delivery tracking (gracefully handles pre-migration state)
    const { data: edData, error: edErr } = await supabase
      .from("email_deliveries")
      .select(
        "id, registration_id, recipient_email, delivery_status, attempt_count, last_error, last_attempted_at, sent_at, registrations:registration_id (reference_code)"
      )
      .order("updated_at", { ascending: false })
      .limit(50);

    if (edErr) {
      emailTableReady = false;
    } else {
      emailDeliveries = (edData as Array<Record<string, unknown>>) ?? [];
    }
  }

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const buildPageHref = (targetPage: number) => {
    const sp = new URLSearchParams();
    sp.set("page", String(targetPage));
    if (queryText) sp.set("q", queryText);
    if (eventFilter) sp.set("event", eventFilter);
    return `/admin/registrations?${sp.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Registrations &amp; Participants</span>
          <h1 className="mt-2 font-display text-3xl font-bold text-white">
            Submitted Entries ({totalCount.toLocaleString("en-IN")})
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Paginated for 2,000+ student entries. CSV export fetches all records in batches and sanitizes formulas.
          </p>
        </div>
        <Button asChild variant="primary" size="sm">
          <a href="/api/admin/registrations/export">
            <Download className="h-4 w-4" />
            Export All CSV
          </a>
        </Button>
      </div>

      {/* Filter & Search Form */}
      <form
        method="GET"
        action="/admin/registrations"
        className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#1e0b2a] p-4"
      >
        <input
          type="search"
          name="q"
          defaultValue={queryText}
          placeholder="Search reference, name, email, or college..."
          className="h-10 min-w-[220px] flex-1 rounded-xl border border-white/15 bg-[#120619] px-4 text-sm text-white placeholder:text-ink-muted focus:border-brand-gold focus:outline-none"
        />
        <select
          name="event"
          defaultValue={eventFilter}
          className="h-10 rounded-xl border border-white/15 bg-[#120619] px-3 text-sm text-white focus:border-brand-gold focus:outline-none"
        >
          <option value="" className="bg-[#17091F] text-white">All Events</option>
          {eventOptions.map((ev) => (
            <option key={ev.id} value={ev.id} className="bg-[#17091F] text-white">
              {ev.title}
            </option>
          ))}
        </select>
        <Button type="submit" variant="secondary" size="sm">
          Apply
        </Button>
        {(queryText || eventFilter) && (
          <Link
            href="/admin/registrations"
            className="text-xs font-medium text-[#ff9370] hover:text-white"
          >
            Clear
          </Link>
        )}
      </form>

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
            {registrations.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-ink-muted">
                  No registrations match the current view.
                </td>
              </tr>
            ) : (
              registrations.map((reg) => {
                const ev = reg.events as unknown as { title: string } | null;
                return (
                  <tr key={String(reg.id)} className="hover:bg-white/[0.03]">
                    <td className="px-5 py-4 font-display text-xs font-bold text-brand-gold">
                      {String(reg.reference_code)}
                    </td>
                    <td className="px-5 py-4 text-white">{ev?.title ?? "—"}</td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-white">{String(reg.lead_name)}</div>
                      <div className="text-xs text-ink-muted">{String(reg.lead_email)}</div>
                      <div className="text-[11px] text-ink-muted">{String(reg.lead_phone)}</div>
                    </td>
                    <td className="px-5 py-4 text-ink-secondary">
                      <div>{String(reg.college_name)}</div>
                      <div className="text-xs text-ink-muted">{String(reg.department_name)}</div>
                    </td>
                    <td className="px-5 py-4 capitalize text-ink-secondary">
                      {String(reg.registration_type)}
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone={reg.status === "verified" ? "open" : "gold"}>
                        {String(reg.status)}
                      </Badge>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-ink-secondary">
          <span>
            Page <strong className="text-white">{page}</strong> of{" "}
            <strong className="text-white">{totalPages}</strong> ({totalCount.toLocaleString("en-IN")} total)
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Button asChild variant="secondary" size="sm">
                <Link href={buildPageHref(page - 1)}>Previous</Link>
              </Button>
            )}
            {page < totalPages && (
              <Button asChild variant="secondary" size="sm">
                <Link href={buildPageHref(page + 1)}>Next</Link>
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Email Delivery Tracking Section */}
      <section className="space-y-4 border-t border-white/10 pt-8">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-white">
            <Mail className="h-5 w-5 text-brand-gold" />
            Confirmation Email Delivery Log
          </h2>
          <p className="mt-1 text-xs text-ink-secondary">
            Tracks Brevo transactional email deliveries (latest 50). Recipient addresses are masked for privacy.
          </p>
        </div>

        {!emailTableReady ? (
          <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5 text-xs text-amber-100">
            Email delivery tracking table is not installed yet. Run{" "}
            <code className="rounded bg-black/30 px-1.5 py-0.5">
              supabase/migrations/002_email_deliveries.sql
            </code>{" "}
            in the Supabase SQL Editor to enable tracking and retries.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#1e0b2a]">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-white/10 font-display text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">Registration ID</th>
                  <th className="px-5 py-3.5">Recipient</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Attempts</th>
                  <th className="px-5 py-3.5">Last Attempt / Sent</th>
                  <th className="px-5 py-3.5">Failure Reason</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {emailDeliveries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-ink-muted">
                      No confirmation email records yet.
                    </td>
                  </tr>
                ) : (
                  emailDeliveries.map((item) => {
                    const regObj = item.registrations as unknown as { reference_code: string } | null;
                    const status = String(item.delivery_status);
                    const tone =
                      status === "sent"
                        ? "open"
                        : status === "failed"
                          ? "closed"
                          : "pending";
                    return (
                      <tr key={String(item.id)} className="hover:bg-white/[0.03]">
                        <td className="px-5 py-3.5 font-display font-bold text-brand-gold">
                          {regObj?.reference_code ?? "—"}
                        </td>
                        <td className="px-5 py-3.5 text-ink-secondary">
                          {maskEmail(String(item.recipient_email ?? ""))}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge tone={tone}>{status}</Badge>
                        </td>
                        <td className="px-5 py-3.5 tabular-nums text-white">
                          {String(item.attempt_count ?? 0)}
                        </td>
                        <td className="px-5 py-3.5 text-ink-muted">
                          <div>
                            Attempt:{" "}
                            {item.last_attempted_at
                              ? new Date(String(item.last_attempted_at)).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
                              : "—"}
                          </div>
                          {Boolean(item.sent_at) && (
                            <div className="text-emerald-300/90">
                              Sent:{" "}
                              {new Date(String(item.sent_at)).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                            </div>
                          )}
                        </td>
                        <td className="max-w-[200px] truncate px-5 py-3.5 text-red-300/90" title={item.last_error ? String(item.last_error) : ""}>
                          {item.last_error ? String(item.last_error) : "—"}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {status === "failed" || status === "pending" ? (
                            <RetryEmailButton emailDeliveryId={String(item.id)} />
                          ) : (
                            <span className="text-ink-muted">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
