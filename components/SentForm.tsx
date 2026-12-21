"use client";

import { useState, type FormEvent, type ReactNode } from "react";

// Sends the form to /api/contact, which emails it to the author. The fields carry no name
// attributes (the pages are generated from the static UI), so each one is labelled by its
// aria-label, placeholder or id instead.
export function SentForm({ className, children }: { className: string; children: ReactNode }) {
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error">("idle");
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state === "busy") return;
    const form = e.currentTarget;
    const fields: { label: string; value: string }[] = [];
    form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea").forEach((el) => {
      const label = el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.id || "Field";
      fields.push({ label, value: el.value });
    });
    setState("busy");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page: location.pathname, newsletter: className.includes("news"), fields }),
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
          Sorry, your message could not be sent. Please try again or email authorpalemacook@gmail.com.
        </span>
      )}
    </form>
  );
}
