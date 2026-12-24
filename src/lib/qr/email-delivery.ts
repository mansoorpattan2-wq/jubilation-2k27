import type { SupabaseClient } from "@supabase/supabase-js";
import { getBrevoConfig, isValidEmailAddress } from "../email/config";
import { sendViaBrevo } from "../email/brevo";
import {
  encodeTicketQrPayload,
  renderQrPngBuffer,
  safeAttachmentFilename,
} from "./tokens";
import { buildQrTicketEmail } from "./email-template";
import type { IssuedTicketWithSecret } from "./tickets";

export interface DispatchQrEmailResult {
  sent: boolean;
  status: "sent" | "failed" | "pending" | "skipped" | "unconfigured";
  messageId?: string;
  ticketCount: number;
  error?: string;
}

/**
 * Sends a single QR email (individual) OR one consolidated email (team) strictly
 * to the registration's `lead_email`, attaching one distinct PNG QR per participant.
 *
 * Uses `public.qr_email_deliveries` — COMPLETELY SEPARATE from `email_deliveries`.
 * Never logs raw tokens or Brevo API keys. Never throws.
 */
export async function sendQrTicketsEmail(
  supabase: SupabaseClient,
  registrationId: string,
  tickets: IssuedTicketWithSecret[],
  options: { forceResend?: boolean } = {}
): Promise<DispatchQrEmailResult> {
  if (tickets.length === 0) {
    return {
      sent: false,
      status: "skipped",
      ticketCount: 0,
      error: "No newly issued tickets to email.",
    };
  }

  const config = getBrevoConfig();
  if (!config) {
    return {
      sent: false,
      status: "unconfigured",
      ticketCount: tickets.length,
      error: "Brevo email credentials are not configured.",
    };
  }

  const { data: reg, error: regErr } = await supabase
    .from("registrations")
    .select(
      "id, reference_code, registration_type, team_name, lead_name, lead_email, events:event_id (title)"
    )
    .eq("id", registrationId)
    .single();

  if (regErr || !reg) {
    return {
      sent: false,
      status: "failed",
      ticketCount: tickets.length,
      error: "Registration record not found for QR email.",
    };
  }

  const recipientEmail = String(reg.lead_email).trim().toLowerCase();
  if (!isValidEmailAddress(recipientEmail)) {
    return {
      sent: false,
      status: "failed",
      ticketCount: tickets.length,
      error: "Invalid leader email address.",
    };
  }

  // Atomic claim inside separate qr_email_deliveries table
  let deliveryRowId: string | null = null;
  try {
    const { data: claimed, error: claimErr } = await supabase.rpc(
      "claim_qr_email_delivery",
      {
        p_registration_id: registrationId,
        p_recipient_email: recipientEmail,
        p_ticket_count: tickets.length,
        p_max_attempts: config.maxAttempts,
        p_stale_seconds: 120,
        p_force_resend: Boolean(options.forceResend),
      }
    );

    if (claimErr) {
      return {
        sent: false,
        status: "pending",
        ticketCount: tickets.length,
        error: "QR email tracking migration (003) not applied yet.",
      };
    }

    const row = Array.isArray(claimed) ? claimed[0] : claimed;
    if (!row) {
      return {
        sent: false,
        status: "skipped",
        ticketCount: tickets.length,
        error: "QR email already sent, processing, or max retries exceeded.",
      };
    }
    deliveryRowId = String(row.id);
  } catch {
    return {
      sent: false,
      status: "failed",
      ticketCount: tickets.length,
      error: "Unable to claim QR email delivery slot.",
    };
  }

  // Render crisp PNG QR attachments in memory (zero raw tokens saved to disk/DB!)
  const attachments: Array<{ name: string; content: string }> = [];
  const emailEntries = [];

  for (let i = 0; i < tickets.length; i += 1) {
    const t = tickets[i];
    const attachmentName = safeAttachmentFilename(
      String(reg.reference_code),
      i + 1,
      t.participantName
    );
    const pngBuffer = await renderQrPngBuffer(encodeTicketQrPayload(t.rawToken));
    attachments.push({
      name: attachmentName,
      content: pngBuffer.toString("base64"),
    });
    emailEntries.push({
      participantName: t.participantName,
      participantRole: t.participantRole,
      tokenHint: t.tokenHint,
      attachmentName,
    });
  }

  const eventObj = reg.events as unknown as { title: string } | null;
  const { subject, htmlContent, textContent } = buildQrTicketEmail({
    recipientName: String(reg.lead_name),
    recipientEmail,
    referenceCode: String(reg.reference_code),
    eventTitle: eventObj?.title ?? "JUBILATION 2K27 Event",
    registrationType: reg.registration_type as "individual" | "team",
    teamName: reg.team_name ? String(reg.team_name) : null,
    tickets: emailEntries,
  });

  const result = await sendViaBrevo({
    toEmail: recipientEmail,
    toName: String(reg.lead_name),
    subject,
    htmlContent,
    textContent,
    attachments,
    tags: ["jubilation-2k27", "qr-tickets"],
  });

  if (result.ok && result.messageId) {
    await supabase
      .from("qr_email_deliveries")
      .update({
        delivery_status: "sent",
        brevo_message_id: result.messageId,
        sent_at: new Date().toISOString(),
        last_error: null,
      })
      .eq("id", deliveryRowId);

    return {
      sent: true,
      status: "sent",
      messageId: result.messageId,
      ticketCount: tickets.length,
    };
  }

  await supabase
    .from("qr_email_deliveries")
    .update({
      delivery_status: "failed",
      last_error: (result.error ?? "QR email delivery failed.").slice(0, 500),
    })
    .eq("id", deliveryRowId);

  return {
    sent: false,
    status: "failed",
    ticketCount: tickets.length,
    error: result.error ?? "QR email delivery failed.",
  };
}
