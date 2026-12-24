import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  extractQrToken,
  generateQrToken,
  hashQrToken,
  isValidQrTokenFormat,
  renderQrPngBuffer,
  safeAttachmentFilename,
  timingSafeHashEquals,
} from "../src/lib/qr/tokens";
import {
  issueTicketsForRegistration,
  reissueSingleTicket,
  revokeQrTicket,
} from "../src/lib/qr/tickets";
import { buildQrTicketEmail } from "../src/lib/qr/email-template";
import { sendQrTicketsEmail } from "../src/lib/qr/email-delivery";

const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };

function createQrMockDb() {
  const registrations = new Map<string, Record<string, unknown>>([
    [
      "reg-ind",
      {
        id: "reg-ind",
        event_id: "evt-1",
        reference_code: "JUB27-IND001",
        registration_type: "individual",
        team_name: null,
        lead_name: "Priya Nair",
        lead_email: "priya@college.edu",
        status: "submitted",
        events: { title: "Compile Clash" },
        registration_members: [],
      },
    ],
    [
      "reg-team",
      {
        id: "reg-team",
        event_id: "evt-2",
        reference_code: "JUB27-TEAM01",
        registration_type: "team",
        team_name: "Code Warriors",
        lead_name: "Rahul Sharma",
        lead_email: "rahul@college.edu",
        status: "submitted",
        events: { title: "Project Expo" },
        registration_members: [
          { id: "m-1", member_index: 2, full_name: "Arjun Rao" },
          { id: "m-2", member_index: 3, full_name: "Sana Khan" },
        ],
      },
    ],
  ]);

  const tickets = new Map<string, Record<string, unknown>>();
  const qrEmailDeliveries = new Map<string, Record<string, unknown>>();
  let seq = 1;

  const client = {
    tickets,
    qrEmailDeliveries,
    async rpc(name: string, args: Record<string, unknown>) {
      if (name === "claim_qr_email_delivery") {
        const regId = String(args.p_registration_id);
        let row = Array.from(qrEmailDeliveries.values()).find(
          (r) => r.registration_id === regId
        );
        if (!row) {
          const id = `qd-${seq++}`;
          row = {
            id,
            registration_id: regId,
            recipient_email: args.p_recipient_email,
            ticket_count: args.p_ticket_count,
            delivery_status: "pending",
            attempt_count: 0,
            brevo_message_id: null,
            last_error: null,
          };
          qrEmailDeliveries.set(id, row);
        }
        const force = Boolean(args.p_force_resend);
        const max = Number(args.p_max_attempts ?? 5);
        if (
          !force &&
          (Number(row.attempt_count) >= max ||
            (row.delivery_status !== "pending" && row.delivery_status !== "failed"))
        ) {
          return { data: [], error: null };
        }
        row.delivery_status = "processing";
        row.attempt_count = Number(row.attempt_count) + 1;
        row.last_error = null;
        return { data: [{ ...row }], error: null };
      }
      return { data: null, error: { message: "unknown rpc" } };
    },
    from(table: string) {
      if (table === "registrations") {
        return {
          select: () => ({
            eq: (_c: string, val: string) => ({
              single: async () => {
                const row = registrations.get(val);
                return row ? { data: row, error: null } : { data: null, error: { message: "not found" } };
              },
            }),
          }),
        };
      }

      if (table === "participant_qr_tickets") {
        return {
          select: () => {
            const filters: Array<[string, unknown]> = [];
            const builder = {
              eq: (c: string, v: unknown) => {
                filters.push([c, v]);
                return builder;
              },
              single: async () => {
                const found = Array.from(tickets.values()).find((t) =>
                  filters.every(([k, v]) => t[k] === v)
                );
                return found ? { data: { ...found }, error: null } : { data: null, error: { message: "not found" } };
              },
              then: (resolve: (val: unknown) => void) => {
                const found = Array.from(tickets.values()).filter((t) =>
                  filters.every(([k, v]) => t[k] === v)
                );
                resolve({ data: found, error: null });
              },
            };
            return builder;
          },
          insert: (payload: Record<string, unknown>) => ({
            select: () => ({
              single: async () => {
                // Enforce unique active per participant
                const dupActive = Array.from(tickets.values()).find(
                  (t) =>
                    t.registration_id === payload.registration_id &&
                    t.event_id === payload.event_id &&
                    t.participant_key === payload.participant_key &&
                    t.status === "active"
                );
                if (dupActive) {
                  return { data: null, error: { code: "23505", message: "duplicate active ticket" } };
                }
                const id = `tkt-${seq++}`;
                const row = { id, ...payload };
                tickets.set(id, row);
                return { data: { id }, error: null };
              },
            }),
          }),
          update: (patch: Record<string, unknown>) => {
            const filters: Array<[string, unknown]> = [];
            const apply = () => {
              const matched = Array.from(tickets.values()).filter((t) =>
                filters.every(([k, v]) => t[k] === v)
              );
              for (const m of matched) Object.assign(m, patch);
              return matched;
            };
            const builder = {
              eq: (c: string, v: unknown) => {
                filters.push([c, v]);
                return builder;
              },
              select: () => ({
                single: async () => {
                  const matched = apply();
                  return matched[0]
                    ? { data: { ...matched[0] }, error: null }
                    : { data: null, error: { message: "not found" } };
                },
              }),
              then: (resolve: (val: unknown) => void) => {
                apply();
                resolve({ error: null });
              },
            };
            return builder;
          },
        };
      }

      if (table === "qr_email_deliveries") {
        return {
          update: (patch: Record<string, unknown>) => ({
            eq: async (_c: string, val: string) => {
              const row = qrEmailDeliveries.get(val);
              if (row) Object.assign(row, patch);
              return { error: null };
            },
          }),
        };
      }

      throw new Error(`Unexpected table ${table}`);
    },
  };

  return client;
}

