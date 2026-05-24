import { NextResponse } from "next/server";
import nodemailer, { type Transporter } from "nodemailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ParsedEnv = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
};

function readEnv(): ParsedEnv | { error: string } {
  const host = process.env.SMTP_HOST;
  const portRaw = process.env.SMTP_PORT;
  const secureRaw = process.env.SMTP_SECURE;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !portRaw || !user || !pass) {
    return { error: "SMTP is not configured on the server." };
  }

  const port = Number.parseInt(portRaw, 10);
  if (!Number.isFinite(port)) {
    return { error: "SMTP_PORT is not a valid number." };
  }

  const secure = secureRaw
    ? secureRaw.toLowerCase() === "true" || secureRaw === "1"
    : port === 465;

  const from = process.env.SMTP_FROM ?? user;
  const to = process.env.EARLY_ACCESS_TO ?? user;

  return { host, port, secure, user, pass, from, to };
}

let cachedTransporter: Transporter | null = null;
function getTransporter(env: ParsedEnv): Transporter {
  if (cachedTransporter) return cachedTransporter;
  cachedTransporter = nodemailer.createTransport({
    host: env.host,
    port: env.port,
    secure: env.secure,
    auth: { user: env.user, pass: env.pass },
  });
  return cachedTransporter;
}

function escapeHtml(input: string): string {
  return input.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return ch;
    }
  });
}

function adminEmail(args: {
  email: string;
  role: string;
  jurisdiction: string;
  ip?: string;
  ua?: string;
  receivedAt: string;
}): { subject: string; text: string; html: string } {
  const { email, role, jurisdiction, ip, ua, receivedAt } = args;
  const subject = `PRAMA early access: ${email}`;
  const text = [
    `New early access request`,
    ``,
    `Email:         ${email}`,
    `Role:          ${role}`,
    `Jurisdiction:  ${jurisdiction}`,
    `Received at:   ${receivedAt}`,
    ip ? `IP:            ${ip}` : "",
    ua ? `User agent:    ${ua}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const rows: Array<[string, string]> = [
    ["Email", email],
    ["Role", role],
    ["Jurisdiction", jurisdiction],
    ["Received at", receivedAt],
  ];
  if (ip) rows.push(["IP", ip]);
  if (ua) rows.push(["User agent", ua]);

  const tr = rows
    .map(
      ([k, v]) => `
      <tr>
        <td style="padding:8px 14px;border-bottom:1px solid #1f1f1f;color:#9c9c9c;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;white-space:nowrap;">${escapeHtml(k)}</td>
        <td style="padding:8px 14px;border-bottom:1px solid #1f1f1f;color:#f5f1ea;font-size:14px;">${escapeHtml(v)}</td>
      </tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html><body style="margin:0;background:#0b0b0b;padding:32px 16px;font-family:Inter,system-ui,sans-serif;">
  <div style="max-width:560px;margin:0 auto;border:1px solid #262626;border-radius:14px;background:#111;overflow:hidden;">
    <div style="padding:20px 22px;border-bottom:1px solid #262626;">
      <div style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#d4b88a;">PRAMA · Early access</div>
      <div style="margin-top:6px;color:#f5f1ea;font-size:18px;font-weight:600;">New request received</div>
    </div>
    <table style="width:100%;border-collapse:collapse;">${tr}</table>
  </div>
</body></html>`;

  return { subject, text, html };
}

function applicantEmail(): { subject: string; text: string; html: string } {
  const subject = `PRAMA · We received your request`;
  const text = [
    `Thanks for requesting early access to PRAMA.`,
    ``,
    `We are running an invite-only alpha and route invites jurisdictionally`,
    `based on legal admissibility maturity. You will hear from us when your`,
    `jurisdiction opens.`,
    ``,
    `If you did not request this, ignore this message.`,
    ``,
    `PRAMA`,
  ].join("\n");
  const html = `<!doctype html>
<html><body style="margin:0;background:#0b0b0b;padding:32px 16px;font-family:Inter,system-ui,sans-serif;">
  <div style="max-width:560px;margin:0 auto;border:1px solid #262626;border-radius:14px;background:#111;padding:28px 26px;color:#f5f1ea;">
    <div style="font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#d4b88a;">PRAMA</div>
    <h1 style="margin:10px 0 18px;font-size:22px;font-weight:600;letter-spacing:-0.01em;">Request received.</h1>
    <p style="margin:0 0 14px;font-size:14.5px;line-height:1.65;color:#c8c4bd;">
      Thanks for asking to join PRAMA's closed alpha. The first wave is invite only and capped at 500 devices.
    </p>
    <p style="margin:0 0 14px;font-size:14.5px;line-height:1.65;color:#c8c4bd;">
      We route invites jurisdictionally based on legal admissibility maturity. You will hear from us when your jurisdiction opens.
    </p>
    <p style="margin:22px 0 0;font-size:12px;color:#7a766f;">If you did not request this, ignore this message.</p>
  </div>
</body></html>`;
  return { subject, text, html };
}

export async function POST(request: Request) {
  let payload: { email?: string; role?: string; jurisdiction?: string };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const email = (payload.email ?? "").trim().toLowerCase();
  const role = (payload.role ?? "").trim();
  const jurisdiction = (payload.jurisdiction ?? "").trim();

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Please provide a valid email." }, { status: 400 });
  }
  if (!role) {
    return NextResponse.json({ error: "Please select your role." }, { status: 400 });
  }
  if (!jurisdiction) {
    return NextResponse.json(
      { error: "Please select your primary jurisdiction." },
      { status: 400 },
    );
  }

  const env = readEnv();
  if ("error" in env) {
    console.error("[early-access] SMTP misconfigured:", env.error);
    return NextResponse.json(
      { error: "Mail service unavailable. Please try again later." },
      { status: 503 },
    );
  }

  const receivedAt = new Date().toISOString();
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
  const ua = request.headers.get("user-agent") ?? undefined;

  const transporter = getTransporter(env);
  const admin = adminEmail({ email, role, jurisdiction, ip, ua, receivedAt });
  const applicant = applicantEmail();

  try {
    await transporter.sendMail({
      from: env.from,
      to: env.to,
      replyTo: email,
      subject: admin.subject,
      text: admin.text,
      html: admin.html,
    });
  } catch (err) {
    console.error("[early-access] Admin email failed:", err);
    return NextResponse.json(
      { error: "Could not deliver your request. Please try again." },
      { status: 502 },
    );
  }

  try {
    await transporter.sendMail({
      from: env.from,
      to: email,
      subject: applicant.subject,
      text: applicant.text,
      html: applicant.html,
    });
  } catch (err) {
    console.warn("[early-access] Applicant confirmation failed:", err);
  }

  return NextResponse.json({ ok: true });
}
