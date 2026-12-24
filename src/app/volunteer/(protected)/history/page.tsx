import { CheckCircle2 } from "lucide-react";
import { getVerifiedVolunteer } from "@/lib/auth/require-volunteer";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export default async function VolunteerHistoryPage() {
  const { volunteer } = await getVerifiedVolunteer();
  const supabase = createAdminSupabaseClient();

  const { data: history } =
    volunteer && supabase
      ? await supabase
          .from("attendance_records")
          .select(
            "id, participant_name, check_in_method, status, checked_in_at, events:event_id (title), registrations:registration_id (reference_code, team_name)"
          )
          .eq("volunteer_user_id", volunteer.id)
          .order("checked_in_at", { ascending: false })
          .limit(100)
      : { data: [] };

  return (
    <div className="space-y-5">
      <div>
        <span className="eyebrow">My Activity</span>
        <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
          Recent Check-Ins ({history?.length ?? 0})
        </h1>
      </div>

      <div className="space-y-3">
        {(history ?? []).length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#1e0b2a] p-10 text-center text-sm text-ink-muted">
            No scans recorded yet.
          </div>
        ) : (
          (history ?? []).map((item) => {
            const ev = item.events as unknown as { title: string } | null;
            const reg = item.registrations as unknown as { reference_code: string; team_name: string | null } | null;
            return (
              <div
                key={String(item.id)}
                className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#1e0b2a] p-4"
              >
                <div className="min-w-0">
                  <div className="truncate font-semibold text-white">
                    {String(item.participant_name)}
                  </div>
                  <div className="text-xs text-ink-secondary">
                    {ev?.title ?? "Event"} &middot;{" "}
                    <span className="text-brand-gold">{reg?.reference_code}</span>
                    {reg?.team_name ? ` · ${reg.team_name}` : ""}
                  </div>
                  <div className="mt-0.5 text-[11px] uppercase tracking-wider text-ink-muted">
                    {String(item.check_in_method)} &middot;{" "}
                    {new Date(String(item.checked_in_at)).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}
                  </div>
                </div>
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
