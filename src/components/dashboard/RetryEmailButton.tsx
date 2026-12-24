"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, RotateCw } from "lucide-react";

export function RetryEmailButton({
  emailDeliveryId,
}: {
  emailDeliveryId: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  async function handleRetry() {
    if (loading) return;
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/emails/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailDeliveryId }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback(json.error || "Retry failed");
        return;
      }
      setFeedback("Sent");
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
        onClick={handleRetry}
        disabled={loading}
        className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold/40 bg-brand-gold/10 px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-gold transition hover:bg-brand-gold hover:text-[#17091F] disabled:opacity-50"
      >
        {loading ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <RotateCw className="h-3 w-3" />
        )}
        Retry
      </button>
      {feedback && (
        <span className="text-[10px] text-ink-secondary">{feedback}</span>
      )}
    </div>
  );
}
