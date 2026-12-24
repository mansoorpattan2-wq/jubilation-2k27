"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AssignVolunteerForm({
  events,
}: {
  events: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [eventId, setEventId] = React.useState(events[0]?.id ?? "");
  const [loading, setLoading] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/admin/volunteers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "assign", email, eventId }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErr(json.error || "Assignment failed.");
        return;
      }
      setMsg("Student coordinator assigned successfully.");
      setEmail("");
      router.refresh();
    } catch {
      setErr("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleAssign}
      className="flex flex-wrap items-end gap-3 rounded-2xl border border-white/10 bg-[#1e0b2a] p-5"
    >
      <div className="min-w-[220px] flex-1">
        <label className="block font-display text-[10px] uppercase tracking-[0.16em] text-ink-muted">
          Student Coordinator Email (from Supabase Auth)
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="coordinator@nrtec.in"
          className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-[#120619] px-3.5 text-sm text-white focus:border-brand-gold focus:outline-none"
        />
      </div>
      <div className="min-w-[200px]">
        <label className="block font-display text-[10px] uppercase tracking-[0.16em] text-ink-muted">
          Assign to Event
        </label>
        <select
          value={eventId}
          onChange={(e) => setEventId(e.target.value)}
          className="mt-1.5 h-10 w-full rounded-xl border border-white/15 bg-[#120619] px-3 text-sm text-white focus:border-brand-gold focus:outline-none"
        >
          {events.map((ev) => (
            <option key={ev.id} value={ev.id} className="bg-[#17091F]">
              {ev.title}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" variant="primary" size="sm" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
        Assign
      </Button>
      {msg && <p className="w-full text-xs text-emerald-300">{msg}</p>}
      {err && <p className="w-full text-xs text-red-300">{err}</p>}
    </form>
  );
}

export function ToggleVolunteerButton({
  assignmentId,
  currentStatus,
}: {
  assignmentId: string;
  currentStatus: "active" | "inactive";
}) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  async function handleToggle() {
    setLoading(true);
    try {
      await fetch("/api/admin/volunteers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle",
          assignmentId,
          status: currentStatus === "active" ? "inactive" : "active",
        }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={handleToggle}
      className="rounded-full border border-white/15 px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-wider text-ink-secondary hover:border-brand-gold hover:text-brand-gold"
    >
      {currentStatus === "active" ? "Deactivate" : "Reactivate"}
    </button>
  );
}
