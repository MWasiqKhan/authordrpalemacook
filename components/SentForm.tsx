"use client";

import { useState, type FormEvent, type ReactNode } from "react";

// Demo form: shows the thank-you line on submit. Connect to an email service before launch.
export function SentForm({ className, children }: { className: string; children: ReactNode }) {
  const [sent, setSent] = useState(false);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };
  return (
    <form className={sent ? `${className} sent` : className} onSubmit={onSubmit}>
      {children}
    </form>
  );
}
