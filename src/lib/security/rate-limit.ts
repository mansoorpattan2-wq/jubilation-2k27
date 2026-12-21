/**
 * Simple in-memory sliding-window rate limiter for single-instance protection.
 * For multi-instance / serverless scale on Vercel, back this with Upstash Redis.
 */
const buckets = new Map<string, number[]>();

export function checkRateLimit(key: string, maxRequests = 10, windowMs = 60_000) {
  const now = Date.now();
  const timestamps = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    return { allowed: false, retryAfterMs: windowMs - (now - timestamps[0]) };
  }
  timestamps.push(now);
  buckets.set(key, timestamps);
  return { allowed: true, retryAfterMs: 0 };
}

/**
 * Neutralize spreadsheet formula injection when exporting CSV files.
 */
export function csvEscapeCell(value: unknown): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function generateRegistrationCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  const randomBytes = new Uint8Array(6);
  crypto.getRandomValues(randomBytes);
  for (let i = 0; i < randomBytes.length; i += 1) {
    suffix += chars[randomBytes[i] % chars.length];
  }
  return `JUB27-${suffix}`;
}
