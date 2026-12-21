import { NextResponse } from "next/server";
import { getVerifiedAdmin } from "@/lib/auth/require-admin";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { csvEscapeCell } from "@/lib/security/rate-limit";

export async function GET() {
  const { configured, admin } = await getVerifiedAdmin();
  if (!configured) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Service role key is missing." },
      { status: 503 }
    );
  }

  const { data, error } = await supabase
    .from("registrations")
    .select(
      "reference_code, registration_type, team_name, lead_name, lead_email, lead_phone, college_name, department_name, year_of_study, status, created_at, events:event_id (title)"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Failed to query registrations." },
      { status: 500 }
    );
  }

  const headers = [
    "Reference",
    "Event",
    "Type",
    "Team Name",
    "Lead Name",
    "Email",
    "Mobile",
    "College",
    "Department",
    "Year",
    "Status",
    "Submitted At",
  ];

  const rows = (data ?? []).map((row) => {
    const ev = row.events as unknown as { title: string } | null;
    return [
      row.reference_code,
      ev?.title ?? "",
      row.registration_type,
      row.team_name ?? "",
      row.lead_name,
      row.lead_email,
      row.lead_phone,
      row.college_name,
      row.department_name,
      row.year_of_study,
      row.status,
      row.created_at,
    ]
      .map(csvEscapeCell)
      .join(",");
  });

  const csv = [headers.map(csvEscapeCell).join(","), ...rows].join("\n");

  // Record audit log for CSV export
  await supabase.from("audit_logs").insert({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "export_registrations_csv",
    entity_type: "registrations",
    metadata: { row_count: rows.length },
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="jubilation-2k27-registrations.csv"',
      "Cache-Control": "no-store",
    },
  });
}
