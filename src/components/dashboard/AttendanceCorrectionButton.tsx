"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export function AttendanceCorrectionButton({
  attendanceId,
  currentStatus,
}: {
  attendanceId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const nextStatus = currentStatus === "present" ? "reverted_by_admin" : "present";

  async function handleSave() {
    if (reason.trim().length < 5) {
      setError("Enter a reason (min 5 characters).");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/attendance/correct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attendanceId,
          newStatus: nextStatus,
          reason: reason.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Correction failed.");
        return;
      }
      setOpen(false);
      setReason("");
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-display font-semibold uppercase tracking-wider text-ink-secondary hover:border-brand-gold hover:text-brand-gold"
      >
        {currentStatus === "present" ? "Revert" : "Mark Present"}
      </button>
    );
  }

  return (
    <div className="flex min-w-[200px] flex-col gap-1.5 rounded-xl border border-brand-gold/30 bg-[#14071c] p-2.5 text-left">
      <input
        type="text"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Mandatory audit reason..."
        className="h-8 rounded-lg border border-white/15 bg-black/40 px-2.5 text-xs text-white focus:border-brand-gold focus:outline-none"
      />
      {error && <span className="text-[10px] text-red-300">{error}</span>}
      <div className="flex justify-end gap-1.5">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded px-2 py-1 text-[10px] text-ink-muted hover:text-white"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={handleSave}
          className="inline-flex items-center gap-1 rounded bg-brand-orange px-2.5 py-1 text-[10px] font-semibold text-white"
        >
          {loading && <Loader2 className="h-3 w-3 animate-spin" />}
          Confirm
        </button>
      </div>
    </div>
  );
}
