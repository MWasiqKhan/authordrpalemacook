import { redirect } from "next/navigation";
import { isAdmin, loginConfigured } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <div className="adm-login">
      <div className="adm-card">
        <img src="/images/logo-mark.png" alt="" />
        <h1>Author Admin</h1>
        <p className="sub">Dr. Palema Cook website</p>
        {loginConfigured() ? (
          <LoginForm />
        ) : (
          <div className="adm-note adm-note--warn">Login is not set up yet. Add ADMIN_EMAIL and ADMIN_PASSWORD in the Vercel settings.</div>
        )}
      </div>
    </div>
  );
}
