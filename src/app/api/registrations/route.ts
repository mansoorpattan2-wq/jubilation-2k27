import { NextRequest, NextResponse } from "next/server";
import { registrationSchema } from "@/lib/validations/registration";
import {
  checkRateLimit,
  generateRegistrationCode,
} from "@/lib/security/rate-limit";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { sendRegistrationConfirmationEmail } from "@/lib/email/delivery";
import { issueTicketsForRegistration } from "@/lib/qr/tickets";
import { sendQrTicketsEmail } from "@/lib/qr/email-delivery";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  const maxReq = Number(process.env.REGISTRATION_RATE_LIMIT_MAX ?? 60);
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

  // Single targeted query for the selected event (avoids loading all 27 events per submit!)
  const { data: eventRow, error: eventErr } = await adminSupabase
    .from("events")
    .select("id, title, subtitle, team_size_max, max_capacity, registration_status, departments:department_id (name), categories:category_id (slug)")
    .eq("slug", data.eventSlug)
    .eq("is_published", true)
    .single();

  if (eventErr || !eventRow) {
    return NextResponse.json(
      { error: "Selected competition was not found." },
      { status: 404 }
    );
  }

  const categoryObj = eventRow.categories as unknown as { slug: string } | null;
  if (categoryObj?.slug === "cultural") {
    return NextResponse.json(
      { error: "Cultural events are conducted exclusively by our college." },
      { status: 403 }
    );
  }
  if (categoryObj?.slug === "sports") {
    return NextResponse.json(
      { error: "Sports registrations are closed as of 29 December 2026." },
      { status: 403 }
    );
  }

  if (eventRow.registration_status !== "open") {
    return NextResponse.json(
      { error: "Registrations are currently closed for this event." },
      { status: 409 }
    );
  }

  // Enforce verified team-size ceiling
  const totalParticipants = 1 + data.members.length;
  if (totalParticipants > Number(eventRow.team_size_max ?? 1)) {
    return NextResponse.json(
      {
        error: `Maximum team size for ${eventRow.title} is ${eventRow.team_size_max} participant(s).`,
      },
      { status: 400 }
    );
  }

  const departmentObj = eventRow.departments as unknown as { name: string } | null;
  const event = {
    title: String(eventRow.title),
    subtitle: eventRow.subtitle ? String(eventRow.subtitle) : null,
    departmentName: departmentObj?.name ?? "Department",
  };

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
    .select("id, reference_code, created_at")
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

  // 1. Start issuing QR ticket records in parallel with sending the GREETING / confirmation email first.
  // 2. Wait until the greeting email finishes + brief 2s gap before dispatching the QR passes email,
  //    so Brevo/Gmail reliably deliver Greeting FIRST and QR Passes SECOND!
  const [confirmSettled, issuedSettled] = await Promise.allSettled([
    sendRegistrationConfirmationEmail(adminSupabase, inserted.id, {
      participantName: data.leadName,
      recipientEmail: data.leadEmail.toLowerCase(),
      referenceCode: inserted.reference_code,
      eventTitle: event.title,
      eventSubtitle: event.subtitle ?? null,
      departmentName: event.departmentName,
      registrationType,
      teamName: data.teamName || null,
      teamMembers: data.members.map((m) => ({
        fullName: m.fullName,
        departmentName: m.departmentName || null,
        yearOfStudy: m.yearOfStudy || null,
      })),
      collegeName: data.collegeName,
      departmentLabel: data.departmentName,
      yearOfStudy: data.yearOfStudy,
      registrationDateIso: inserted.created_at ?? new Date().toISOString(),
      status: "submitted",
    }),
    issueTicketsForRegistration(adminSupabase, inserted.id),
  ]);

  const emailResult =
    confirmSettled.status === "fulfilled"
      ? confirmSettled.value
      : { sent: false, status: "failed" as const };

  let qrTicketStatus: {
    issuedCount: number;
    emailSent: boolean;
    emailStatus: string;
  } = { issuedCount: 0, emailSent: false, emailStatus: "skipped" };

  if (issuedSettled.status === "fulfilled") {
    const issued = issuedSettled.value;
    if (issued.tickets.length > 0) {
      // Short ordering delay so Gmail/Brevo clearly sequence Greeting -> QR Passes
      if (emailResult.sent) {
        await new Promise((resolve) => setTimeout(resolve, 2500));
      }
      try {
        const qrEmail = await sendQrTicketsEmail(
          adminSupabase,
          inserted.id,
          issued.tickets
        );
        qrTicketStatus = {
          issuedCount: issued.tickets.length,
          emailSent: qrEmail.sent,
          emailStatus: qrEmail.status,
        };
      } catch {
        qrTicketStatus = {
          issuedCount: issued.tickets.length,
          emailSent: false,
          emailStatus: "failed",
        };
      }
    } else if (issued.error) {
      qrTicketStatus = {
        issuedCount: 0,
        emailSent: false,
        emailStatus: "pending_migration",
      };
    }
  } else {
    qrTicketStatus = {
      issuedCount: 0,
      emailSent: false,
      emailStatus: "failed",
    };
  }

  const noteByStatus: Record<string, string> = {
    sent: "Registration recorded and confirmation email sent via Brevo.",
    pending:
      "Registration saved. Confirmation email is queued (pending email tracking migration or sender setup).",
    unconfigured:
      "Registration saved. Automated email confirmation is not active until Brevo credentials are configured.",
    skipped:
      "Registration saved. Confirmation email was already processed or skipped.",
    failed:
      "Registration saved successfully! However, the confirmation email could not be delivered right now — our organizers can retry it shortly.",
  };

  return NextResponse.json(
    {
      referenceCode: inserted.reference_code,
      eventTitle: event.title,
      registrationType,
      status: "submitted",
      emailNotificationSent: emailResult.sent,
      emailDeliveryStatus: emailResult.status,
      qrTicketsIssued: qrTicketStatus.issuedCount,
      qrEmailSent: qrTicketStatus.emailSent,
      qrEmailDeliveryStatus: qrTicketStatus.emailStatus,
      note: noteByStatus[emailResult.status] ?? noteByStatus.failed,
    },
    { status: 201 }
  );
}
