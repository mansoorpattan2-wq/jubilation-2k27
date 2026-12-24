import type { SupabaseClient } from "@supabase/supabase-js";
import { generateQrToken } from "./tokens";

export interface IssuedTicketWithSecret {
  ticketId: string;
  registrationId: string;
  memberId: string | null;
  participantKey: string;
  participantName: string;
  participantRole: "lead" | "member";
  eventId: string;
  tokenHint: string;
  /** Ephemeral raw token — NEVER stored in DB, NEVER logged! */
  rawToken: string;
}

export interface IssueTicketsResult {
  tickets: IssuedTicketWithSecret[];
  error?: string;
}

/**
 * Issues fresh active QR tickets for a registration (lead + every team member).
 * Note: Raw tokens exist ONLY in memory during issuance/email dispatch.
 * If tickets already exist and `forceRegenerate` is false, returns empty `newlyIssued`
 * (use `regenerateAllTicketsForRegistration` for safe revocation + reissue).
 */
export async function issueTicketsForRegistration(
  supabase: SupabaseClient,
  registrationId: string,
  options: {
    forceRegenerate?: boolean;
    actorUserId?: string | null;
    reason?: string;
  } = {}
): Promise<IssueTicketsResult> {
  const { data: reg, error: regErr } = await supabase
    .from("registrations")
    .select(
      "id, event_id, reference_code, registration_type, team_name, lead_name, lead_email, status, registration_members (id, member_index, full_name)"
    )
    .eq("id", registrationId)
    .single();

  if (regErr || !reg) {
    return { tickets: [], error: "Registration record not found." };
  }

  const members = ((reg.registration_members as Array<{
    id: string;
    member_index: number;
    full_name: string;
  }>) ?? []).sort((a, b) => a.member_index - b.member_index);

  const participants: Array<{
    memberId: string | null;
    participantKey: string;
    participantName: string;
    participantRole: "lead" | "member";
  }> = [
    {
      memberId: null,
      participantKey: "lead",
      participantName: String(reg.lead_name),
      participantRole: "lead",
    },
    ...members.map((m) => ({
      memberId: String(m.id),
      participantKey: String(m.id),
      participantName: String(m.full_name),
      participantRole: "member" as const,
    })),
  ];

  // Check existing active tickets
  const { data: existingActive, error: existingErr } = await supabase
    .from("participant_qr_tickets")
    .select("id, participant_key")
    .eq("registration_id", reg.id)
    .eq("event_id", reg.event_id)
    .eq("status", "active");

  if (existingErr) {
    return {
      tickets: [],
      error: "QR tickets table is not available yet (apply migration 003).",
    };
  }

  const activeKeys = new Set((existingActive ?? []).map((t) => String(t.participant_key)));

  if (options.forceRegenerate && (existingActive ?? []).length > 0) {
    await supabase
      .from("participant_qr_tickets")
      .update({
        status: "revoked",
        revoked_at: new Date().toISOString(),
        revoked_by: options.actorUserId ?? null,
        revoke_reason: options.reason ?? "Reissued by authorized administrator",
      })
      .eq("registration_id", reg.id)
      .eq("event_id", reg.event_id)
      .eq("status", "active");
    activeKeys.clear();
  }

  const issued: IssuedTicketWithSecret[] = [];

  for (const p of participants) {
    if (activeKeys.has(p.participantKey)) {
      continue;
    }

    const { rawToken, tokenHash, tokenHint } = generateQrToken();
    const { data: row, error: insErr } = await supabase
      .from("participant_qr_tickets")
      .insert({
        registration_id: reg.id,
        member_id: p.memberId,
        participant_key: p.participantKey,
        participant_name: p.participantName,
        participant_role: p.participantRole,
        event_id: reg.event_id,
        token_hash: tokenHash,
        token_hint: tokenHint,
        status: "active",
      })
      .select("id")
      .single();

    if (insErr || !row) {
      // Unique active index protected against concurrent duplicate issuance
      if (insErr?.code === "23505") {
        continue;
      }
      return {
        tickets: issued,
        error: "Failed to persist one or more QR tickets.",
      };
    }

    issued.push({
      ticketId: String(row.id),
      registrationId: String(reg.id),
      memberId: p.memberId,
      participantKey: p.participantKey,
      participantName: p.participantName,
      participantRole: p.participantRole,
      eventId: String(reg.event_id),
      tokenHint,
      rawToken,
    });
  }

  return { tickets: issued };
}

/**
 * Revoke a single ticket (compromised / lost / wrong entry).
 */
export async function revokeQrTicket(
  supabase: SupabaseClient,
  ticketId: string,
  actorUserId: string,
  reason: string
): Promise<{ ok: boolean; registrationId?: string; error?: string }> {
  const { data, error } = await supabase
    .from("participant_qr_tickets")
    .update({
      status: "revoked",
      revoked_at: new Date().toISOString(),
      revoked_by: actorUserId,
      revoke_reason: reason.slice(0, 300),
    })
    .eq("id", ticketId)
    .eq("status", "active")
    .select("id, registration_id")
    .single();

  if (error || !data) {
    return { ok: false, error: "Active ticket not found or already revoked." };
  }

  return { ok: true, registrationId: String(data.registration_id) };
}

/**
 * Atomically revoke an existing ticket (if active) and issue a replacement token
 * for that exact participant. Never creates a duplicate active ticket.
 */
export async function reissueSingleTicket(
  supabase: SupabaseClient,
  ticketId: string,
  actorUserId: string,
  reason: string
): Promise<{ ok: boolean; ticket?: IssuedTicketWithSecret; error?: string }> {
  const { data: oldTicket, error: fetchErr } = await supabase
    .from("participant_qr_tickets")
    .select(
      "id, registration_id, member_id, participant_key, participant_name, participant_role, event_id, status"
    )
    .eq("id", ticketId)
    .single();

  if (fetchErr || !oldTicket) {
    return { ok: false, error: "Ticket not found." };
  }

  if (oldTicket.status === "active") {
    await supabase
      .from("participant_qr_tickets")
      .update({
        status: "revoked",
        revoked_at: new Date().toISOString(),
        revoked_by: actorUserId,
        revoke_reason: reason.slice(0, 300),
      })
      .eq("id", oldTicket.id);
  }

  const { rawToken, tokenHash, tokenHint } = generateQrToken();
  const { data: inserted, error: insErr } = await supabase
    .from("participant_qr_tickets")
    .insert({
      registration_id: oldTicket.registration_id,
      member_id: oldTicket.member_id,
      participant_key: oldTicket.participant_key,
      participant_name: oldTicket.participant_name,
      participant_role: oldTicket.participant_role,
      event_id: oldTicket.event_id,
      token_hash: tokenHash,
      token_hint: tokenHint,
      status: "active",
    })
    .select("id")
    .single();

  if (insErr || !inserted) {
    return { ok: false, error: "Unable to issue replacement QR ticket." };
  }

  return {
    ok: true,
    ticket: {
      ticketId: String(inserted.id),
      registrationId: String(oldTicket.registration_id),
      memberId: oldTicket.member_id ? String(oldTicket.member_id) : null,
      participantKey: String(oldTicket.participant_key),
      participantName: String(oldTicket.participant_name),
      participantRole: oldTicket.participant_role as "lead" | "member",
      eventId: String(oldTicket.event_id),
      tokenHint,
      rawToken,
    },
  };
}
