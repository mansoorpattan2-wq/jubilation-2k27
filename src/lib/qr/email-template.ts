import { escapeHtml } from "../email/template";
import { SITE_CONFIG } from "../../config/site";

export interface QrTicketEmailEntry {
  participantName: string;
  participantRole: "lead" | "member";
  tokenHint: string;
  attachmentName: string;
}

export interface QrTicketEmailData {
  recipientName: string;
  recipientEmail: string;
  referenceCode: string;
  eventTitle: string;
  registrationType: "individual" | "team";
  teamName?: string | null;
  tickets: QrTicketEmailEntry[];
}

export function buildQrTicketEmail(data: QrTicketEmailData): {
  subject: string;
  htmlContent: string;
  textContent: string;
} {
  const isTeam = data.registrationType === "team" && data.tickets.length > 1;
  const subject = isTeam
    ? `Team Entry QR Tickets (${data.tickets.length}) | ${data.eventTitle} — JUBILATION 2K27`
    : `Your Entry QR Ticket | ${data.eventTitle} — JUBILATION 2K27`;

  const esc = {
    name: escapeHtml(data.recipientName),
    ref: escapeHtml(data.referenceCode),
    event: escapeHtml(data.eventTitle),
    team: data.teamName ? escapeHtml(data.teamName) : "",
  };

  const ticketCardsHtml = data.tickets
    .map(
      (t, idx) => `
      <div style="margin-top:14px;padding:16px 18px;border-radius:14px;background-color:#210C2E;border:1px solid rgba(255,201,40,0.28);">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="font-family:'Inter',Arial,sans-serif;font-size:15px;font-weight:700;color:#FFFFFF;">
              ${idx + 1}. ${escapeHtml(t.participantName)}
              ${t.participantRole === "lead" ? '<span style="margin-left:6px;font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:#FFC928;">(Lead)</span>' : ""}
            </td>
            <td align="right" style="font-family:'Courier New',monospace;font-size:11px;color:#9886A3;">
              ID ••${escapeHtml(t.tokenHint)}
            </td>
          </tr>
          <tr>
            <td colspan="2" style="padding-top:6px;font-family:'Inter',Arial,sans-serif;font-size:12px;color:#C9B9D1;">
              Attached QR file: <strong style="color:#FFC928;">${escapeHtml(t.attachmentName)}</strong>
            </td>
          </tr>
        </table>
      </div>`
    )
    .join("");

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#120619;color:#FFFFFF;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#120619;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background-color:#17091F;border-radius:20px;overflow:hidden;border:1px solid rgba(255,201,40,0.22);">
          <tr>
            <td style="height:5px;background:linear-gradient(90deg,#85145F 0%,#FF5B25 55%,#FFC928 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="padding:30px 30px 20px 30px;text-align:center;background:linear-gradient(180deg,#260B38 0%,#17091F 100%);">
              <div style="font-family:'Inter',Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:#FFC928;">
                Official Event Entry Pass
              </div>
              <h1 style="margin:10px 0 6px 0;font-family:'Inter',Arial,sans-serif;font-size:30px;font-weight:800;color:#FFFFFF;">
                JUBILATION <span style="color:#FFC928;">2K27</span>
              </h1>
              <p style="margin:0;font-family:'Inter',Arial,sans-serif;font-size:13px;color:#C9B9D1;">
                ${esc.event} &middot; Ref: <strong style="color:#FFFFFF;">${esc.ref}</strong>${esc.team ? ` &middot; Team: <strong style="color:#FFC928;">${esc.team}</strong>` : ""}
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 30px 24px 30px;">
              <p style="margin:0 0 12px 0;font-family:'Inter',Arial,sans-serif;font-size:14px;line-height:1.6;color:#C9B9D1;">
                Hi <strong style="color:#FFFFFF;">${esc.name}</strong>,
              </p>
              <p style="margin:0 0 16px 0;font-family:'Inter',Arial,sans-serif;font-size:14px;line-height:1.6;color:#C9B9D1;">
                ${
                  isTeam
                    ? `Your consolidated team QR tickets (<strong style="color:#FFC928;">${data.tickets.length} individual passes</strong>) are attached to this email. Please share each team member's QR file individually — <strong>each member is checked in separately</strong> at event entry.`
                    : `Your unique QR entry ticket is attached to this email as a PNG image. Please present it on your phone or printed at the event entry desk.`
                }
              </p>

              ${ticketCardsHtml}

              <div style="margin-top:22px;padding:16px 18px;border-radius:14px;background-color:#260B38;border:1px solid rgba(255,91,37,0.32);">
                <div style="font-family:'Inter',Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#FF8E66;margin-bottom:6px;">
                  Entry Instructions
                </div>
                <ul style="margin:0;padding-left:18px;font-family:'Inter',Arial,sans-serif;font-size:12px;line-height:1.65;color:#C9B9D1;">
                  <li>Do not share your QR pass publicly — each ticket works once for check-in.</li>
                  <li>Bring a valid college ID card if requested by event volunteers.</li>
                  <li>Keep your registration reference (<strong style="color:#FFC928;">${esc.ref}</strong>) as backup for manual desk lookup.</li>
                </ul>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 30px;background-color:#120619;border-top:1px solid rgba(255,255,255,0.08);text-align:center;">
              <p style="margin:0 0 4px 0;font-family:'Inter',Arial,sans-serif;font-size:11px;font-weight:600;color:#FFC928;letter-spacing:0.14em;text-transform:uppercase;">
                ${escapeHtml(SITE_CONFIG.tagline)}
              </p>
              <p style="margin:0;font-family:'Inter',Arial,sans-serif;font-size:11px;color:#9886A3;">
                ${escapeHtml(SITE_CONFIG.institution.name)} (${escapeHtml(SITE_CONFIG.institution.status)}) &middot; ${escapeHtml(SITE_CONFIG.institution.email)}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textContent = [
    "JUBILATION 2K27 — Official QR Entry Tickets",
    `Event: ${data.eventTitle}`,
    `Registration Reference: ${data.referenceCode}`,
    ...(data.teamName ? [`Team: ${data.teamName}`] : []),
    "",
    `Hi ${data.recipientName},`,
    isTeam
      ? `Attached are ${data.tickets.length} individual QR ticket PNG files — one for each team member. Distribute each file to the corresponding member; each participant is checked in separately.`
      : "Your unique QR entry ticket PNG file is attached to this email.",
    "",
    "ATTACHED TICKETS:",
    ...data.tickets.map(
      (t, idx) =>
        `${idx + 1}. ${t.participantName}${t.participantRole === "lead" ? " (Lead)" : ""} — ${t.attachmentName} (ID ••${t.tokenHint})`
    ),
    "",
    "INSTRUCTIONS:",
    "- Each QR ticket is single-use for check-in.",
    "- Keep your registration reference handy for manual lookup if needed.",
    "- Do not share your QR pass publicly.",
    "",
    SITE_CONFIG.tagline,
    `Contact: ${SITE_CONFIG.institution.email}`,
  ].join("\n");

  return { subject, htmlContent, textContent };
}
