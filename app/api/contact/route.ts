import nodemailer from "nodemailer";

// Emails contact and newsletter form entries to the author through Gmail SMTP.
// Vercel env: SMTP_USER (the Gmail address), SMTP_PASS (a Google App Password),
// optional CONTACT_TO (defaults to SMTP_USER).
type Field = { label: string; value: string };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function POST(request: Request) {
  const { SMTP_USER, SMTP_PASS, CONTACT_TO } = process.env;
  if (!SMTP_USER || !SMTP_PASS) return Response.json({ ok: false, error: "Email is not set up" }, { status: 500 });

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

  const email = fields.find((f) => /email/i.test(f.label) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value))?.value;
  const name = fields.find((f) => /name/i.test(f.label))?.value;
  const newsletter = body.newsletter === true;
  const page = typeof body.page === "string" ? body.page.slice(0, 200) : "";

  const subject = newsletter
    ? `New newsletter subscriber: ${email ?? "unknown"}`
    : `New website message from ${name || email || "a visitor"}`;
  const text = fields.map((f) => `${f.label}:\n${f.value}`).join("\n\n") + `\n\nSent from drpalemacook.com${page}`;
  const html =
    `<h2 style="font-family:Georgia,serif;color:#2f4a36">${esc(subject)}</h2>` +
    fields
      .map((f) => `<p><b>${esc(f.label)}</b><br>${esc(f.value).replace(/\n/g, "<br>")}</p>`)
      .join("") +
    `<p style="color:#888;font-size:12px">Sent from drpalemacook.com${esc(page)}</p>`;

  const transport = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  try {
    await transport.sendMail({
      from: `"Dr. Palema Cook Website" <${SMTP_USER}>`,
      to: CONTACT_TO || SMTP_USER,
      replyTo: email,
      subject,
      text,
      html,
    });
  } catch (err) {
    console.error("contact mail failed", err);
    return Response.json({ ok: false }, { status: 502 });
  }
  return Response.json({ ok: true });
}
