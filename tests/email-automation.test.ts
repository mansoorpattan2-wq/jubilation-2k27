import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  getBrevoConfig,
  isValidEmailAddress,
  maskEmail,
  sanitizeHeaderValue,
} from "../src/lib/email/config";
import {
  buildRegistrationConfirmationEmail,
  escapeHtml,
} from "../src/lib/email/template";
import { sendViaBrevo } from "../src/lib/email/brevo";
import {
  retryEmailDeliveryById,
  sendRegistrationConfirmationEmail,
} from "../src/lib/email/delivery";

const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };

function createMockSupabase(initialRows: Record<string, unknown>[] = []) {
  const deliveries = new Map<string, Record<string, unknown>>();
  for (const row of initialRows) {
    deliveries.set(String(row.id), { ...row });
  }

  let seq = 1;
  const mockRegistrations = new Map<string, Record<string, unknown>>([
    [
      "reg-1",
      {
        id: "reg-1",
        reference_code: "JUB27-TEST01",
        registration_type: "team",
        team_name: "Circuit Breakers",
        lead_name: "Asha Rao",
        lead_email: "asha@college.edu",
        college_name: "NEC",
        department_name: "ECE",
        year_of_study: "3rd Year",
        status: "submitted",
        created_at: "2026-12-24T10:00:00.000Z",
        events: { title: "Project Expo", subtitle: null, departments: { name: "ECE" } },
        registration_members: [
          { full_name: "Ravi Kumar", department_name: "ECE", year_of_study: "3rd Year" },
        ],
      },
    ],
  ]);

  return {
    deliveries,
    async rpc(fnName: string, args: Record<string, unknown>) {
      if (fnName !== "claim_email_delivery") {
        return { data: null, error: { message: "unknown rpc" } };
      }
      const key = `${args.p_registration_id}:${args.p_email_type}`;
      let row = Array.from(deliveries.values()).find(
        (d) => `${d.registration_id}:${d.email_type}` === key
      );
      if (!row) {
        const id = `ed-${seq++}`;
        row = {
          id,
          registration_id: args.p_registration_id,
          recipient_email: args.p_recipient_email,
          email_type: args.p_email_type,
          delivery_status: "pending",
          attempt_count: 0,
          brevo_message_id: null,
          last_error: null,
          last_attempted_at: null,
          sent_at: null,
        };
        deliveries.set(id, row);
      }

      const maxAttempts = Number(args.p_max_attempts ?? 5);
      if (
        Number(row.attempt_count) >= maxAttempts ||
        (row.delivery_status !== "pending" && row.delivery_status !== "failed")
      ) {
        return { data: [], error: null };
      }

      row.delivery_status = "processing";
      row.attempt_count = Number(row.attempt_count) + 1;
      row.last_attempted_at = new Date().toISOString();
      row.last_error = null;
      return { data: [{ ...row }], error: null };
    },
    from(table: string) {
      if (table !== "email_deliveries") {
        throw new Error(`Unexpected table: ${table}`);
      }
      return {
        upsert: async (payload: Record<string, unknown>) => {
          const id = `ed-${seq++}`;
          deliveries.set(id, { id, ...payload });
          return { error: null };
        },
        update: (patch: Record<string, unknown>) => ({
          eq: async (_col: string, val: string) => {
            const existing = deliveries.get(val);
            if (existing) Object.assign(existing, patch);
            return { error: null };
          },
        }),
        select: () => ({
          eq: (_col: string, val: string) => ({
            single: async () => {
              const row = deliveries.get(val);
              if (!row) return { data: null, error: { message: "not found" } };
              return {
                data: {
                  ...row,
                  registrations: mockRegistrations.get(String(row.registration_id)) ?? null,
                },
                error: null,
              };
            },
          }),
        }),
      };
    },
  };
}

