import { NextResponse } from "next/server";

const RECIPIENT = "kabir@aarka.io";
const TIMEOUT_MS = 10_000;

type Submission = { name: string; email: string; type: string; message: string; extra?: Record<string, string> };

/* Preferred transport — reliable, requires RESEND_API_KEY env var on Vercel. */
async function resendAttempt(s: Submission, apiKey: string, from: string): Promise<boolean> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: JSON.stringify({
      from,
      to: [RECIPIENT],
      reply_to: s.email,
      subject: `[AARKA] ${s.type || "Inquiry"} from ${s.name}`,
      text: `Name: ${s.name}\nEmail: ${s.email}\nInterest: ${s.type || "Not specified"}\n\n${s.message}${s.extra ? "\n\n--- Additional Details ---\n" + Object.entries(s.extra).map(([k, v]) => `${k}: ${v}`).join("\n") : ""}`,
    }),
  });
  if (!res.ok) {
    console.error(`Resend failed (from ${from}):`, res.status, await res.text().catch(() => ""));
  }
  return res.ok;
}

async function sendViaResend(s: Submission, apiKey: string): Promise<boolean> {
  const domain = process.env.RESEND_EMAIL_DOMAIN;
  const sandboxFrom = "AARKA Contact Form <onboarding@resend.dev>";
  const from =
    process.env.CONTACT_FROM_ADDRESS ||
    (domain ? `AARKA Contact Form <contact@${domain}>` : sandboxFrom);
  if (await resendAttempt(s, apiKey, from)) return true;
  // Custom domain may not be DNS-verified yet — fall back to the sandbox sender.
  if (from !== sandboxFrom) return resendAttempt(s, apiKey, sandboxFrom);
  return false;
}

/* Fallback transport — keyless relay, requires one-time activation by the recipient. */
async function sendViaFormSubmit(s: Submission): Promise<boolean> {
  const params = new URLSearchParams({
    name: s.name,
    email: s.email,
    interest: s.type || "Not specified",
    message: s.message + (s.extra ? "\n\n--- Additional Details ---\n" + Object.entries(s.extra).map(([k, v]) => `${k}: ${v}`).join("\n") : ""),
    _subject: `[AARKA] ${s.type || "Inquiry"} from ${s.name}`,
    _template: "table",
  });
  const res = await fetch(`https://formsubmit.co/ajax/${RECIPIENT}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    body: params.toString(),
  });
  const data = await res.json().catch(() => null);
  const ok = res.ok && String(data?.success) === "true";
  if (!ok) {
    console.error("FormSubmit failed:", res.status, data);
  }
  return ok;
}

export async function POST(req: Request) {
  let body: Partial<Submission> & { _gotcha?: string; extra?: Record<string, string> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { name = "", email = "", type = "", message = "", _gotcha, extra } = body;

  // Honeypot field filled in → bot. Pretend success so it doesn't retry.
  if (_gotcha) {
    return NextResponse.json({ ok: true });
  }

  if (!name.trim() || !email.trim() || !message.trim()) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (name.length > 200 || email.length > 200 || message.length > 5000) {
    return NextResponse.json({ error: "Field too long" }, { status: 400 });
  }

  const submission: Submission = { name, email, type, message, extra };

  try {
    const apiKey = process.env.RESEND_API_KEY;
    const sent = apiKey
      ? await sendViaResend(submission, apiKey)
      : await sendViaFormSubmit(submission);
    if (!sent) {
      return NextResponse.json({ error: "Failed to send" }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json({ error: "Failed to send" }, { status: 502 });
  }
}
