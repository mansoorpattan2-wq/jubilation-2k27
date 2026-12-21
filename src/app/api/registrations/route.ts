import { NextRequest, NextResponse } from "next/server";
import { registrationSchema } from "@/lib/validations/registration";
import {
  checkRateLimit,
  generateRegistrationCode,
} from "@/lib/security/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getEventBySlug } from "@/features/events/repository";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  const maxReq = Number(process.env.REGISTRATION_RATE_LIMIT_MAX ?? 10);
  const windowMs = Number(process.env.REGISTRATION_RATE_LIMIT_WINDOW_MS ?? 60_000);
  const limit = checkRateLimit(`reg:${ip}`, maxReq, windowMs);

  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: "Too many registration attempts. Please wait a minute and try again.",
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the highlighted form fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const event = await getEventBySlug(data.eventSlug);
  if (!event) {
    return NextResponse.json(
      { error: "Selected competition was not found." },
      { status: 404 }
    );
  }

  if (event.registrationStatus !== "open") {
    return NextResponse.json(
      { error: "Registrations are currently closed for this event." },
      { status: 409 }
    );
  }

  // Enforce verified team-size ceiling
  const totalParticipants = 1 + data.members.length;
  if (totalParticipants > event.teamSizeMax) {
    return NextResponse.json(
      {
        error: `Maximum team size for ${event.title} is ${event.teamSizeMax} participant(s).`,
      },
      { status: 400 }
    );
  }

  // Require Supabase backend to persist registrations honestly (never fake persistence)
  const adminSupabase = createAdminSupabaseClient();
  if (!adminSupabase) {
    return NextResponse.json(
      {
        error:
          "Live registration storage is not configured yet. Please add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment variables to enable submissions.",
        code: "BACKEND_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  // Look up real event row UUID
  const { data: eventRow, error: eventErr } = await adminSupabase
    .from("events")
    .select("id, max_capacity, registration_status")
    .eq("slug", data.eventSlug)
    .eq("is_published", true)
    .single();

  if (eventErr || !eventRow) {
    return NextResponse.json(
      { error: "Event record is not yet seeded in Supabase." },
      { status: 404 }
    );
  }

  if (eventRow.registration_status !== "open") {
    return NextResponse.json(
      { error: "Registrations are closed for this event." },
      { status: 409 }
    );
  }

  // Check capacity if configured
  if (eventRow.max_capacity !== null) {
    const { count } = await adminSupabase
      .from("registrations")
      .select("id", { count: "exact", head: true })
      .eq("event_id", eventRow.id)
      .neq("status", "cancelled");
    if ((count ?? 0) >= eventRow.max_capacity) {
      return NextResponse.json(
        { error: "Maximum registration capacity has been reached for this event." },
        { status: 409 }
      );
    }
  }

  // Duplicate check (email per event)
  const { data: existing } = await adminSupabase
    .from("registrations")
    .select("id")
    .eq("event_id", eventRow.id)
    .ilike("lead_email", data.leadEmail)
    .maybeSingle();

  if (existing) {
    return NextResponse.json(
      {
        error:
          "A registration already exists for this email address and competition.",
      },
      { status: 409 }
    );
  }

  const referenceCode = generateRegistrationCode();
  const registrationType = data.members.length > 0 ? "team" : "individual";

  const { data: inserted, error: insertErr } = await adminSupabase
    .from("registrations")
    .insert({
      reference_code: referenceCode,
      event_id: eventRow.id,
      registration_type: registrationType,
      team_name: data.teamName || null,
      lead_name: data.leadName,
      lead_email: data.leadEmail.toLowerCase(),
      lead_phone: data.leadPhone,
      college_name: data.collegeName,
      department_name: data.departmentName,
      year_of_study: data.yearOfStudy,
      consent_accepted: true,
      status: "submitted",
    })
    .select("id, reference_code")
    .single();

  if (insertErr || !inserted) {
    if (insertErr?.code === "23505") {
      return NextResponse.json(
        { error: "Duplicate registration detected for this email and event." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Unable to save registration right now. Please try again." },
      { status: 500 }
    );
  }

  if (data.members.length > 0) {
    const memberRows = data.members.map((member, index) => ({
      registration_id: inserted.id,
      member_index: index + 2,
      full_name: member.fullName,
      email: member.email || null,
      phone: member.phone || null,
      department_name: member.departmentName || null,
      year_of_study: member.yearOfStudy || null,
    }));

    await adminSupabase.from("registration_members").insert(memberRows);
  }

  return NextResponse.json(
    {
      referenceCode: inserted.reference_code,
      eventTitle: event.title,
      registrationType,
      status: "submitted",
      emailNotificationSent: false,
      note: "Registration recorded. Automated email/SMS confirmation is not active until a notification provider is configured.",
    },
    { status: 201 }
  );
}
