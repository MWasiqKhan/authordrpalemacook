"use client";

import { useState, type FormEvent, type ReactNode } from "react";

// Sends the form through FormSubmit (no account or keys), which emails it to the author.
// FormSubmit holds messages until the inbox owner clicks the one-time "Activate Form" email,
// so success is shown only when FormSubmit says it accepted the message.
// The fields carry no name attributes (the pages are generated from the static UI), so each one
// is labelled by its aria-label, placeholder or id instead.
const INBOX = "authorpalemacook@gmail.com";
const TIMEOUT_MS = 45000; // FormSubmit can be slow; give it time before showing an error

export function SentForm({ className, children }: { className: string; children: ReactNode }) {
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error">("idle");
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "busy") return;
    const form = e.currentTarget;
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    const newsletter = className.includes("news");
    const data: Record<string, string> = {};
    let email = "", name = "";
    form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea").forEach((el) => {
      const label = el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.id || "Field";
      data[label] = el.value;
      if (el.type === "email") email = el.value;
      else if (/name/i.test(label)) name = el.value;
    });
    data._subject = newsletter
      ? `New newsletter subscriber: ${email}`
      : `New website message from ${name || email}`;
    data._template = "table";
    data._replyto = email;
    data._captcha = "false";
    data.Page = location.origin + location.pathname;

    setState("busy");
    if (button) button.disabled = true;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${INBOX}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
        signal: ctrl.signal,
      });
      const out = await res.json().catch(() => ({}));
      // FormSubmit answers 200 even when it did not deliver; it says so in "success".
      if (!res.ok || String(out.success) !== "true") {
        console.warn("FormSubmit did not accept the message:", res.status, out.message || out);
        throw new Error("not accepted");
      }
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
