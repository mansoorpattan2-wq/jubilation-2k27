import * as React from "react";
import { QrScannerClient } from "@/components/volunteer/QrScannerClient";
import { getVerifiedVolunteer } from "@/lib/auth/require-volunteer";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export default async function VolunteerScannerPage() {
  const { volunteer } = await getVerifiedVolunteer();
  const supabase = createAdminSupabaseClient();

  let assignedEvents: Array<{ id: string; title: string }> = [];
  if (volunteer && supabase && volunteer.assignedEventIds.length > 0) {
    const { data } = await supabase
      .from("events")
      .select("id, title")
      .in("id", volunteer.assignedEventIds)
      .order("title", { ascending: true });
    assignedEvents = (data ?? []).map((e) => ({
      id: String(e.id),
      title: String(e.title),
    }));
  }

  return (
    <div className="space-y-5">
      <div>
        <span className="eyebrow">QR Check-In</span>
        <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
          Entry Scanner
        </h1>
      </div>
      <React.Suspense
        fallback={
          <div className="rounded-2xl border border-white/10 p-10 text-center text-sm text-ink-secondary">
            Loading scanner...
          </div>
        }
      >
        <QrScannerClient events={assignedEvents} />
      </React.Suspense>
    </div>
  );
}
