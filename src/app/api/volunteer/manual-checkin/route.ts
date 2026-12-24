import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedVolunteer } from "@/lib/auth/require-volunteer";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { checkRateLimit } from "@/lib/security/rate-limit";

const lookupSchema = z.object({
  action: z.literal("lookup"),
  eventId: z.string().uuid(),
  referenceCode: z.string().trim().min(4).max(30),
});

const checkinSchema = z.object({
  action: z.literal("checkin"),
  eventId: z.string().uuid(),
  registrationId: z.string().uuid(),
  participantKey: z.string().min(1).max(80),
});

export async function POST(req: NextRequest) {
  const { configured, volunteer } = await getVerifiedVolunteer();
  if (!configured) {
    return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
  }
  if (!volunteer) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const limit = checkRateLimit(`manual-ci:${volunteer.id}`, 60, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const action = (body as { action?: string })?.action;

  if (action === "lookup") {
    const parsed = lookupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid event and reference code." }, { status: 400 });
    }

    if (
      !volunteer.isAdmin &&
      !volunteer.assignedEventIds.includes(parsed.data.eventId)
    ) {
      return NextResponse.json({ error: "Not assigned to this event." }, { status: 403 });
    }

    const { data: reg, error: regErr } = await supabase
      .from("registrations")
      .select(
        "id, reference_code, registration_type, team_name, lead_name, event_id, events:event_id (title), registration_members (id, member_index, full_name)"
      )
      .ilike("reference_code", parsed.data.referenceCode.trim())
      .eq("event_id", parsed.data.eventId)
      .maybeSingle();

    if (regErr || !reg) {
      return NextResponse.json(
        { error: "No registration found for that reference code in the selected event." },
        { status: 404 }
      );
    }

    const { data: existingAttendance } = await supabase
      .from("attendance_records")
      .select("participant_key, status, checked_in_at")
      .eq("event_id", parsed.data.eventId)
      .eq("registration_id", reg.id);

    const attendedMap = new Map<string, { status: string; checkedInAt: string }>();
    for (const a of existingAttendance ?? []) {
      attendedMap.set(String(a.participant_key), {
        status: String(a.status),
        checkedInAt: String(a.checked_in_at),
      });
    }

    const members = ((reg.registration_members as Array<{
      id: string;
      member_index: number;
      full_name: string;
    }>) ?? []).sort((a, b) => a.member_index - b.member_index);

    const evObj = reg.events as unknown as { title: string } | null;
    const participants = [
      {
        participantKey: "lead",
        name: String(reg.lead_name),
        role: "lead",
        attendance: attendedMap.get("lead") ?? null,
      },
      ...members.map((m) => ({
        participantKey: String(m.id),
        name: String(m.full_name),
        role: "member",
        attendance: attendedMap.get(String(m.id)) ?? null,
      })),
    ];

    return NextResponse.json({
      registrationId: reg.id,
      referenceCode: reg.reference_code,
      eventTitle: evObj?.title ?? "",
      teamName: reg.team_name,
      participants,
    });
  }

  if (action === "checkin") {
    const parsed = checkinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid manual check-in request." }, { status: 400 });
    }

    if (
      !volunteer.isAdmin &&
      !volunteer.assignedEventIds.includes(parsed.data.eventId)
    ) {
      return NextResponse.json({ error: "Not assigned to this event." }, { status: 403 });
    }

    // Verify registration strictly belongs to eventId AND participantKey actually exists
    const { data: reg } = await supabase
      .from("registrations")
      .select("id, reference_code, team_name, lead_name, event_id, events:event_id (title), registration_members (id, full_name)")
      .eq("id", parsed.data.registrationId)
      .eq("event_id", parsed.data.eventId)
      .maybeSingle();

    if (!reg) {
      return NextResponse.json({ error: "Registration not found for this event." }, { status: 404 });
    }

    let participantName = "";
    let memberId: string | null = null;
    if (parsed.data.participantKey === "lead") {
      participantName = String(reg.lead_name);
    } else {
      const members = (reg.registration_members as Array<{ id: string; full_name: string }>) ?? [];
      const found = members.find((m) => String(m.id) === parsed.data.participantKey);
      if (!found) {
        return NextResponse.json({ error: "Participant not found in this registration." }, { status: 404 });
      }
      participantName = String(found.full_name);
      memberId = String(found.id);
    }

    const { data: existing } = await supabase
      .from("attendance_records")
      .select("id, status, checked_in_at")
      .eq("event_id", parsed.data.eventId)
      .eq("registration_id", reg.id)
      .eq("participant_key", parsed.data.participantKey)
      .maybeSingle();

    const evObj = reg.events as unknown as { title: string } | null;

    if (existing && existing.status === "present") {
      return NextResponse.json(
        {
          outcome: "already_checked_in",
          participantName,
          eventTitle: evObj?.title ?? "",
          referenceCode: reg.reference_code,
          checkedInAt: existing.checked_in_at,
        },
        { status: 409 }
      );
    }

    if (existing && existing.status === "reverted_by_admin") {
      const { data: updated } = await supabase
        .from("attendance_records")
        .update({
          status: "present",
          checked_in_at: new Date().toISOString(),
          volunteer_user_id: volunteer.id,
          check_in_method: "manual",
        })
        .eq("id", existing.id)
        .select("id, checked_in_at")
        .single();

      return NextResponse.json({
        outcome: "checked_in",
        participantName,
        eventTitle: evObj?.title ?? "",
        referenceCode: reg.reference_code,
        teamName: reg.team_name,
        checkedInAt: updated?.checked_in_at ?? new Date().toISOString(),
      });
    }

    const { data: inserted, error: insErr } = await supabase
      .from("attendance_records")
      .insert({
        registration_id: reg.id,
        member_id: memberId,
        participant_key: parsed.data.participantKey,
        participant_name: participantName,
        event_id: parsed.data.eventId,
        volunteer_user_id: volunteer.id,
        check_in_method: "manual",
        status: "present",
      })
      .select("id, checked_in_at")
      .single();

    if (insErr) {
      if (insErr.code === "23505") {
        return NextResponse.json(
          { outcome: "already_checked_in", participantName, message: "Participant already checked in." },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: "Failed to record manual check-in." }, { status: 500 });
    }

    return NextResponse.json({
      outcome: "checked_in",
      attendanceId: inserted.id,
      participantName,
      eventTitle: evObj?.title ?? "",
      referenceCode: reg.reference_code,
      teamName: reg.team_name,
      checkedInAt: inserted.checked_in_at,
    });
  }

  return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
}
