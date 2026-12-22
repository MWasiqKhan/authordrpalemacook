import nodemailer from "nodemailer";

// Emails contact and newsletter form entries to the author straight from this server over SMTP,
// using the site's own mailbox. No form service in between.
// Vercel env: SMTP_HOST, SMTP_PORT (465 or 587), SMTP_USER, SMTP_PASS,
// optional CONTACT_TO (defaults to the author's Gmail).
// Every entry is also written to the function log first, so nothing is lost if sending fails.
type Field = { label: string; value: string };

const INBOX = process.env.CONTACT_TO || "authorpalemacook@gmail.com";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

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

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.error("[contact] SMTP is not set up");
    return Response.json({ ok: false }, { status: 500 });
  }
  const port = Number(SMTP_PORT) || 465;
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 15000,
    socketTimeout: 20000,
  });
  try {
    await transport.sendMail({
      from: `"Dr. Palema Cook Website" <${SMTP_USER}>`,
      to: INBOX,
      replyTo: email,
      subject,
      text,
      html,
    });
  } catch (err) {
    console.error("[contact] send failed", err);
    return Response.json({ ok: false }, { status: 502 });
  }
  return Response.json({ ok: true });
}
