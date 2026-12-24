import { NextResponse } from "next/server";
import { getVerifiedVolunteer } from "@/lib/auth/require-volunteer";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function GET() {
  const { configured, volunteer } = await getVerifiedVolunteer();
  if (!configured) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }
  if (!volunteer) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("attendance_records")
    .select(
      "id, participant_name, check_in_method, status, checked_in_at, events:event_id (title), registrations:registration_id (reference_code, team_name)"
    )
    .eq("volunteer_user_id", volunteer.id)
    .order("checked_in_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: "Failed to load scan history." }, { status: 500 });
  }

  return NextResponse.json({ history: data ?? [] });
}
