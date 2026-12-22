// Emails contact and newsletter form entries to the author.
// 1. Resend (RESEND_API_KEY in Vercel env, sender domain drpalema.com verified in Resend).
// 2. Falls back to FormSubmit when Resend is not set up or fails.
// Every entry is also written to the function log first, so nothing is lost if both are down.
type Field = { label: string; value: string };

const INBOX = process.env.CONTACT_TO || "authorpalemacook@gmail.com";
const FROM = process.env.CONTACT_FROM || "Dr. Palema Cook Website <website@drpalema.com>";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

async function viaResend(key: string, mail: { subject: string; text: string; html: string; replyTo?: string }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [INBOX], subject: mail.subject, text: mail.text, html: mail.html, reply_to: mail.replyTo }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text().catch(() => "")}`);
}

async function viaFormSubmit(fields: Field[], subject: string, replyTo?: string, page?: string) {
  const data: Record<string, string> = Object.fromEntries(fields.map((f) => [f.label, f.value]));
  Object.assign(data, { _subject: subject, _template: "table", _captcha: "false", Page: page || "" });
  if (replyTo) data._replyto = replyTo;
  const res = await fetch(`https://formsubmit.co/ajax/${INBOX}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(25000),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || String(out.success) !== "true") throw new Error(`FormSubmit ${res.status}: ${out.message || ""}`);
}

export async function POST(request: Request) {
  let body: { page?: unknown; newsletter?: unknown; fields?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const fields = (Array.isArray(body.fields) ? body.fields : [])
    .slice(0, 10)
    .filter((f): f is Field => typeof f?.label === "string" && typeof f?.value === "string")
    .map((f) => ({ label: f.label.slice(0, 80), value: f.value.trim().slice(0, 5000) }));
  if (!fields.some((f) => f.value)) return Response.json({ ok: false }, { status: 400 });

  const email = fields.find((f) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value))?.value;
  const name = fields.find((f) => /name/i.test(f.label))?.value;
  const newsletter = body.newsletter === true;
  const page = typeof body.page === "string" ? body.page.slice(0, 200) : "";

  const subject = newsletter
    ? `New newsletter subscriber: ${email ?? "unknown"}`
    : `New website message from ${name || email || "a visitor"}`;
  const text = fields.map((f) => `${f.label}:\n${f.value}`).join("\n\n") + `\n\nSent from ${page}`;
  const html =
    `<h2 style="font-family:Georgia,serif;color:#2f4a36">${esc(subject)}</h2>` +
    fields.map((f) => `<p><b>${esc(f.label)}</b><br>${esc(f.value).replace(/\n/g, "<br>")}</p>`).join("") +
    `<p style="color:#888;font-size:12px">Sent from ${esc(page)}</p>`;

  console.log("[contact] entry", JSON.stringify({ subject, page, fields }));

  const key = process.env.RESEND_API_KEY;
  if (key) {
    try {
      await viaResend(key, { subject, text, html, replyTo: email });
      return Response.json({ ok: true, via: "resend" });
    } catch (err) {
      console.error("[contact] Resend failed", err);
    }
  }
  try {
    await viaFormSubmit(fields, subject, email, page);
    return Response.json({ ok: true, via: "formsubmit" });
  } catch (err) {
    console.error("[contact] FormSubmit failed", err);
  }
  return Response.json({ ok: false }, { status: 502 });
}