describe("QR token cryptography & safety", () => {
  it("generates opaque CSPRNG tokens with zero PII and deterministic SHA-256 hash", () => {
    const a = generateQrToken();
    const b = generateQrToken();
    assert.notEqual(a.rawToken, b.rawToken);
    assert.notEqual(a.tokenHash, b.tokenHash);
    assert.equal(isValidQrTokenFormat(a.rawToken), true);
    assert.equal(hashQrToken(a.rawToken), a.tokenHash);
    assert.equal(timingSafeHashEquals(a.tokenHash, hashQrToken(a.rawToken)), true);
    assert.equal(isValidQrTokenFormat("bad-token"), false);
    assert.equal(extractQrToken(`https://jubilation-2k27.vercel.app/check?t=${a.rawToken}`), a.rawToken);
    assert.equal(extractQrToken("random-junk"), null);
  });

  it("renders valid PNG buffer for QR code attachments", async () => {
    const { rawToken } = generateQrToken();
    const buf = await renderQrPngBuffer(rawToken);
    assert.ok(buf.length > 500);
    // PNG magic bytes: 89 50 4E 47
    assert.deepEqual([...buf.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
    assert.equal(
      safeAttachmentFilename("JUB27-AB12", 1, "Rahul ../Sharma"),
      "JUB27-AB12-01-Rahul-Sharma.png"
    );
  });
});

describe("QR ticket issuance, revocation & team consolidation", () => {
  beforeEach(() => {
    process.env.BREVO_API_KEY = "test-brevo-key";
    process.env.BREVO_SENDER_EMAIL = "mansoorpattan2@gmail.com";
    process.env.BREVO_SENDER_NAME = "JUBILATION 2K27";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    globalThis.fetch = originalFetch;
  });

  it("issues 1 unique ticket for individual and prevents duplicate active tickets", async () => {
    const db = createQrMockDb();
    const first = await issueTicketsForRegistration(db as never, "reg-ind");
    assert.equal(first.tickets.length, 1);
    assert.equal(first.tickets[0].participantRole, "lead");

    // Raw token MUST NOT be stored in DB
    const stored = Array.from(db.tickets.values())[0];
    assert.equal(stored.token_hash, hashQrToken(first.tickets[0].rawToken));
    assert.equal("rawToken" in stored, false);

    // Calling again without forceRegenerate issues 0 duplicates
    const second = await issueTicketsForRegistration(db as never, "reg-ind");
    assert.equal(second.tickets.length, 0);
    assert.equal(db.tickets.size, 1);
  });

  it("issues distinct tickets for every team member and sends ONE consolidated email to leader", async () => {
    const sentPayloads: Array<Record<string, unknown>> = [];
    globalThis.fetch = async (_url, init) => {
      sentPayloads.push(JSON.parse(String(init?.body)));
      return new Response(JSON.stringify({ messageId: "<team-qr@brevo>" }), { status: 201 });
    };

    const db = createQrMockDb();
    const issued = await issueTicketsForRegistration(db as never, "reg-team");
    assert.equal(issued.tickets.length, 3); // Rahul (lead) + Arjun + Sana
    const uniqueHashes = new Set(issued.tickets.map((t) => hashQrToken(t.rawToken)));
    assert.equal(uniqueHashes.size, 3);

    const res = await sendQrTicketsEmail(db as never, "reg-team", issued.tickets);
    assert.equal(res.sent, true);
    assert.equal(res.ticketCount, 3);
    assert.equal(sentPayloads.length, 1); // ONLY ONE consolidated email!
    const to = sentPayloads[0].to as Array<{ email: string }>;
    assert.equal(to.length, 1);
    assert.equal(to[0].email, "rahul@college.edu"); // Leader ONLY — missing member emails never block!
    const attachments = sentPayloads[0].attachment as Array<{ name: string; content: string }>;
    assert.equal(attachments.length, 3);
  });

  it("revokes and reissues a compromised ticket cleanly without duplicating active tickets", async () => {
    const db = createQrMockDb();
    const issued = await issueTicketsForRegistration(db as never, "reg-ind");
    const oldTicket = issued.tickets[0];

    const reissued = await reissueSingleTicket(db as never, oldTicket.ticketId, "admin-1", "Compromised pass");
    assert.equal(reissued.ok, true);
    assert.ok(reissued.ticket);
    assert.notEqual(reissued.ticket.rawToken, oldTicket.rawToken);

    assert.equal(db.tickets.get(oldTicket.ticketId)?.status, "revoked");
    const activeRows = Array.from(db.tickets.values()).filter((t) => t.status === "active");
    assert.equal(activeRows.length, 1);

    const revokeResult = await revokeQrTicket(db as never, reissued.ticket.ticketId, "admin-1", "Manual revoke");
    assert.equal(revokeResult.ok, true);
    assert.equal(db.tickets.get(reissued.ticket.ticketId)?.status, "revoked");
  });

  it("preserves issued QR tickets when Brevo email delivery fails", async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ message: "Temporary Brevo error" }), { status: 500 });

    const db = createQrMockDb();
    const issued = await issueTicketsForRegistration(db as never, "reg-ind");
    const res = await sendQrTicketsEmail(db as never, "reg-ind", issued.tickets);
    assert.equal(res.sent, false);
    assert.equal(res.status, "failed");

    // Ticket remains active and usable even though email failed!
    assert.equal(db.tickets.get(issued.tickets[0].ticketId)?.status, "active");
    const delivery = Array.from(db.qrEmailDeliveries.values())[0];
    assert.equal(delivery.delivery_status, "failed");
  });

  it("builds branded HTML + plain-text QR ticket email with member names", () => {
    const msg = buildQrTicketEmail({
      recipientName: "Rahul Sharma",
      recipientEmail: "rahul@college.edu",
      referenceCode: "JUB27-TEAM01",
      eventTitle: "Project Expo",
      registrationType: "team",
      teamName: "Code Warriors",
      tickets: [
        { participantName: "Rahul Sharma", participantRole: "lead", tokenHint: "AA11", attachmentName: "t1.png" },
        { participantName: "Sana Khan", participantRole: "member", tokenHint: "BB22", attachmentName: "t2.png" },
      ],
    });
    assert.ok(msg.subject.includes("Team Entry QR Tickets (2)"));
    assert.ok(msg.htmlContent.includes("Code Warriors"));
    assert.ok(msg.htmlContent.includes("Sana Khan"));
    assert.ok(msg.textContent.includes("checked in separately"));
  });
});
