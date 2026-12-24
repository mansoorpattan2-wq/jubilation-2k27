import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedVolunteer } from "@/lib/auth/require-volunteer";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { extractQrToken, hashQrToken } from "@/lib/qr/tokens";

const scanSchema = z.object({
  qrText: z.string().min(10, "QR code payload is empty").max(500),
  eventId: z.string().uuid("Select a valid event").optional().nullable(),
});

export async function POST(req: NextRequest) {
  const { configured, volunteer } = await getVerifiedVolunteer();
  if (!configured) {
    return NextResponse.json(
      { outcome: "error", message: "Supabase is not configured." },
      { status: 503 }
    );
  }
  if (!volunteer) {
    return NextResponse.json(
      { outcome: "unauthorized", message: "Authentication required." },
      { status: 401 }
    );
  }

  // Generous burst limit for fast event-entry queues while stopping abuse
  const limit = checkRateLimit(`qr-scan:${volunteer.id}`, 120, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { outcome: "error", message: "Too many scans per minute. Please pause briefly." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { outcome: "invalid_ticket", message: "Invalid JSON request." },
      { status: 400 }
    );
  }

  const parsed = scanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { outcome: "invalid_ticket", message: "Invalid QR scan payload." },
      { status: 400 }
    );
  }

  const rawToken = extractQrToken(parsed.data.qrText);
  if (!rawToken) {
    return NextResponse.json(
      { outcome: "invalid_ticket", message: "Unrecognized QR code format." },
      { status: 400 }
    );
  }

  // If volunteer selected a scanner event, ensure they are assigned to it
  if (
    !volunteer.isAdmin &&
    parsed.data.eventId &&
    !volunteer.assignedEventIds.includes(parsed.data.eventId)
  ) {
    return NextResponse.json(
      {
        outcome: "unauthorized",
        message: "You are not actively assigned to the selected event.",
      },
      { status: 403 }
    );
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { outcome: "error", message: "Server database client unavailable." },
      { status: 503 }
    );
  }

  // Hash token server-side — NEVER log rawToken!
  const tokenHash = hashQrToken(rawToken);

  const { data, error } = await supabase.rpc("atomic_check_in_by_ticket", {
    p_token_hash: tokenHash,
    p_scanner_event_id: parsed.data.eventId ?? null,
    p_volunteer_user_id: volunteer.id,
    p_is_admin: volunteer.isAdmin,
    p_method: "qr",
  });

  if (error || !data) {
    return NextResponse.json(
      {
        outcome: "error",
        message: "Unable to validate ticket right now. Check migration 003 or retry.",
      },
      { status: 500 }
    );
  }

  const result = data as { outcome?: string };
  const statusByOutcome: Record<string, number> = {
    checked_in: 200,
    already_checked_in: 409,
    invalid_ticket: 404,
    revoked_ticket: 410,
    wrong_event: 409,
    unauthorized: 403,
  };

  return NextResponse.json(data, {
    status: statusByOutcome[result.outcome ?? ""] ?? 400,
  });
}
