import crypto from "node:crypto";
import QRCode from "qrcode";

const TOKEN_PREFIX = "jubt_";
const TOKEN_BYTES = 32; // 256-bit cryptographically secure entropy

/**
 * Generates an opaque, cryptographically secure random QR token.
 * Contains ZERO participant personal information or sequential IDs.
 */
export function generateQrToken(): {
  rawToken: string;
  tokenHash: string;
  tokenHint: string;
} {
  const random = crypto.randomBytes(TOKEN_BYTES).toString("base64url");
  const rawToken = `${TOKEN_PREFIX}${random}`;
  return {
    rawToken,
    tokenHash: hashQrToken(rawToken),
    tokenHint: random.slice(-4).toUpperCase(),
  };
}

/**
 * SHA-256 hex digest of the raw token. Only this hash is stored in PostgreSQL.
 */
export function hashQrToken(rawToken: string): string {
  return crypto
    .createHash("sha256")
    .update(rawToken.trim())
    .digest("hex");
}

export function isValidQrTokenFormat(token: string): boolean {
  if (!token || typeof token !== "string") return false;
  const trimmed = token.trim();
  return /^jubt_[A-Za-z0-9_-]{32,80}$/.test(trimmed);
}

/**
 * Extracts raw opaque token from either a full QR string or a ticket URL (`?t=jubt_...`).
 */
export function extractQrToken(scannedText: string): string | null {
  if (!scannedText || typeof scannedText !== "string") return null;
  const trimmed = scannedText.trim();

  if (isValidQrTokenFormat(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const param = parsed.searchParams.get("t");
    if (param && isValidQrTokenFormat(param)) {
      return param;
    }
  } catch {
    // Not a URL — reject cleanly
  }

  return null;
}

/**
 * Constant-time digest comparison helper.
 */
export function timingSafeHashEquals(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
}

/**
 * Encodes an opaque QR ticket string (zero PII).
 */
export function encodeTicketQrPayload(rawToken: string): string {
  return rawToken;
}

/**
 * Renders a crisp high-contrast PNG buffer for email attachments / scanner display.
 */
export async function renderQrPngBuffer(payload: string): Promise<Buffer> {
  return QRCode.toBuffer(payload, {
    type: "png",
    errorCorrectionLevel: "M",
    margin: 3,
    width: 360,
    color: {
      dark: "#17091F",
      light: "#FFFFFF",
    },
  });
}

/**
 * Safe filename segment for PNG attachments (strips path separators and special chars).
 */
export function safeAttachmentFilename(
  referenceCode: string,
  index: number,
  participantName: string
): string {
  const cleanRef = referenceCode.replace(/[^A-Za-z0-9-]/g, "").slice(0, 24);
  const cleanName = participantName
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 28) || "participant";
  return `${cleanRef}-${String(index).padStart(2, "0")}-${cleanName}.png`;
}
