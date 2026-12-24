"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, QrCode, RotateCw } from "lucide-react";

export function IssueOrRegenerateTicketsButton({
  registrationId,
  hasActiveTickets,
}: {
  registrationId: string;
  hasActiveTickets: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  async function handleAction() {
    if (loading) return;
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/tickets/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "issue_and_send",
          registrationId,
          forceRegenerate: hasActiveTickets,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback(json.error || "Failed");
        return;
      }
      setFeedback(json.emailSent ? `Sent (${json.ticketCount})` : `Issued (${json.emailStatus})`);
      router.refresh();
    } catch {
      setFeedback("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleAction}
        disabled={loading}
        className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold/40 bg-brand-gold/10 px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-gold hover:bg-brand-gold hover:text-[#17091F] disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : hasActiveTickets ? (
          <RotateCw className="h-3 w-3" />
        ) : (
          <QrCode className="h-3 w-3" />
        )}
        {hasActiveTickets ? "Regenerate & Send" : "Issue & Send"}
      </button>
      {feedback && <span className="text-[10px] text-ink-secondary">{feedback}</span>}
    </div>
  );
}
