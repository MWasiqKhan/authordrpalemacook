import { isAdmin } from "@/lib/auth";
import { readMessages } from "@/lib/store";

// Newsletter subscribers as a CSV file (admin only).
export async function GET() {
  if (!(await isAdmin())) return new Response("Not allowed", { status: 401 });
  const subs = (await readMessages()).filter((m) => m.kind === "newsletter");
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = [["Email", "Date"], ...subs.map((m) => [m.email, m.date.slice(0, 10)])];
  return new Response("﻿" + rows.map((r) => r.map(q).join(",")).join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="newsletter-subscribers.csv"',
    },
  });
}
