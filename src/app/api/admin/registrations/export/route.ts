import { NextResponse } from "next/server";
import { getVerifiedAdmin } from "@/lib/auth/require-admin";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { csvEscapeCell } from "@/lib/security/rate-limit";

const BATCH_SIZE = 1000;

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

  // Paginate in 1,000-row batches so exports never silently truncate past 1,000 rows (supports 2K–50K+ students)
  const allRows: Array<Record<string, unknown>> = [];
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from("registrations")
      .select(
        "reference_code, registration_type, team_name, lead_name, lead_email, lead_phone, college_name, department_name, year_of_study, status, created_at, events:event_id (title), registration_members (full_name, email, phone)"
      )
      .order("created_at", { ascending: false })
      .range(offset, offset + BATCH_SIZE - 1);

    if (error) {
      return NextResponse.json(
        { error: "Failed to query registrations." },
        { status: 500 }
      );
    }

    if (!data || data.length === 0) break;
    allRows.push(...(data as Array<Record<string, unknown>>));
    if (data.length < BATCH_SIZE) break;
    offset += BATCH_SIZE;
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
    "Team Members",
    "Status",
    "Submitted At",
  ];

  const rows = allRows.map((row) => {
    const ev = row.events as unknown as { title: string } | null;
    const members = (row.registration_members as unknown as Array<{ full_name: string; phone?: string }>) ?? [];
    const membersSummary = members
      .map((m) => (m.phone ? `${m.full_name} (${m.phone})` : m.full_name))
      .join("; ");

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
      membersSummary,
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
