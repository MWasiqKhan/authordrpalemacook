import { addMessage, hasStore } from "@/lib/store";

// Saves contact and newsletter form entries to the author's inbox at /admin/messages.
// Every entry is also written to the function log first, so nothing is lost if saving fails.
type Field = { label: string; value: string };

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

  const email = fields.find((f) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value))?.value ?? "";
  const name = fields.find((f) => /name/i.test(f.label))?.value ?? "";
  const kind = body.newsletter === true ? "newsletter" : "contact";
  const page = typeof body.page === "string" ? body.page.slice(0, 200) : "";

  console.log("[contact] entry", JSON.stringify({ kind, page, fields }));

  if (!hasStore()) {
    console.error("[contact] Blob store is not connected");
    return Response.json({ ok: false }, { status: 500 });
  }
  try {
    await addMessage({ kind, name, email, fields, page });
  } catch (err) {
    console.error("[contact] save failed", err);
    return Response.json({ ok: false }, { status: 502 });
  }
  return Response.json({ ok: true });
}
