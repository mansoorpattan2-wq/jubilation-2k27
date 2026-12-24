import "server-only";

export interface BrevoConfig {
  apiKey: string;
  senderEmail: string;
  senderName: string;
  maxAttempts: number;
}

const SIMPLE_EMAIL_REGEX = /^[^\s@<>()[\]\\,;:"']+@[^\s@<>()[\]\\,;:"']+\.[^\s@<>()[\]\\,;:"']{2,}$/;

/**
 * Strip CR/LF/control characters to defend against email header injection.
 */
export function sanitizeHeaderValue(value: string, maxLength = 160): string {
  return value.replace(/[\r\n\0\t]+/g, " ").trim().slice(0, maxLength);
}

export function isValidEmailAddress(email: string): boolean {
  if (!email || /[\r\n\0]/.test(email)) return false;
  return SIMPLE_EMAIL_REGEX.test(email.trim());
}

/**
 * Mask email for admin UI / safe logs (e.g. "m***@gmail.com").
 */
export function maskEmail(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0) return "***";
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  const visible = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
  return `${visible}***@${domain}`;
}

export function getBrevoConfig(): BrevoConfig | null {
  const apiKey = (process.env.BREVO_API_KEY ?? "").trim();
  const senderEmail = sanitizeHeaderValue(process.env.BREVO_SENDER_EMAIL ?? "", 254).toLowerCase();
  const senderName =
    sanitizeHeaderValue(process.env.BREVO_SENDER_NAME ?? "JUBILATION 2K27", 80) ||
    "JUBILATION 2K27";
  const maxAttemptsRaw = Number.parseInt(process.env.EMAIL_MAX_ATTEMPTS ?? "5", 10);
  const maxAttempts = Number.isFinite(maxAttemptsRaw) && maxAttemptsRaw >= 1 ? Math.min(maxAttemptsRaw, 10) : 5;

  if (!apiKey || !senderEmail || !isValidEmailAddress(senderEmail)) {
    return null;
  }

  return {
    apiKey,
    senderEmail,
    senderName,
    maxAttempts,
  };
}

export function isBrevoConfigured(): boolean {
  return getBrevoConfig() !== null;
}
