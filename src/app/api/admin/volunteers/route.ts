import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedAdmin } from "@/lib/auth/require-admin";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const assignSchema = z.object({
  action: z.literal("assign"),
  email: z.string().trim().email("Enter a registered user's email"),
  eventId: z.string().uuid("Select a valid event"),
  notes: z.string().trim().max(240).optional(),
});

const toggleSchema = z.object({
  action: z.literal("toggle"),
  assignmentId: z.string().uuid(),
  status: z.enum(["active", "inactive"]),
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

  const supabase = createAdminSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Database unavailable." }, { status: 503 });

  const action = (body as { action?: string })?.action;

  if (action === "assign") {
    const parsed = assignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Provide a valid user email and event." }, { status: 400 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, email, role")
      .ilike("email", parsed.data.email)
      .maybeSingle();

    if (!profile) {
      return NextResponse.json(
        {
          error:
            "No user account found with that email. Create the volunteer account in Supabase Authentication -> Users first.",
        },
        { status: 404 }
      );
    }

    // Upgrade viewer -> volunteer safely (never downgrade admins/organizers)
    if (profile.role === "viewer") {
      await supabase
        .from("profiles")
        .update({ role: "volunteer" })
        .eq("id", profile.id);
    }

    const { data: assignment, error: upErr } = await supabase
      .from("event_volunteers")
      .upsert(
        {
          volunteer_user_id: profile.id,
          event_id: parsed.data.eventId,
          assignment_status: "active",
          assigned_by: admin.id,
          notes: parsed.data.notes ?? null,
        },
        { onConflict: "volunteer_user_id,event_id" }
      )
      .select("id, assignment_status")
      .single();

    if (upErr) {
      return NextResponse.json({ error: "Failed to assign volunteer." }, { status: 500 });
    }

    await supabase.from("audit_logs").insert({
      actor_id: admin.id,
      actor_email: admin.email,
      action: "assign_volunteer",
      entity_type: "event_volunteers",
      entity_id: assignment.id,
      metadata: { volunteer_email: profile.email, event_id: parsed.data.eventId },
    });

    return NextResponse.json({ ok: true, assignment });
  }

  if (action === "toggle") {
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid assignment status update." }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("event_volunteers")
      .update({ assignment_status: parsed.data.status })
      .eq("id", parsed.data.assignmentId)
      .select("id, assignment_status")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Assignment not found." }, { status: 404 });
    }

    await supabase.from("audit_logs").insert({
      actor_id: admin.id,
      actor_email: admin.email,
      action: "toggle_volunteer_assignment",
      entity_type: "event_volunteers",
      entity_id: parsed.data.assignmentId,
      metadata: { new_status: parsed.data.status },
    });

    return NextResponse.json({ ok: true, assignment: data });
  }

  return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
}
