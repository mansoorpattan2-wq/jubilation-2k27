import "server-only";
import {
  getBrevoConfig,
  isValidEmailAddress,
  sanitizeHeaderValue,
} from "./config";

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

export interface BrevoAttachment {
  name: string;
  content: string; // base64-encoded content
}

export interface SendBrevoEmailInput {
  toEmail: string;
  toName: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  tags?: string[];
  attachments?: BrevoAttachment[];
}

export interface SendBrevoEmailResult {
  ok: boolean;
  messageId?: string;
  error?: string;
  statusCode?: number;
  unconfigured?: boolean;
}

export async function sendViaBrevo(
  input: SendBrevoEmailInput
): Promise<SendBrevoEmailResult> {
  const config = getBrevoConfig();
  if (!config) {
    return {
      ok: false,
      unconfigured: true,
      error: "Brevo email credentials are not configured.",
    };
  }

  const recipientEmail = input.toEmail.trim().toLowerCase();
  if (!isValidEmailAddress(recipientEmail)) {
    return {
      ok: false,
      error: "Invalid recipient email address.",
    };
  }

  const payload: Record<string, unknown> = {
    sender: {
      name: config.senderName,
      email: config.senderEmail,
    },
    to: [
      {
        email: recipientEmail,
        name: sanitizeHeaderValue(input.toName, 120) || "Participant",
      },
    ],
    subject: sanitizeHeaderValue(input.subject, 200),
    htmlContent: input.htmlContent,
    textContent: input.textContent,
    tags: input.tags?.slice(0, 4) ?? ["jubilation-2k27"],
  };

  if (input.attachments && input.attachments.length > 0) {
    payload.attachment = input.attachments.slice(0, 20).map((att) => ({
      name: sanitizeHeaderValue(att.name, 100),
      content: att.content,
    }));
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const response = await fetch(BREVO_ENDPOINT, {
      method: "POST",
      headers: {
        "api-key": config.apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: { messageId?: string; message?: string; code?: string } = {};
    try {
      parsed = rawText ? (JSON.parse(rawText) as typeof parsed) : {};
    } catch {
      parsed = {};
    }

    if (!response.ok) {
      const safeMessage =
        parsed.message?.slice(0, 220) ||
        `Brevo API returned HTTP ${response.status}.`;
      return {
        ok: false,
        statusCode: response.status,
        error: safeMessage,
      };
    }

    if (!parsed.messageId) {
      return {
        ok: false,
        statusCode: response.status,
        error: "Brevo accepted request without returning a messageId.",
      };
    }

    return {
      ok: true,
      messageId: parsed.messageId,
      statusCode: response.status,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    return {
      ok: false,
      error: isAbort
        ? "Brevo API request timed out after 10 seconds."
        : "Network error while contacting Brevo API.",
    };
  } finally {
    clearTimeout(timeout);
  }
}
