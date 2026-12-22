import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { hasStore, readMessages } from "@/lib/store";
import { logout } from "../actions";
import { Nav } from "./Nav";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const unread = hasStore() ? (await readMessages().catch(() => [])).filter((m) => !m.read).length : 0;
  return (
    <div className="adm">
      <aside className="adm-side">
        <div className="adm-brand">
          <img src="/images/logo-mark.png" alt="" />
          <div>
            <strong>Dr. Palema Cook</strong>
            <small>Author admin</small>
          </div>
        </div>
        <Nav unread={unread} />
        <form action={logout}>
          <Link href="/" target="_blank" className="adm-link">View website ↗</Link>
          <button type="submit">Sign out</button>
        </form>
      </aside>
      <div className="adm-main">
        {!hasStore() && (
          <div className="adm-note adm-note--warn">
            Storage is not connected yet. In Vercel open Storage → create a Blob store → connect it to this project, then redeploy.
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
