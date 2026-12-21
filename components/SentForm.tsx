"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { site } from "@/lib/site";

// Sends the form through FormSubmit (no account or keys), which emails it to the author.
// The very first message makes FormSubmit send a one-time "Activate form" email to that inbox.
// The fields carry no name attributes (the pages are generated from the static UI), so each one
// is labelled by its aria-label, placeholder or id instead.
const INBOX = "authorpalemacook@gmail.com";

export function SentForm({ className, children }: { className: string; children: ReactNode }) {
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error">("idle");
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "busy") return;
    const form = e.currentTarget;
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
    data.Page = `${site.url}${location.pathname}`;
    setState("busy");
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${INBOX}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
      form.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  };
  return (
    <form className={state === "sent" ? `${className} sent` : className} onSubmit={onSubmit} aria-busy={state === "busy"}>
      {children}
      {state === "error" && (
        <span role="alert" style={{ width: "100%", marginTop: 8, fontWeight: 600, color: "#9b2c2c" }}>
          Sorry, your message could not be sent. Please try again or email {INBOX}.
        </span>
      )}
    </form>
  );
}
