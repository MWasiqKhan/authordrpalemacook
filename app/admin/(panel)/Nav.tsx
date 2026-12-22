"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/posts", label: "Blog posts" },
  { href: "/admin/announcements", label: "Announcements" },
];

export function Nav({ unread }: { unread: number }) {
  const path = usePathname();
  return (
    <>
      {LINKS.map((l) => {
        const on = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} className={on ? "adm-nav on" : "adm-nav"}>
            {l.label}
            {l.href === "/admin/messages" && unread > 0 && <span className="adm-count">{unread}</span>}
          </Link>
        );
      })}
    </>
  );
}
