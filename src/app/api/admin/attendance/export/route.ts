import { NextResponse } from "next/server";
import { getVerifiedAdmin } from "@/lib/auth/require-admin";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { csvEscapeCell } from "@/lib/security/rate-limit";

const BATCH_SIZE = 1000;

export async function GET() {
  const { configured, admin } = await getVerifiedAdmin();
  if (!configured) return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });

  const supabase = createAdminSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Database unavailable." }, { status: 503 });

  const allRows: Array<Record<string, unknown>> = [];
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("attendance_records")
      .select(
        "id, participant_name, participant_key, status, check_in_method, checked_in_at, correction_reason, events:event_id (title), registrations:registration_id (reference_code, team_name)"
      )
      .order("checked_in_at", { ascending: false })
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      return NextResponse.json({ error: "Failed to export attendance." }, { status: 500 });
    }
    if (!data || data.length === 0) break;
    allRows.push(...(data as Array<Record<string, unknown>>));
    if (data.length < BATCH_SIZE) break;
    offset += BATCH_SIZE;
  }

  const headers = [
    "Attendance ID",
    "Reference Code",
    "Participant Name",
    "Role",
    "Team Name",
    "Event",
    "Status",
    "Method",
    "Checked In At",
    "Correction Reason",
  ];

  const rows = allRows.map((row) => {
    const ev = row.events as unknown as { title: string } | null;
    const reg = row.registrations as unknown as { reference_code: string; team_name: string | null } | null;
    return [
      row.id,
      reg?.reference_code ?? "",
      row.participant_name,
      row.participant_key === "lead" ? "Lead" : "Member",
      reg?.team_name ?? "",
      ev?.title ?? "",
      row.status,
      row.check_in_method,
      row.checked_in_at,
      row.correction_reason ?? "",
    ]
      .map(csvEscapeCell)
      .join(",");
  });

  const csv = [headers.map(csvEscapeCell).join(","), ...rows].join("\n");

  await supabase.from("audit_logs").insert({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "export_attendance_csv",
    entity_type: "attendance_records",
    metadata: { row_count: rows.length },
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="jubilation-2k27-attendance.csv"',
      "Cache-Control": "no-store",
    },
  });
}
