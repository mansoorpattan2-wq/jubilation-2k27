import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getBrevoConfig, isValidEmailAddress } from "./config";
import { sendViaBrevo } from "./brevo";
import {
  buildRegistrationConfirmationEmail,
  type ConfirmationEmailData,
} from "./template";

export type EmailDeliveryStatus =
  | "sent"
  | "failed"
  | "pending"
  | "processing"
  | "skipped"
  | "unconfigured";

export interface DispatchEmailResult {
  sent: boolean;
  status: EmailDeliveryStatus;
  messageId?: string;
  error?: string;
}

/**
 * Atomically claim, send, and record a registration confirmation email.
 * Guaranteed NEVER to throw — caller's successful registration is never rolled back.
 */
export async function sendRegistrationConfirmationEmail(
  supabase: SupabaseClient,
  registrationId: string,
  emailData: ConfirmationEmailData
): Promise<DispatchEmailResult> {
  const config = getBrevoConfig();
  const recipient = emailData.recipientEmail.trim().toLowerCase();

  if (!isValidEmailAddress(recipient)) {
    return { sent: false, status: "failed", error: "Invalid recipient email address." };
  }

  if (!config) {
    // Still attempt to record pending status if tracking table exists
    try {
      await supabase
        .from("email_deliveries")
        .upsert(
          {
            registration_id: registrationId,
            recipient_email: recipient,
            email_type: "registration_confirmation",
            delivery_status: "pending",
            last_error: "Brevo email credentials are not configured.",
          },
          { onConflict: "registration_id,email_type", ignoreDuplicates: true }
        );
    } catch {
      // Migration 002 may not be applied yet — fail gracefully
    }
    return {
      sent: false,
      status: "unconfigured",
      error: "Brevo email credentials are not configured.",
    };
  }

  // Atomic claim via RPC prevents concurrent duplicate sends
  let claimedRowId: string | null = null;
  try {
    const { data: claimed, error: claimErr } = await supabase.rpc(
      "claim_email_delivery",
      {
        p_registration_id: registrationId,
        p_recipient_email: recipient,
        p_email_type: "registration_confirmation",
        p_max_attempts: config.maxAttempts,
        p_stale_seconds: 120,
      }
    );

    if (claimErr) {
      // Likely migration 002 not yet applied — record safely without crashing
      return {
        sent: false,
        status: "pending",
        error: "Email tracking migration (002_email_deliveries.sql) is not applied yet.",
      };
    }

    const row = Array.isArray(claimed) ? claimed[0] : claimed;
    if (!row) {
      // Already sent, currently processing, or max attempts exceeded
      return {
        sent: false,
        status: "skipped",
        error: "Confirmation email already sent, processing, or max retries reached.",
      };
    }
    claimedRowId = String(row.id);
  } catch {
    return {
      sent: false,
      status: "failed",
      error: "Failed to claim email delivery slot.",
    };
  }

  const { subject, htmlContent, textContent } =
    buildRegistrationConfirmationEmail(emailData);

  const result = await sendViaBrevo({
    toEmail: recipient,
    toName: emailData.participantName,
    subject,
    htmlContent,
    textContent,
    tags: ["jubilation-2k27", "registration-confirmation"],
  });

  if (result.ok && result.messageId) {
    await supabase
      .from("email_deliveries")
      .update({
        delivery_status: "sent",
        brevo_message_id: result.messageId,
        sent_at: new Date().toISOString(),
        last_error: null,
      })
      .eq("id", claimedRowId);

    return {
      sent: true,
      status: "sent",
      messageId: result.messageId,
    };
  }

  await supabase
    .from("email_deliveries")
    .update({
      delivery_status: "failed",
      last_error: (result.error ?? "Unknown email delivery error.").slice(0, 500),
    })
    .eq("id", claimedRowId);

  return {
    sent: false,
    status: "failed",
    error: result.error ?? "Email delivery failed.",
  };
}

/**
 * Retry a failed/pending confirmation email strictly from existing DB records.
 * Never creates a duplicate registration.
 */
export async function retryEmailDeliveryById(
  supabase: SupabaseClient,
  emailDeliveryId: string
): Promise<DispatchEmailResult> {
  const { data: delivery, error: fetchErr } = await supabase
    .from("email_deliveries")
    .select(
      `
      id, registration_id, recipient_email, delivery_status,
      registrations:registration_id (
        id, reference_code, registration_type, team_name,
        lead_name, lead_email, college_name, department_name,
        year_of_study, status, created_at,
        events:event_id (title, subtitle, departments:department_id (name)),
        registration_members (full_name, department_name, year_of_study)
      )
    `
    )
    .eq("id", emailDeliveryId)
    .single();

  if (fetchErr || !delivery) {
    return { sent: false, status: "failed", error: "Email delivery record not found." };
  }

  if (delivery.delivery_status === "sent") {
    return { sent: false, status: "skipped", error: "Email has already been sent." };
  }

  const reg = delivery.registrations as unknown as {
    id: string;
    reference_code: string;
    registration_type: "individual" | "team";
    team_name: string | null;
    lead_name: string;
    lead_email: string;
    college_name: string;
    department_name: string;
    year_of_study: string;
    status: string;
    created_at: string;
    events: { title: string; subtitle: string | null; departments: { name: string } | null } | null;
    registration_members: Array<{ full_name: string; department_name: string | null; year_of_study: string | null }>;
  } | null;

  if (!reg) {
    return { sent: false, status: "failed", error: "Associated registration record missing." };
  }

  return sendRegistrationConfirmationEmail(supabase, reg.id, {
    participantName: reg.lead_name,
    recipientEmail: reg.lead_email,
    referenceCode: reg.reference_code,
    eventTitle: reg.events?.title ?? "JUBILATION 2K27 Event",
    eventSubtitle: reg.events?.subtitle ?? null,
    departmentName: reg.events?.departments?.name ?? null,
    registrationType: reg.registration_type,
    teamName: reg.team_name,
    teamMembers: (reg.registration_members ?? []).map((m) => ({
      fullName: m.full_name,
      departmentName: m.department_name,
      yearOfStudy: m.year_of_study,
    })),
    collegeName: reg.college_name,
    departmentLabel: reg.department_name,
    yearOfStudy: reg.year_of_study,
    registrationDateIso: reg.created_at,
    status: reg.status,
  });
}
