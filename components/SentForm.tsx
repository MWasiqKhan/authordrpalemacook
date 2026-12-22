"use client";

import { useState, type FormEvent, type ReactNode } from "react";

// Posts the form to /api/contact, which emails it to the author (Resend, with FormSubmit as backup).
// Success is shown only when the server says the message went out.
// The fields carry no name attributes (the pages are generated from the static UI), so each one
// is labelled by its aria-label, placeholder or id instead.
const INBOX = "authorpalemacook@gmail.com";
const TIMEOUT_MS = 45000;

export function SentForm({ className, children }: { className: string; children: ReactNode }) {
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error">("idle");
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "busy") return;
    const form = e.currentTarget;
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    const newsletter = className.includes("news");
    const fields: { label: string; value: string }[] = [];
    form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea").forEach((el) => {
      const label = el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.id || "Field";
      fields.push({ label, value: el.value });
    });

    setState("busy");
    if (button) button.disabled = true;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields, newsletter, page: location.origin + location.pathname }),
        signal: ctrl.signal,
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.ok !== true) throw new Error("not sent");
      form.reset();
      setState("sent");
    } catch {
      setState("error");
    } finally {
      clearTimeout(timer);
      if (button) button.disabled = false;
    }
  };
  return (
    <form className={state === "sent" ? `${className} sent` : className} onSubmit={onSubmit} aria-busy={state === "busy"}>
      {children}
      {state === "busy" && (
        <span role="status" style={{ width: "100%", marginTop: 8, fontWeight: 600, opacity: 0.75 }}>
          Sending your message…
        </span>
      )}
      {state === "error" && (
        <span role="alert" style={{ width: "100%", marginTop: 8, fontWeight: 600, color: "#9b2c2c" }}>
          Sorry, your message could not be sent. Please try again or email {INBOX}.
        </span>
      )}
    </form>
  );
}