describe("Brevo config & security helpers", () => {
  beforeEach(() => {
    process.env.BREVO_API_KEY = "test-brevo-key";
    process.env.BREVO_SENDER_EMAIL = "sender@example.com";
    process.env.BREVO_SENDER_NAME = "JUBILATION 2K27";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    globalThis.fetch = originalFetch;
  });

  it("reads valid Brevo config and defaults sender name", () => {
    delete process.env.BREVO_SENDER_NAME;
    const cfg = getBrevoConfig();
    assert.ok(cfg);
    assert.equal(cfg.senderName, "JUBILATION 2K27");
    assert.equal(cfg.senderEmail, "sender@example.com");
  });

  it("returns null when BREVO_API_KEY is missing", () => {
    delete process.env.BREVO_API_KEY;
    assert.equal(getBrevoConfig(), null);
  });

  it("validates email addresses and blocks CRLF header injection", () => {
    assert.equal(isValidEmailAddress("student@nrtec.in"), true);
    assert.equal(isValidEmailAddress("bad-email"), false);
    assert.equal(isValidEmailAddress("a@b.com\r\nBcc:evil@x.com"), false);
    assert.equal(sanitizeHeaderValue("Hello\r\nBcc: evil"), "Hello Bcc: evil");
    assert.equal(escapeHtml('<script>alert("x")</script>'), "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
    assert.equal(maskEmail("mansoorpattan2@gmail.com"), "ma***@gmail.com");
  });
});

describe("Email template (individual & team)", () => {
  it("renders individual registration email in HTML and plain text", () => {
    const email = buildRegistrationConfirmationEmail({
      participantName: "Kiran <Test>",
      recipientEmail: "kiran@college.edu",
      referenceCode: "JUB27-ABC123",
      eventTitle: "Compile Clash",
      registrationType: "individual",
      collegeName: "NEC",
      departmentLabel: "CSE",
      yearOfStudy: "3rd Year",
      registrationDateIso: "2026-12-24T10:00:00.000Z",
      status: "submitted",
    });

    assert.equal(email.subject, "Registration Confirmed | JUBILATION 2K27 🎉");
    assert.ok(email.htmlContent.includes("JUB27-ABC123"));
    assert.ok(email.htmlContent.includes("Kiran &lt;Test&gt;"));
    assert.ok(!email.htmlContent.includes("<Test>"));
    assert.ok(!email.htmlContent.includes("Team Roster"));
    assert.ok(email.textContent.includes("Individual Registration"));
    assert.ok(email.htmlContent.includes("#17091F"));
    assert.ok(email.htmlContent.includes("#FF5B25"));
    assert.ok(email.htmlContent.includes("#FFC928"));
  });

  it("renders team registration email with team name and full roster", () => {
    const email = buildRegistrationConfirmationEmail({
      participantName: "Asha Rao",
      recipientEmail: "asha@college.edu",
      referenceCode: "JUB27-TEAM99",
      eventTitle: "Project Expo",
      registrationType: "team",
      teamName: "Circuit Breakers",
      teamMembers: [
        { fullName: "Ravi Kumar", departmentName: "ECE", yearOfStudy: "3rd Year" },
        { fullName: "Meera Nair", departmentName: "ECE", yearOfStudy: "3rd Year" },
      ],
      collegeName: "NEC",
      departmentLabel: "ECE",
      yearOfStudy: "3rd Year",
      registrationDateIso: "2026-12-24T10:00:00.000Z",
      status: "submitted",
    });

    assert.ok(email.htmlContent.includes("Circuit Breakers"));
    assert.ok(email.htmlContent.includes("Team Roster (3 Participants)"));
    assert.ok(email.htmlContent.includes("Ravi Kumar"));
    assert.ok(email.textContent.includes("Meera Nair"));
  });
});

describe("Brevo delivery wrapper & idempotency", () => {
  beforeEach(() => {
    process.env.BREVO_API_KEY = "test-brevo-key";
    process.env.BREVO_SENDER_EMAIL = "mansoorpattan2@gmail.com";
    process.env.BREVO_SENDER_NAME = "JUBILATION 2K27";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    globalThis.fetch = originalFetch;
  });

  it("sends confirmation email successfully and stores messageId", async () => {
    let calls = 0;
    globalThis.fetch = async (url, init) => {
      calls++;
      assert.equal(url, "https://api.brevo.com/v3/smtp/email");
      assert.equal((init?.headers as Record<string, string>)["api-key"], "test-brevo-key");
      return new Response(JSON.stringify({ messageId: "<msg-123@brevo>" }), { status: 201 });
    };

    const db = createMockSupabase();
    const res = await sendRegistrationConfirmationEmail(
      db as never,
      "reg-1",
      {
        participantName: "Asha Rao",
        recipientEmail: "asha@college.edu",
        referenceCode: "JUB27-TEST01",
        eventTitle: "Project Expo",
        registrationType: "team",
        teamName: "Circuit Breakers",
        collegeName: "NEC",
        departmentLabel: "ECE",
        yearOfStudy: "3rd Year",
        registrationDateIso: "2026-12-24T10:00:00.000Z",
        status: "submitted",
      }
    );

    assert.equal(calls, 1);
    assert.equal(res.sent, true);
    assert.equal(res.status, "sent");
    assert.equal(res.messageId, "<msg-123@brevo>");
    const stored = Array.from(db.deliveries.values())[0];
    assert.equal(stored.delivery_status, "sent");
    assert.equal(stored.brevo_message_id, "<msg-123@brevo>");
  });

  it("prevents duplicate emails on sequential and concurrent requests", async () => {
    let calls = 0;
    globalThis.fetch = async () => {
      calls++;
      await new Promise((r) => setTimeout(r, 15));
      return new Response(JSON.stringify({ messageId: "<once@brevo>" }), { status: 201 });
    };

    const db = createMockSupabase();
    const data = {
      participantName: "Asha Rao",
      recipientEmail: "asha@college.edu",
      referenceCode: "JUB27-TEST01",
      eventTitle: "Project Expo",
      registrationType: "team" as const,
      collegeName: "NEC",
      departmentLabel: "ECE",
      yearOfStudy: "3rd Year",
      registrationDateIso: "2026-12-24T10:00:00.000Z",
      status: "submitted",
    };

    const [a, b, c] = await Promise.all([
      sendRegistrationConfirmationEmail(db as never, "reg-1", data),
      sendRegistrationConfirmationEmail(db as never, "reg-1", data),
      sendRegistrationConfirmationEmail(db as never, "reg-1", data),
    ]);
    const sentCount = [a, b, c].filter((x) => x.sent).length;
    assert.equal(sentCount, 1);
    assert.equal(calls, 1);

    const retryAfterSent = await sendRegistrationConfirmationEmail(db as never, "reg-1", data);
    assert.equal(retryAfterSent.status, "skipped");
    assert.equal(calls, 1);
  });

  it("handles Brevo API errors gracefully without throwing", async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ message: "Daily quota exceeded" }), { status: 429 });

    const db = createMockSupabase();
    const res = await sendRegistrationConfirmationEmail(
      db as never,
      "reg-1",
      {
        participantName: "Asha Rao",
        recipientEmail: "asha@college.edu",
        referenceCode: "JUB27-TEST01",
        eventTitle: "Project Expo",
        registrationType: "individual",
        collegeName: "NEC",
        departmentLabel: "ECE",
        yearOfStudy: "3rd Year",
        registrationDateIso: "2026-12-24T10:00:00.000Z",
        status: "submitted",
      }
    );

    assert.equal(res.sent, false);
    assert.equal(res.status, "failed");
    assert.ok(res.error?.includes("Daily quota exceeded"));
    const stored = Array.from(db.deliveries.values())[0];
    assert.equal(stored.delivery_status, "failed");
  });

  it("retries failed email delivery successfully from stored DB record", async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ messageId: "<retry-ok@brevo>" }), { status: 201 });

    const db = createMockSupabase([
      {
        id: "ed-fail-1",
        registration_id: "reg-1",
        recipient_email: "asha@college.edu",
        email_type: "registration_confirmation",
        delivery_status: "failed",
        attempt_count: 1,
        last_error: "Temporary 502",
      },
    ]);

    const res = await retryEmailDeliveryById(db as never, "ed-fail-1");
    assert.equal(res.sent, true);
    assert.equal(res.messageId, "<retry-ok@brevo>");
    assert.equal(db.deliveries.get("ed-fail-1")?.delivery_status, "sent");
    assert.equal(db.deliveries.get("ed-fail-1")?.attempt_count, 2);
  });

  it("handles missing Brevo API key safely without sending", async () => {
    delete process.env.BREVO_API_KEY;
    let called = false;
    globalThis.fetch = async () => {
      called = true;
      return new Response("{}", { status: 200 });
    };

    const db = createMockSupabase();
    const res = await sendRegistrationConfirmationEmail(
      db as never,
      "reg-1",
      {
        participantName: "Asha Rao",
        recipientEmail: "asha@college.edu",
        referenceCode: "JUB27-TEST01",
        eventTitle: "Project Expo",
        registrationType: "individual",
        collegeName: "NEC",
        departmentLabel: "ECE",
        yearOfStudy: "3rd Year",
        registrationDateIso: "2026-12-24T10:00:00.000Z",
        status: "submitted",
      }
    );

    assert.equal(called, false);
    assert.equal(res.sent, false);
    assert.equal(res.status, "unconfigured");
  });

  it("rejects invalid recipient email before calling Brevo", async () => {
    let called = false;
    globalThis.fetch = async () => {
      called = true;
      return new Response("{}", { status: 200 });
    };
    const direct = await sendViaBrevo({
      toEmail: "not-an-email",
      toName: "Test",
      subject: "Test",
      htmlContent: "<p>hi</p>",
      textContent: "hi",
    });
    assert.equal(called, false);
    assert.equal(direct.ok, false);
  });
});
