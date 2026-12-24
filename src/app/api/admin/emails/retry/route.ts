import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedAdmin } from "@/lib/auth/require-admin";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { retryEmailDeliveryById } from "@/lib/email/delivery";

const retrySchema = z.object({
  emailDeliveryId: z.string().uuid("Invalid email delivery ID"),
});

export async function POST(req: NextRequest) {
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

  const limit = checkRateLimit(`email-retry:${admin.id}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many retry attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = retrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a valid emailDeliveryId UUID." },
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

  const result = await retryEmailDeliveryById(
    supabase,
    parsed.data.emailDeliveryId
  );

  await supabase.from("audit_logs").insert({
    actor_id: admin.id,
    actor_email: admin.email,
    action: "retry_confirmation_email",
    entity_type: "email_deliveries",
    entity_id: parsed.data.emailDeliveryId,
    metadata: {
      sent: result.sent,
      status: result.status,
      error: result.error ?? null,
    },
  });

  if (!result.sent) {
    return NextResponse.json(
      {
        ok: false,
        status: result.status,
        error: result.error ?? "Retry did not send the email.",
      },
      { status: result.status === "skipped" ? 409 : 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    status: result.status,
    messageId: result.messageId,
  });
}
