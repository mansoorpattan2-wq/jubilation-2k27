import { SITE_CONFIG } from "../../config/site";

export interface ConfirmationEmailData {
  participantName: string;
  recipientEmail: string;
  referenceCode: string;
  eventTitle: string;
  eventSubtitle?: string | null;
  departmentName?: string | null;
  registrationType: "individual" | "team";
  teamName?: string | null;
  teamMembers?: Array<{
    fullName: string;
    departmentName?: string | null;
    yearOfStudy?: string | null;
  }>;
  collegeName: string;
  departmentLabel: string;
  yearOfStudy: string;
  registrationDateIso: string;
  status: string;
  statusLookupUrl?: string;
}

export const CONFIRMATION_EMAIL_SUBJECT =
  "Registration Confirmed | JUBILATION 2K27 🎉";

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatRegistrationDateIst(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return `${new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(parsed)} IST`;
}

export function buildRegistrationConfirmationEmail(
  data: ConfirmationEmailData
): { subject: string; htmlContent: string; textContent: string } {
  const formattedDate = formatRegistrationDateIst(data.registrationDateIso);
  const lookupUrl =
    data.statusLookupUrl ??
    `${SITE_CONFIG.url.replace(/\/$/, "")}/register/status`;
  const members = data.teamMembers ?? [];
  const isTeam = data.registrationType === "team";

  const eventLabel = data.eventSubtitle
    ? `${data.eventTitle} — ${data.eventSubtitle}`
    : data.eventTitle;

  const esc = {
    name: escapeHtml(data.participantName),
    email: escapeHtml(data.recipientEmail),
    ref: escapeHtml(data.referenceCode),
    event: escapeHtml(eventLabel),
    deptEvent: data.departmentName ? escapeHtml(data.departmentName) : "",
    teamName: data.teamName ? escapeHtml(data.teamName) : "",
    college: escapeHtml(data.collegeName),
    dept: escapeHtml(data.departmentLabel),
    year: escapeHtml(data.yearOfStudy),
    date: escapeHtml(formattedDate),
    status: escapeHtml(data.status.toUpperCase()),
    lookupUrl: escapeHtml(lookupUrl),
    typeLabel: isTeam ? "Team Registration" : "Individual Registration",
  };

  const detailRow = (label: string, value: string, highlight = false) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);font-family:'Inter',Arial,sans-serif;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#9886A3;width:40%;vertical-align:top;">
        ${label}
      </td>
      <td style="padding:10px 0;border-bottom:1px solid rgba(255,255,255,0.08);font-family:'Inter',Arial,sans-serif;font-size:14px;font-weight:${highlight ? "700" : "500"};color:${highlight ? "#FFC928" : "#FFFFFF"};text-align:right;vertical-align:top;word-break:break-word;">
        ${value}
      </td>
    </tr>`;

  const teamMembersHtml =
    isTeam && members.length > 0
      ? `
      <div style="margin-top:20px;padding:18px;border-radius:14px;background-color:#17091F;border:1px solid rgba(255,201,40,0.2);">
        <div style="font-family:'Inter',Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#FFC928;margin-bottom:10px;">
          Team Roster (${members.length + 1} Participants)
        </div>
        <div style="font-family:'Inter',Arial,sans-serif;font-size:13px;color:#FFFFFF;padding:5px 0;">
          1. ${esc.name} <span style="color:#FFC928;">(Lead)</span>
        </div>
        ${members
          .map((m, idx) => {
            const extra = [m.departmentName, m.yearOfStudy]
              .filter(Boolean)
              .map((v) => escapeHtml(String(v)))
              .join(" · ");
            return `<div style="font-family:'Inter',Arial,sans-serif;font-size:13px;color:#C9B9D1;padding:5px 0;">
              ${idx + 2}. ${escapeHtml(m.fullName)}${extra ? ` <span style="color:#9886A3;">(${extra})</span>` : ""}
            </div>`;
          })
          .join("")}
      </div>`
      : "";

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(CONFIRMATION_EMAIL_SUBJECT)}</title>
</head>
<body style="margin:0;padding:0;background-color:#120619;color:#FFFFFF;-webkit-font-smoothing:antialiased;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#120619;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background-color:#17091F;border-radius:20px;overflow:hidden;border:1px solid rgba(255,201,40,0.22);">
          <!-- Top Gradient Accent Bar -->
          <tr>
            <td style="height:5px;background:linear-gradient(90deg,#85145F 0%,#FF5B25 55%,#FFC928 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- Header -->
          <tr>
            <td style="padding:32px 32px 24px 32px;background:linear-gradient(180deg,#260B38 0%,#17091F 100%);text-align:center;">
              <div style="font-family:'Inter',Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.24em;text-transform:uppercase;color:#FFC928;">
                Narasaraopeta Engineering College (Autonomous)
              </div>
              <h1 style="margin:12px 0 6px 0;font-family:'Inter',Arial,sans-serif;font-size:32px;font-weight:800;letter-spacing:-0.02em;color:#FFFFFF;">
                JUBILATION <span style="color:#FFC928;">2K27</span>
              </h1>
              <p style="margin:0;font-family:'Inter',Arial,sans-serif;font-size:13px;color:#C9B9D1;">
                ${escapeHtml(SITE_CONFIG.dates.mainDisplay)} &middot; Sports: ${escapeHtml(SITE_CONFIG.dates.sportsDisplay)}
              </p>
            </td>
          </tr>

          <!-- Confirmation Banner -->
          <tr>
            <td style="padding:0 32px 24px 32px;">
              <div style="border-radius:16px;padding:24px;background-color:#260B38;border:1px solid rgba(255,91,37,0.35);text-align:center;">
                <div style="display:inline-block;padding:5px 14px;border-radius:999px;background-color:rgba(255,91,37,0.18);border:1px solid rgba(255,91,37,0.45);font-family:'Inter',Arial,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#FF8E66;">
                  Registration Confirmed
                </div>
                <h2 style="margin:14px 0 8px 0;font-family:'Inter',Arial,sans-serif;font-size:22px;font-weight:700;color:#FFFFFF;">
                  Welcome aboard, ${esc.name}!
                </h2>
                <p style="margin:0 0 18px 0;font-family:'Inter',Arial,sans-serif;font-size:14px;line-height:1.6;color:#C9B9D1;">
                  Your entry for <strong style="color:#FFFFFF;">${esc.event}</strong> has been successfully recorded. Please keep your reference code handy for event check-in and status lookup.
                </p>
                <div style="display:inline-block;padding:12px 24px;border-radius:12px;background-color:#17091F;border:1px solid rgba(255,201,40,0.45);">
                  <div style="font-family:'Inter',Arial,sans-serif;font-size:10px;font-weight:600;letter-spacing:0.2em;text-transform:uppercase;color:#9886A3;">
                    Registration ID
                  </div>
                  <div style="margin-top:4px;font-family:'Courier New',monospace;font-size:24px;font-weight:700;letter-spacing:0.12em;color:#FFC928;">
                    ${esc.ref}
                  </div>
                </div>
              </div>
            </td>
          </tr>

          <!-- Summary Table -->
          <tr>
            <td style="padding:0 32px 24px 32px;">
              <div style="font-family:'Inter',Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#FFC928;margin-bottom:8px;">
                Registration Details
              </div>
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                ${detailRow("Event", esc.event, true)}
                ${esc.deptEvent ? detailRow("Hosted By", esc.deptEvent) : ""}
                ${detailRow("Registration Type", esc.typeLabel)}
                ${esc.teamName ? detailRow("Team Name", esc.teamName) : ""}
                ${detailRow("Participant", esc.name)}
                ${detailRow("Email", esc.email)}
                ${detailRow("College", esc.college)}
                ${detailRow("Department / Year", `${esc.dept} · ${esc.year}`)}
                ${detailRow("Registered On", esc.date)}
                ${detailRow("Status", esc.status, true)}
              </table>
              ${teamMembersHtml}
            </td>
          </tr>

          <!-- Next Steps -->
          <tr>
            <td style="padding:0 32px 28px 32px;">
              <div style="padding:20px;border-radius:14px;background-color:#210C2E;border:1px solid rgba(255,255,255,0.08);">
                <div style="font-family:'Inter',Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#FF8E66;margin-bottom:8px;">
                  Next Steps
                </div>
                <ul style="margin:0;padding-left:18px;font-family:'Inter',Arial,sans-serif;font-size:13px;line-height:1.65;color:#C9B9D1;">
                  <li>Save this email and your Registration ID (<strong style="color:#FFC928;">${esc.ref}</strong>).</li>
                  <li>Check the official website for confirmed event timings, venue halls, and updated rules.</li>
                  <li>Bring a valid college ID card if requested by event coordinators.</li>
                </ul>
                <div style="margin-top:18px;text-align:center;">
                  <a href="${esc.lookupUrl}" style="display:inline-block;padding:12px 26px;border-radius:999px;background-color:#FF5B25;font-family:'Inter',Arial,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#FFFFFF;text-decoration:none;">
                    Check Registration Status
                  </a>
                </div>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:22px 32px;background-color:#120619;border-top:1px solid rgba(255,255,255,0.08);text-align:center;">
              <p style="margin:0 0 6px 0;font-family:'Inter',Arial,sans-serif;font-size:12px;font-weight:600;color:#FFC928;letter-spacing:0.12em;text-transform:uppercase;">
                ${escapeHtml(SITE_CONFIG.tagline)}
              </p>
              <p style="margin:0 0 6px 0;font-family:'Inter',Arial,sans-serif;font-size:11px;color:#9886A3;line-height:1.5;">
                ${escapeHtml(SITE_CONFIG.institution.name)} (${escapeHtml(SITE_CONFIG.institution.status)})<br />
                ${escapeHtml(SITE_CONFIG.institution.address)}
              </p>
              <p style="margin:0;font-family:'Inter',Arial,sans-serif;font-size:11px;color:#9886A3;">
                Questions? Contact <a href="mailto:${escapeHtml(SITE_CONFIG.institution.email)}" style="color:#C9B9D1;text-decoration:none;">${escapeHtml(SITE_CONFIG.institution.email)}</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const memberLines =
    isTeam && members.length > 0
      ? [
          "",
          `TEAM ROSTER (${members.length + 1} Participants):`,
          `1. ${data.participantName} (Lead)`,
          ...members.map((m, idx) => {
            const extra = [m.departmentName, m.yearOfStudy].filter(Boolean).join(" · ");
            return `${idx + 2}. ${m.fullName}${extra ? ` (${extra})` : ""}`;
          }),
        ]
      : [];

  const textContent = [
    "JUBILATION 2K27 — Registration Confirmed",
    "Narasaraopeta Engineering College (Autonomous)",
    `Main Fest: ${SITE_CONFIG.dates.mainDisplay} | Sports: ${SITE_CONFIG.dates.sportsDisplay}`,
    "",
    `Hello ${data.participantName},`,
    "",
    `Your registration for ${eventLabel} has been confirmed.`,
    "",
    `Registration ID: ${data.referenceCode}`,
    `Registration Type: ${isTeam ? "Team Registration" : "Individual Registration"}`,
    ...(data.teamName ? [`Team Name: ${data.teamName}`] : []),
    `Registered Email: ${data.recipientEmail}`,
    `College: ${data.collegeName}`,
    `Department / Year: ${data.departmentLabel} · ${data.yearOfStudy}`,
    `Registered On: ${formattedDate}`,
    `Status: ${data.status.toUpperCase()}`,
    ...memberLines,
    "",
    "NEXT STEPS:",
    `- Keep your Registration ID (${data.referenceCode}) handy.`,
    `- Check your status anytime: ${lookupUrl}`,
    "- Watch the official portal for confirmed timings, venues, and rules.",
    "- Bring a valid college ID card if requested by coordinators.",
    "",
    SITE_CONFIG.tagline,
    `Official Contact: ${SITE_CONFIG.institution.email}`,
  ].join("\n");

  return {
    subject: CONFIRMATION_EMAIL_SUBJECT,
    htmlContent,
    textContent,
  };
}
