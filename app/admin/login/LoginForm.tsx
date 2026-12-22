"use client";

import { useActionState } from "react";
import { login } from "../actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="adm-form">
      {error && <div className="adm-note adm-note--err" role="alert">{error}</div>}
      <label>
        Email
        <input type="email" name="email" autoComplete="username" required autoFocus />
      </label>
      <label>
        Password
        <input type="password" name="password" autoComplete="current-password" required />
      </label>
      <button className="adm-btn" type="submit" disabled={pending} style={{ justifyContent: "center", padding: "12px" }}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
