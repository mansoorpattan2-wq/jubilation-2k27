import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedAdmin } from "@/lib/auth/require-admin";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const correctionSchema = z.object({
  attendanceId: z.string().uuid(),
  newStatus: z.enum(["present", "reverted_by_admin"]),
  reason: z.string().trim().min(5, "Reason must be at least 5 characters").max(300),
});

export async function POST(req: NextRequest) {
  const { configured, admin } = await getVerifiedAdmin();
  if (!configured) return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = correctionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a valid attendanceId, status, and reason (min 5 chars)." },
      { status: 400 }
    );
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Database unavailable." }, { status: 503 });

  const { data: before } = await supabase
    .from("attendance_records")
    .select("id, status, participant_name, event_id")
    .eq("id", parsed.data.attendanceId)
    .single();

  if (!before) {
    return NextResponse.json({ error: "Attendance record not found." }, { status: 404 });
  }

  // Never delete attendance records silently — update status with mandatory reason & audit trail!
  const { data: updated, error } = await supabase
    .from("attendance_records")
    .update({
      status: parsed.data.newStatus,
      correction_reason: parsed.data.reason,
      corrected_by: admin.id,
      corrected_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.attendanceId)
    .select("id, status, corrected_at")
    .single();

  if (error) {
    return NextResponse.json({ error: "Unable to update attendance record." }, { status: 500 });
  }

  await supabase.from("audit_logs").insert({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "correct_attendance",
    entity_type: "attendance_records",
    entity_id: parsed.data.attendanceId,
    metadata: {
      previous_status: before.status,
      new_status: parsed.data.newStatus,
      participant_name: before.participant_name,
      reason: parsed.data.reason,
    },
  });

  return NextResponse.json({ ok: true, record: updated });
}
