import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { Badge } from "@/components/ui/badge";

export default async function AdminSchedulePage() {
  const supabase = createAdminSupabaseClient();
  const { data: schedules } = supabase
    ? await supabase
        .from("event_schedules")
        .select("*")
        .order("schedule_date", { ascending: true })
    : { data: [] };

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Schedule Management</span>
        <h1 className="mt-2 font-display text-3xl font-bold text-white">
          Festival Dates &amp; Slots
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Add confirmed timings and venue assignments directly in the <code className="text-brand-gold">event_schedules</code> table.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {(schedules ?? []).map((item) => (
          <div key={item.id} className="rounded-2xl border border-white/10 bg-[#1e0b2a] p-6">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold text-brand-gold">
                {item.schedule_date}
              </span>
              <Badge tone={item.track === "sports" ? "gold" : "orange"}>
                {item.track}
              </Badge>
            </div>
            <h2 className="mt-3 font-heading text-lg font-bold text-white">
              {item.title}
            </h2>
            <p className="mt-1 text-xs text-ink-secondary">
              {item.start_time ?? "Timing TBA"} &middot; {item.venue ?? "Venue TBA"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
