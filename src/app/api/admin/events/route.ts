import { NextRequest, NextResponse } from "next/server";
import { getVerifiedAdmin } from "@/lib/auth/require-admin";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { eventAdminSchema } from "@/lib/validations/registration";

export async function PATCH(req: NextRequest) {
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

  let body: { id?: string; payload?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (!body.id) {
    return NextResponse.json({ error: "Event id is required." }, { status: 400 });
  }

  const parsed = eventAdminSchema.safeParse(body.payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Service role key is missing." },
      { status: 503 }
    );
  }

  const v = parsed.data;
  const { data, error } = await supabase
    .from("events")
    .update({
      title: v.title,
      subtitle: v.subtitle ?? null,
      short_description: v.shortDescription,
      registration_status: v.registrationStatus,
      team_size_min: v.teamSizeMin,
      team_size_max: v.teamSizeMax,
      team_size_label: v.teamSizeLabel ?? null,
      team_size_confirmed: v.teamSizeConfirmed,
      venue: v.venue ?? null,
      reporting_time: v.reportingTime ?? null,
      registration_fee: v.registrationFee ?? null,
      fee_status: v.feeStatus,
      prize_details: v.prizeDetails ?? null,
      prize_status: v.prizeStatus,
      is_featured: v.isFeatured,
      is_published: v.isPublished,
    })
    .eq("id", body.id)
    .select("id, title, registration_status, is_published")
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Unable to update event." },
      { status: 500 }
    );
  }

  await supabase.from("audit_logs").insert({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "update_event",
    entity_type: "events",
    entity_id: body.id,
    metadata: { title: v.title, status: v.registrationStatus },
  });

  return NextResponse.json({ event: data });
}
